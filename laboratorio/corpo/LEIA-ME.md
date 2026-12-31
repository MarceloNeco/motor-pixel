# Laboratório: boneco com o músculo aceso (imagem parada)

**Fora do ar e fora do motor.** Nada aqui é importado por `1.0/` nem por nenhum app. É só o rascunho de visual que o dono pediu
para aprovar antes de qualquer página ou movimento (30/12/2026). Pesquisa que deu origem: repositório `frentes`,
`ideias/detalhes/65-biblioteca-de-movimentos/2026-12-30-neco-pesquisa-boneco-3d-com-musculos.md`.

| Arquivo | O que é |
| --- | --- |
| `build.js` | Monta Ele e Ela a partir da mesma malha livre do MakeHuman (CC0) e marca os músculos. Os dados do MakeHuman ficam fora deste repositório |
| `still.html` | A cena: quatro vistas, fundo escuro, peito em vermelho e auxiliares em vermelho fraco |
| `glass.html` | Segunda opção de visual (30/12/2026): corpo transparente, contorno de luz, chão com reflexo. Cores `blue` e `green` |
| `muscles.js` | O mapa dos músculos da segunda opção: contornos escritos à mão, um lado só (o outro é espelho), os mesmos para Ele e Ela |
| `still.cjs` | Tira a imagem |
| `boneco-transparente.png` | A segunda imagem, em azul |
| `boneco-mistura.png` | A mistura pedida pelo dono (30/12/2026), cor `mix`: corpo transparente, mapa de calor por dentro (laranja a amarelo) e a dor em rosa, com anéis. As dores são um exemplo inventado |
| `boneco-supino.png` | A imagem mostrada ao dono |

## A página de laboratório (30/12/2026)
Ficha: `docs/specs/boneco-laboratorio.md`. Testes: `node --test teste/boneco.test.js`. Girar com o dedo, Ele ou Ela, 16 grupos de músculo
por toque ou por botão, zoom por parte ou com dois dedos, quatro lados, e a dor em rosa em 43 regiões (cada dedo da mão e do pé é uma).

| Arquivo | O que é |
| --- | --- |
| `index.html`, `page.js` | A tela: botões, dedo e avisos |
| `figure.js` | O boneco em 3D: desenho, giro, descoberta do músculo tocado |
| `regions.js` | Nomes das regiões, das partes para chegar perto e da face (na frente, atrás...) |
| `classify.cjs` | Diz a que região pertence cada ponto do corpo; usado por `bake.cjs`. Divisão por posição, não por atlas |
| `hair.js` | O cabelo dela, só desenho: o toque atravessa |
| `data/` | Arquivos leves que a página lê, feitos por `bake.cjs`. Nunca editar à mão |
| `bake.cjs` | `node laboratorio/corpo/bake.cjs /tmp/body.json`. Rodar de novo sempre que `muscles.js`, `regions.js`, `classify.cjs` ou o corpo mudar |
| `pack.cjs` | `node laboratorio/corpo/pack.cjs saida.html`: junta tudo num arquivo só, que abre sem servidor |

## As imagens paradas
Como refazer:
1. Baixe `src/mpfb/data` do repositório `makehumancommunity/mpfb2` (só as pastas `3dobjs` e `targets/macrodetails`).
2. `node laboratorio/corpo/build.js <pasta data> /tmp/body.json`
3. `node laboratorio/corpo/still.cjs /tmp/body.json laboratorio/corpo/boneco-supino.png`

4. Segunda opção: `node laboratorio/corpo/still.cjs /tmp/body.json saida.png glass.html blue 2` (ou `green`; leva cerca de 1 minuto).

A segunda opção nasceu de 12 imagens de referência do dono. São de um anúncio de outra empresa: serviram só de estilo, a figura é nossa e
as imagens não entram neste repositório. O brilho em volta e o reflexo são passes de tela, ainda não medidos em tablet.

## O que este rascunho é e o que não é
- Ele e Ela são a **mesma malha** (13.380 pontos, 26.756 triângulos) com duas formas. A marcação dos músculos é uma só e serve aos dois. Desde 30/12/2026 Ela tem proporções próprias (`WOMAN` em `build.js`); Ele é o corpo aprovado e um teste guarda isso.
- As regiões dos músculos são **aproximadas por conta**, não pintadas contra um atlas de anatomia. Não usar como estão.
- O corpo foi deixado neutro (detalhes do peito e da virilha alisados). No corpo feminino o alisamento deixa uma área chata visível de perto.
- Não medido em tablet nem em celular. A malha ainda não foi enxugada.
