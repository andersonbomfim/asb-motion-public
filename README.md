# ASB Motion

Base de motion graphics para vídeos verticais com tipografia cinética, objetos animados e transições sincronizadas. O estilo combina movimento durante a locução com trilha animada e efeitos sonoros variados.

## Usar no Codex

Copie a pasta `skill` para `~/.agents/skills/asb-motion` e peça um vídeo em **ASB Motion**.

## Usar o projeto

Requer Node.js, npm e FFmpeg.

```bash
cd motion
npm ci
npx remotion render src/CodexVideo.tsx CodexVideo exemplo.mp4 --props=edit.example.json --codec=h264 --pixel-format=yuv420p --muted
```

O exemplo gera uma sequência visual silenciosa. Edite a composição e os tempos em `edit.example.json` para o seu roteiro e sincronize música, efeitos e locução próprios. `transition-cues.json` define as passagens e `src/MotionObjects.tsx` contém os objetos animados.

A fonte Barlow Condensed é distribuída sob a licença SIL OFL incluída em `licenses`. Remotion e as demais dependências têm suas próprias licenças.
