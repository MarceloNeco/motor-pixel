# Como retomar o Motor Pixel do zero

Para qualquer conta, máquina ou ferramenta de IA. Leia nesta ordem:

1. `AGENTS.md` (regras; a seção 10 diz quem trabalhou por último).
2. `docs/STATE.md` (onde paramos e próximos passos).
3. `README.md`, `COMO-USAR.md` e `docs/01` a `docs/07` (como o motor funciona).
4. A Ponte: Google Drive, pasta "0-Orchestration", documento `01-PONTE-GERAL`, seção 5 ("Pedidos e conflitos"). Aja no
   que for pedido ao Motor Pixel.
5. A diretriz da plataforma: `diretrizes/DIRETRIZES-GERAIS.md` no repositório `MarceloNeco/rootify-one` (só leitura).

## O que precisa existir no ambiente

- node 22 ou mais novo e o Chromium do Playwright (para os testes e os prints).
- Para a skill de motion 3D: python3 com numpy, pillow e scipy; ffmpeg; yt-dlp para referência por link.
- Nenhum segredo: o motor não usa chave nenhuma.

## Ligações com outros lugares

| Lugar | Para quê |
|---|---|
| `MarceloNeco/kids` | Bolinho de Chuva, o maior cliente; pendências 54, 57, 62, 72 e 74 falam do motor |
| `MarceloNeco/rise-one` | RiseONE, exercícios com vetorial e 3D |
| `MarceloNeco/motor-audio` | Tudo o que é som; pedir pela Ponte |
| `MarceloNeco/rootify-one` | Diretriz da plataforma e mestre do `AGENTS.md` (`agents-md/`) |
| EaglePlanONE (plan.solverone.com.br) | Backlog e status, pela porta MCP, quando existir |
| Google Drive, pasta "pesquisa" | Pacotes de pesquisa do dono (`Motor-Grafico.zip`, `Bolinho-de-Chuva.zip`, `RiseONE.zip`) |

## Ferramentas pagas do dono

- Higgsfield (vídeo e imagem): só no desenvolvimento, com estimativa de créditos e o ok do dono antes.
- ElevenLabs (voz): é do motor-audio.

## Publicar

Ramo saindo do `main`, testes passando, pull request e merge (autorizado pelo dono). O GitHub Pages republica sozinho.
