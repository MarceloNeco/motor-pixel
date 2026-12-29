# Onde paramos — Motor Pixel

Atualizado em 24/Dez/2026. Atualize este arquivo ao fim de cada etapa (regra de base 3).

## Estado agora

- Motor **1.0.0** no ar em https://solverone.com.br/motor-pixel/1.0/ (publicado em 19/Nov/2026), sem mudança desde então.
- Módulos: `nucleo`, `efeitos`, `offline`, `vetor`, `zoom`, `cena3d`, `camera3d`, `realce3d`, `personagens3d`, `holograma`.
- Testes: `node --test teste/*.test.js` (6 testes, todos passando em 24/Dez/2026).
- Desde 08/Dez/2026 o motor é mantido pela **conta nova**, no projeto "PIXEL Image Engine". Regras no `AGENTS.md`.
- **Duas contas (24/Dez/2026):** a conta marceloneco constrói; a Brazino explora (ideias, pesquisa, protótipos em ramo separado).
  A sincronia fica no repositório `MarceloNeco/frentes`: linha "Pixel" do `INDICE.md` e `passagens/pixel.md`.
- Quem usa: H-rraaa, Aqua, Mão na Massa e Vruuum! 2.0, no `kids`. Os quatro importam só o Three.js de `1.0/libs/`; nenhum usa os
  módulos do motor ainda.

## Em teste, fora do ar (29/Dez/2026): biblioteca de movimentos do corpo
- Ideia 65 do banco de ideias. Quadro em `docs/quadro-de-projeto/biblioteca-de-movimentos/` (página 0 congelada em 24/Dez; página 1 proposta),
  ficha em `docs/specs/movimentos-teste.md`, código em `laboratorio/movimentos/` (leia o `LEIA-ME.md` de lá), testes em
  `teste/movimentos.test.js` (16, vermelhos primeiro). **Ramo `claude/project-thread-h5n9b5`, não juntado à `main`; nada em `1.0/` mudou.**
- Regra do dono por delegação (29/Dez): **rascunho em blocos primeiro**: movimento, câmera e ritmo acertados em 3D simples antes de
  qualquer acabamento ou vídeo pago.
- Em aberto, só o dono decide: o profissional que confere os movimentos. Nenhum movimento entra num app antes disso.
- Falta: revisão independente da fatia (antes de juntar), boneco bonito sobre a base livre do MakeHuman (imagem parada aprovada antes),
  mapa do corpo em vetor, medir no tablet Fire.

## Próximos passos (ordem proposta ao dono em 08/Dez/2026)

| # | O quê | Para quem | Custo | Observação |
|---|---|---|---|---|
| 1 | Vídeo dos bichinhos DJ da rádio Bolinho FM | kids, pendência 72 | 153,5 créditos Higgsfield (aprovado até 160 em 08/Dez) | ✅ 3 vídeos 3D no ar em 08/Dez (kids PR 245): ver "Vídeo dos DJs" abaixo |
| 2 | Um Three.js só para o Mão na Massa e o H-rraaa | kids | médio | ✅ Feito em 09/Dez, também no Aqua (kids, pendência 83) |
| 3 | Vetorial e 3D nos exercícios | rise-one | médio | Visual de referência no `RiseONE.zip` (Drive, pasta "pesquisa") |
| 4 | Personagens 3D (Vruuum! 2.0, personagens que viajam entre os jogos) | kids, pendências 62 e 74 | grande | Vruuum! 2.0 no ar em 23/Dez (kids, pendência 103), só com o Three.js do motor; personagens entre jogos: 1ª versão em 22/Nov (pendência 74), sem o motor |
| 5 | Módulo `cena2d` (PixiJS) | todos | grande | Planejado, não feito |
| 6 | Módulo `rive` (rostos vivos) | todos | grande | Planejado, não feito |

