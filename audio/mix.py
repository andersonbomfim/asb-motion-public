"""Mix narration, a music bed and timed sound effects from a JSON plan."""
import argparse
import json
import subprocess
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("plan", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    plan = json.loads(args.plan.read_text(encoding="utf-8-sig"))
    base = args.plan.resolve().parent
    duration = float(plan["duration"])
    if duration <= 0:
        raise ValueError("duration must be positive")
    tracks = [("voice", plan["voice"]), ("music", plan["music"])]
    tracks += [("effect", effect) for effect in plan.get("effects", [])]
    command = ["ffmpeg", "-hide_banner", "-y"]
    filters = []
    outputs = []
    for index, (kind, track) in enumerate(tracks):
        path = (base / track["file"]).resolve()
        if not path.is_file():
            raise FileNotFoundError(path)
        start = float(track.get("start", 0))
        source_start = float(track.get("source_start", 0))
        if start < 0 or source_start < 0 or start >= duration:
            raise ValueError(f"Invalid timing for {path}")
        command += ["-i", str(path)]
        trim = f"atrim=start={source_start}"
        if "length" in track:
            length = float(track["length"])
            if length <= 0:
                raise ValueError(f"Invalid length for {path}")
            trim += f":duration={length}"
        gain = float(track.get("gain_db", {"voice": 0, "music": -20, "effect": -12}[kind]))
        channel = f"a{index}"
        chain = f"[{index}:a]{trim},asetpts=PTS-STARTPTS,aresample=48000"
        chain += f",aformat=sample_fmts=fltp:channel_layouts=stereo,volume={gain}dB"
        if kind == "voice":
            chain += ",highpass=f=70,acompressor=threshold=0.18:ratio=2:attack=8:release=100"
        chain += f",adelay={round(start * 1000)}:all=1[{channel}]"
        filters.append(chain)
        outputs.append(f"[{channel}]")
    filters.append(
        "".join(outputs) + f"amix=inputs={len(outputs)}:duration=longest:normalize=0,"
        f"loudnorm=I=-16:TP=-1.5:LRA=8,aresample=48000,apad,atrim=duration={duration}[out]"
    )
    args.output.parent.mkdir(parents=True, exist_ok=True)
    command += ["-filter_complex", ";".join(filters), "-map", "[out]", "-c:a", "pcm_s16le", str(args.output)]
    subprocess.run(command, check=True)


if __name__ == "__main__":
    main()
