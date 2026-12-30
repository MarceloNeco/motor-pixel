# Laboratório: boneco com o músculo aceso (imagem parada)

**Fora do ar e fora do motor.** Nada aqui é importado por `1.0/` nem por nenhum app. É só o rascunho de visual que o dono pediu
para aprovar antes de qualquer página ou movimento (30/12/2026). Pesquisa que deu origem: repositório `frentes`,
`ideias/detalhes/65-biblioteca-de-movimentos/2026-12-30-neco-pesquisa-boneco-3d-com-musculos.md`.

| Arquivo | O que é |
| --- | --- |
| `build.js` | Monta Ele e Ela a partir da mesma malha livre do MakeHuman (CC0) e marca os músculos. Os dados do MakeHuman ficam fora deste repositório |
| `still.html` | A cena: quatro vistas, fundo escuro, peito em vermelho e auxiliares em vermelho fraco |
| `still.cjs` | Tira a imagem |
| `boneco-supino.png` | A imagem mostrada ao dono |

Como refazer:
1. Baixe `src/mpfb/data` do repositório `makehumancommunity/mpfb2` (só as pastas `3dobjs` e `targets/macrodetails`).
2. `node laboratorio/corpo/build.js <pasta data> /tmp/body.json`
3. `node laboratorio/corpo/still.cjs /tmp/body.json laboratorio/corpo/boneco-supino.png`

## O que este rascunho é e o que não é
- Ele e Ela são a **mesma malha** (13.380 pontos, 26.756 triângulos) com duas formas. A marcação dos músculos é uma só e serve aos dois.
- As regiões dos músculos são **aproximadas por conta**, não pintadas contra um atlas de anatomia. Não usar como estão.
- O corpo foi deixado neutro (detalhes do peito e da virilha alisados). No corpo feminino o alisamento deixa uma área chata visível de perto.
- Sem ficha em `docs/specs/` ainda: a ficha entra com a página de laboratório, depois da aprovação do visual.
- Não medido em tablet nem em celular. A malha ainda não foi enxugada.