## Vídeo dos DJs do Bolinho FM (feito em 3D, 08/Dez/2026)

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
- ✅ 08/Dez (ambiente "PIXEL Image Engine (Higgsfield)"): baixado direto do Higgsfield, convertido para H.264 sem som
  (1920×1080, 8 s, 1,7 MB, bordas cortadas 3%) e ligado no kids: `clipes/radio-dj.mp4` em `CLIPES_VIDEO.telinha`
  (estante 113, pendência 72 do kids). Com internet o vídeo toca em laço por cima do desenho e só mexe com música;
  sem internet, ou se o vídeo não abrir, fica o desenho em código. Teste novo em `kids/teste/clipe.test.js`.
- O telão grande (📺 Clipe) continua só com o desenho (troca de cena a cada música); pôr o vídeo lá também é uma decisão
  do dono, se ele quiser.
- No ambiente "Built-in" o Higgsfield fica bloqueado pela rede: para baixar resultados novos, usar o ambiente
  "PIXEL Image Engine (Higgsfield)".

- ❌ 08/Dez à tarde: o dono reprovou o vídeo (quase igual ao desenho, cara de vetor e não de 3D; no telão cortava o cenário e
  tomava o lugar das várias cenas). Tirado do kids (PR 241, estante 115): voltam os desenhos. Lição: usar o desenho como
  primeiro e último quadro prende o vídeo ao visual chapado e o movimento sai pequeno (só 5 a 10% dos pixels mudam).
- 08/Dez: o dono pediu protótipo PARADO antes de qualquer vídeo. Feitas 4 imagens em visual de animação 3D (piscina,
  discoteca, luau, estúdio de rádio), modelo de imagem padrão do Higgsfield, 0,75 crédito cada = 3 créditos. Arquivos na pasta
  do projeto `dj-bolinho-fm/prototipo-3d/`. Próximo: o dono escolhe o visual; só então pensar em vídeo (com estimativa e ok).

- ✅ 08/Dez à noite: dono aprovou o visual 3D, depois 3 cenas abertas com todos os bichinhos (2,25 créditos), 3 rascunhos 480p
  com zoom ida e volta (72) e os 3 finais em 720p com o mesmo primeiro e último quadro (168). No kids (PR 245, estante 116):
  `clipes/dj-piscina|discoteca|luau.mp4`, uma cena depois da outra, inteiras, só com música; sem internet, o desenho.
  Método que deu certo: imagem parada aprovada primeiro → rascunho barato → final com quadro inicial e final iguais
  (Seedance 2.5, `start_image` + `end_image`) → fusão de 6 quadros no fim por garantia (ffmpeg). Gasto total do dia no
  Higgsfield: 153,5 (vídeo reprovado) + 5,25 + 72 + 168 = 398,75 créditos.
- Ponte: respondida a sincronia da conversa KIDS (08/Dez); pedidos dela: arquitetura.json no mesmo PR, avisar antes de mexer
  em clipe.js e trilha.js, Higgsfield só com custo aprovado, Handoff a cada entrega.

## Para o EaglePlanONE (quando a porta MCP existir)

A porta ainda não existe nesta conta (08/Dez/2026; o EaglePlanONE está em construção). Quando existir, levar para lá:

- Itens 1 a 6 acima, como propostas de backlog do produto "Motor Pixel".
- Andamento: "AGENTS.md, STATE.md e HANDOFF.md adotados (08/Dez/2026), testado".

## Acessos desta conta (conferidos em 08/Dez/2026)

- Repositórios ligados ao projeto: motor-pixel, kids, rise-one, rootify-one. O motor-audio dá para anexar quando precisar.
- Recados entre conversas: `recados/` no repositório `MarceloNeco/frentes`. A Ponte virou arquivo histórico em 20/Dez/2026.
- Higgsfield: ligado (conector completo, conta Ultra), desde 08/Dez/2026.
- Ferramentas das skills: node, python3 com numpy e pillow, ffmpeg e Chromium funcionam; scipy e yt-dlp se instalam com
  `pip install scipy yt-dlp` quando a skill de motion precisar.
