# Laboratório: biblioteca de movimentos (teste em blocos)

**Fora do ar e fora do motor.** Nada aqui é importado por `1.0/` nem por nenhum app. É a prova da ideia 65: um boneco de blocos faz
agachamento, flexão e prancha lateral com as poses guardadas como números, o músculo muda de cor por código e o movimento é conferido
por teste. Ficha: `docs/specs/movimentos-teste.md`. Quadro: `docs/quadro-de-projeto/biblioteca-de-movimentos/`.

**Os movimentos são rascunho (`status: draft`).** Nenhum entra num app antes de um profissional de educação física ou fisioterapia
conferir (decisão do dono, ainda em aberto).

| Arquivo | O que é |
| --- | --- |
| `data/` | Os dados: esqueleto, músculos, os três exercícios e a fonte de fora. **Nunca digitados à mão:** saem de `tools/build.js` |
| `kinematics.js` | Onde fica cada osso e cada ponto numa pose (só contas) |
| `checks.js` | A conferência: limites das articulações, postura, apoios, laço, lados iguais, equilíbrio e músculos |
| `mannequin.js` | O boneco de blocos no palco 3D (só desenha) |
| `index.html` | A página para ver; usa o `cena3d` e o `realce3d` do motor como estão |
| `tools/build.js` | Gera os dados: `node laboratorio/movimentos/tools/build.js` |
| `tools/sheet.cjs` | Folha de poses e vídeo curto de cada exercício: `node laboratorio/movimentos/tools/sheet.cjs <pasta de saída>` |

Ver no computador: `node -e "require('./ferramentas/servidor.js').abrir().then(x=>console.log(x.base+'laboratorio/movimentos/'))"`.
Testes: `node --test teste/movimentos.test.js`.

## O que os testes não veem (visto a olho em 29/12/2026)
- É um boneco de blocos: serve para acertar o movimento, não para julgar beleza.
- Na flexão, o peitoral (músculo principal) fica virado para o chão; só aparece girando a câmera.
- A prancha lateral é parada (exercício de sustentação), sem entrada nem saída.
- A flexão é feita com as mãos um pouco mais abertas que os ombros e o cotovelo a uns 45 graus do corpo.
- Dois limites de articulação estão acima da tabela usada e esperam o profissional: tornozelo com o peso do corpo (35 graus) e punho
  apoiado (90 graus).
- A segunda fonte de músculos (wger) não pôde ser lida; só uma fonte foi comparada.
- Não foi medido em tablet nem em celular de verdade.
