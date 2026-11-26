# ASB Motion

ASB Motion é uma base para criar vídeos verticais por código, combinando motion graphics, tipografia cinética, transições e desenho de som sincronizado à narração. Pode ajudar a apresentar um produto, explicar uma ideia ou transformar um roteiro em uma peça animada para redes sociais.

A composição usa React e Remotion. Formas se transformam, textos entram em momentos determinados e as cenas mudam com varreduras diagonais, deslocamentos e aberturas em íris. O projeto inclui uma skill para orientar o Codex na criação de novos vídeos nesse estilo.

## O que o projeto oferece

- Motion graphics e tipografia, com formas em perspectiva, transformação de código em timeline, ondas sonoras e trajetórias animadas.
- Transições visuais em `motion/transition-cues.json`, com direção e duração ajustáveis.
- Mixagem de áudio com locução, trilha e efeitos posicionados em momentos definidos em um arquivo JSON. O mixer usa FFmpeg e gera um WAV estéreo.
- Skill para Codex com orientações para adaptar a linguagem audiovisual ao roteiro, acompanhar o movimento com som e revisar o resultado.

Cada produção precisa de locução, trilha e efeitos próprios. A ferramenta de áudio combina esses arquivos e os posiciona conforme o plano de mixagem.

## Usar com Codex

Copie a pasta `skill` para `~/.agents/skills/asb-motion`. Em uma nova conversa, peça um vídeo no estilo ASB Motion com seu roteiro e seus materiais. Informe as cores, o formato e a locução desejados.

## Renderizar a imagem

Instale Node.js, npm e FFmpeg. Na pasta `motion`, execute:

```bash
npm ci
npx remotion render src/CodexVideo.tsx CodexVideo exemplo.mp4 --props=edit.example.json --codec=h264 --pixel-format=yuv420p --muted
```

O exemplo é silencioso. Edite `motion/src/CodexVideo.tsx` e `motion/src/MotionObjects.tsx` para adaptar textos e movimentos. Ajuste os tempos das cenas e palavras em `motion/edit.example.json`. As transições estão em `motion/transition-cues.json`.

## Mixar e juntar o áudio

Instale Python 3 e FFmpeg. Copie `audio/plan.example.json` para um novo arquivo e altere a duração, os caminhos e os tempos. Os caminhos dos áudios são relativos ao arquivo JSON. Para cada efeito, `start` indica a entrada no vídeo, `source_start` o início no arquivo de origem, `length` a duração usada e `gain_db` o volume.

```bash
python audio/mix.py audio/meu-plano.json audio/mixagem.wav
ffmpeg -i motion/exemplo.mp4 -i audio/mixagem.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -movflags +faststart resultado.mp4
```

Ajuste a trilha e os efeitos em relação à voz e revise a mixagem ouvindo a peça inteira. Use arquivos com direitos adequados ao seu projeto.

## Créditos

A fonte Barlow Condensed está sob a licença SIL OFL incluída em `licenses`. Remotion e as demais dependências têm suas próprias licenças.
