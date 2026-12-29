# Ficha · Biblioteca de movimentos: teste de três exercícios em blocos

- **Pedido em uma frase:** provar, fora do ar, que um boneco de blocos faz agachamento, flexão e prancha lateral com poses guardadas como
  números, que o músculo muda de cor por código e que o movimento pode ser conferido por teste.
- **Origem:** ideia 65; quadro em `docs/quadro-de-projeto/biblioteca-de-movimentos/` (página 0 congelada em 24/12/2026; página 1 proposta).
- **Onde mora:** `laboratorio/movimentos/` e `teste/movimentos.test.js`. **Nada em `1.0/` muda** e nada é publicado: o ramo não é juntado
  à `main`.
- **Arquivos desta fatia:** `laboratorio/movimentos/**`, `teste/movimentos.test.js`, esta ficha, as duas páginas do quadro, `docs/STATE.md`.
- **Não pode quebrar:** os 6 testes do motor (`teste/motor.test.js`).
- **Quem vê o quê:** só quem abre o ramo. A página do laboratório é interna e está só em português; os nomes de músculos e de exercícios
  já estão nos três idiomas, nos dados.

## Números
Altura do boneco 1,70 m. Exercício até 30 KB. Pasta do laboratório até 1 MB (sem contar o Three.js do motor). Conferência em 120 quadros
por repetição. Tolerâncias: apoio até 1 cm do chão e até 1 cm de escorregão; alinhamento até 5 graus; coxa paralela até 6 graus.

## Critérios de aceite
| # | Dado, quando, então | Teste |
| --- | --- | --- |
| CA-1 | Dado os dados, então existem os três exercícios, cada um com até 30 KB, nomes em pt, en e es, e todos os músculos citados existem na lista; a lista tem pelo menos 15 grupos com os três idiomas | `movimentos.test.js`, "CA-1" |
| CA-2 | Dado um exercício, quando se percorre a repetição inteira, então nenhuma articulação passa do limite da tabela (joelho não dobra para a frente, cotovelo não dobra ao contrário) | "CA-2" |
| CA-3 | Então as regras de postura valem. Agachamento: joelho na direção do pé, coluna reta, coxa paralela ao chão embaixo. Flexão: ombro, quadril e tornozelo em linha, e o cotovelo dobra de verdade. Prancha lateral: pescoço, quadril e tornozelo em linha, cotovelo embaixo do ombro | "CA-3" |
| CA-4 | Então os pontos de apoio ficam no chão e não escorregam (pés no agachamento; mãos e pontas dos pés na flexão; cotovelo e lado do pé na prancha), e nada atravessa o chão | "CA-4" |
| CA-5 | Então o laço fecha, não há salto entre quadros e os dois lados do corpo fazem o mesmo quando o exercício é simétrico | "CA-5" |
| CA-6 | Então o centro de massa fica sobre os apoios (o boneco não cairia) | "CA-6" |
| CA-7 | Então o músculo principal é o mesmo da fonte de fora e os de apoio da fonte estão todos na nossa lista | "CA-7" |
| CA-8 | Teste do teste: dado um movimento estragado de propósito (joelho ao contrário, pé que escorrega, quadril caído na prancha, laço que não fecha, braço de um lado só), então a conferência reprova cada um pelo motivo certo | "CA-8" |
| CA-9 | Dado a página do laboratório, quando abre, então não há erro, há um botão com nome para cada exercício, e clicar troca o exercício e acende os músculos dele (principal forte, apoio fraco) sem recarregar; com "reduzir movimento" o boneco fica parado na pose do meio | "CA-9" |
| CA-10 | Então a pasta do laboratório pesa até 1 MB e os arquivos de dados são iguais aos que o gerador produz | "CA-10" |
| CA-11 | Roda liso (30 quadros por segundo) no tablet Fire e num celular simples | **sem teste** (precisa do aparelho na mão) |
| CA-12 | Um profissional de educação física ou fisioterapia confere os movimentos | **sem teste** (decisão do dono; os dados ficam como `draft`) |

## Fora desta versão
Boneco bonito (base do MakeHuman); mapa do corpo em vetor; sistema nervoso; mais exercícios; módulo dentro de `1.0/`; uso por qualquer
app; flexão com as pernas apoiadas nos joelhos e outras variações; segunda fonte de músculos (wger: não foi possível ler nesta sessão).

## Histórico
- 29/12/2026: ficha criada; testes vermelhos primeiro (16 falhando); depois o código (16 passando). Câmeras ajustadas depois de ver as folhas de poses.
