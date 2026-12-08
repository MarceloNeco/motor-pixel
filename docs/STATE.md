# Onde paramos — Motor Pixel

Atualizado em 08/Dez/2026. Atualize este arquivo ao fim de cada etapa (regra de base 3).

## Estado agora

- Motor **1.0.0** no ar em https://solverone.com.br/motor-pixel/1.0/ (publicado em 19/Nov/2026), sem mudança desde então.
- Módulos: `nucleo`, `efeitos`, `offline`, `vetor`, `zoom`, `cena3d`, `camera3d`, `realce3d`, `personagens3d`, `holograma`.
- Testes: `node --test teste/*.test.js` (6 testes, todos passando em 08/Dez/2026).
- Desde 08/Dez/2026 o motor é mantido pela **conta nova**, no projeto "PIXEL Image Engine". Regras no `AGENTS.md`.

## Próximos passos (ordem proposta ao dono em 08/Dez/2026)

| # | O quê | Para quem | Custo | Observação |
|---|---|---|---|---|
| 1 | Vídeo dos bichinhos DJ da rádio Bolinho FM | kids, pendência 72 | ~155 créditos Higgsfield (aprovado até 160 em 08/Dez) | Em andamento: ver "Vídeo dos DJs" abaixo |
| 2 | Um Three.js só para o Mão na Massa e o H-rraaa | kids | médio | No H-rraaa, só com a aprovação do dono |
| 3 | Vetorial e 3D nos exercícios | rise-one | médio | Visual de referência no `RiseONE.zip` (Drive, pasta "pesquisa") |
| 4 | Personagens 3D (Vruuum! 2.0, personagens que viajam entre os jogos) | kids, pendências 62 e 74 | grande | |
| 5 | Módulo `cena2d` (PixiJS) | todos | grande | Planejado, não feito |
| 6 | Módulo `rive` (rostos vivos) | todos | grande | Planejado, não feito |

## Vídeo dos DJs do Bolinho FM (em andamento, 08/Dez/2026)

- A tela dos DJs em código (capivara DJ e coelhinha, `kids/clipe.js`, `BolinhoClipe.telinha`) já está no ar desde 20/Nov e
  continua valendo sem internet. Falta só o vídeo de IA, que entra em `kids/clipes/radio-dj.mp4` e em `CLIPES_VIDEO.telinha`
  (passo a passo no começo do `clipe.js`). É coisa de um app só, então o arquivo fica no `kids`, não aqui.
- Estimativas (08/Dez): imagem 0,75 crédito cada; vídeo Seedance 2.5 de 8 s: rascunho 480p 24 créditos, final 1080p 128.
  O dono aprovou até 160 créditos.
- Método: o quadro do desenho em código (`kids/docs/dj/referencia-tela-dj.png`) é o primeiro e o último quadro do vídeo,
  para os bichinhos serem os mesmos e o vídeo emendar em laço.
- 08/Dez: vídeo final pronto e conferido (quadros iguais ao desenho). Gasto total: 153,5 créditos. Arquivo:
  `https://d8j0ntlcm91z4.cloudfront.net/user_3L1Ug8NMU54eMPQl8s5FKYhWnao/hf_20261208_154228_80795d5c-6c34-46db-86f4-03000bf3f4b7.mp4`
  (job `80795d5c-6c34-46db-86f4-03000bf3f4b7`; 1920×1080, 24 qps, 8 s, HEVC, 2,5 MB).
- Falta (próxima conversa, já no ambiente "PIXEL Image Engine (Higgsfield)"): baixar; converter para H.264
  (HEVC não toca no tablet Fire), sem som, cortando ~3% das bordas (os cantos escuros vêm da moldura do print):
  `ffmpeg -i in.mp4 -an -vf "crop=iw*0.97:ih*0.97,scale=1920:1080,format=yuv420p" -c:v libx264 -crf 23 -movflags +faststart radio-dj.mp4`;
  pôr em `kids/clipes/radio-dj.mp4`, ligar em `CLIPES_VIDEO.telinha` e seguir os passos do começo do `kids/clipe.js`.
- Limite do ambiente antigo ("Built-in"): o envio direto ao Higgsfield (upload.higgsfield.ai) e o download dos resultados (cloudfront)
  são bloqueados pela rede. A imagem entra pelo endereço público do GitHub (`media_import_url`); o vídeo pronto precisa
  ser baixado pelo dono no higgsfield.ai e enviado no chat.

## Para o EaglePlanONE (quando a porta MCP existir)

A porta ainda não existe nesta conta (08/Dez/2026; o EaglePlanONE está em construção). Quando existir, levar para lá:

- Itens 1 a 6 acima, como propostas de backlog do produto "Motor Pixel".
- Andamento: "AGENTS.md, STATE.md e HANDOFF.md adotados (08/Dez/2026), testado".

## Acessos desta conta (conferidos em 08/Dez/2026)

- Repositórios ligados ao projeto: motor-pixel, kids, rise-one, rootify-one. O motor-audio dá para anexar quando precisar.
- Ponte (Google Drive, "0-Orchestration" → `01-PONTE-GERAL`): leitura pelo conector do Google Drive.
- Higgsfield: ligado (conector completo, conta Ultra), desde 08/Dez/2026.
- Ferramentas das skills: node, python3 com numpy e pillow, ffmpeg e Chromium funcionam; scipy e yt-dlp se instalam com
  `pip install scipy yt-dlp` quando a skill de motion precisar.
