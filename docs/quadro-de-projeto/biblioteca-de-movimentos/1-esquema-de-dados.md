# Biblioteca de movimentos do corpo · Página 1 · O que a biblioteca guarda

**Situação: proposta de 29/12/2026, seguindo por delegação do dono; ainda não revisada por quem não escreveu.** A revisão independente
acontece antes de qualquer coisa ir para a `main` ou para um app.

Não há banco de dados. Tudo são **arquivos de dados** (JSON) que acompanham o motor e ficam na gaveta compartilhada do aparelho. Nenhum
dado de pessoa é guardado. O que muda com o tempo (lista de músculos, de exercícios, limites) é dado, nunca texto fixo no código.

## Os quatro arquivos

| Arquivo | O que guarda | Tamanho hoje | Em 3 anos (estimativa) | Quem muda |
| --- | --- | --- | --- | --- |
| `skeleton.json` | O esqueleto do boneco: ossos, tamanhos em fração da altura, o que cada articulação dobra e até onde, pontos de apoio, peso de cada parte do corpo e as formas do boneco de blocos | 1 arquivo, cerca de 15 KB | 1 arquivo | Só o motor |
| `muscles.json` | Os grupos de músculo: código, nome em português, inglês e espanhol, e se aparece de frente ou de costas | 18 grupos, cada um dos dois lados | Até uns 30 grupos | Só o motor |
| `exercises/<código>.move.json` | Um exercício: nomes nos três idiomas, duração, músculos principais e de apoio, as poses como números, os pontos que ficam apoiados e as regras de postura | 3 arquivos, até 30 KB cada | 100 a 300 arquivos | Só o motor, depois da assinatura do profissional |
| `reference-muscles.json` | O que as fontes de fora dizem sobre os músculos de cada exercício, com o link e a licença, para a conferência | 3 exercícios | 1 linha por exercício | Só o motor |

## Campos principais

**Osso (`skeleton.json`, lista `bones`):** `name`; `parent`; `offset` (onde começa, em fração da altura); `dofs` (cada movimento que a
articulação faz, com nome de clínica: flexão, abdução, rotação; o eixo, o sinal e o mínimo e o máximo em graus).
Tamanhos do corpo: tabela de Drillis e Contini, como publicada por Winter (Biomechanics and Motor Control of Human Movement, 2009).
Limites das articulações: tabela da AAOS (academia americana de ortopedia). Dois limites estão acima dela e **precisam do profissional**:
tornozelo dobrado com o peso do corpo (35 graus; a tabela diz 20 sem peso) e punho apoiado no chão (90; a tabela diz 70).

**Ponto (`points`):** um lugar com nome preso a um osso (calcanhar, ponta do pé, joelho, punho, cotovelo). É o que as regras medem.

**Exercício (`*.move.json`):**
- `id`, `names` (pt, en, es), `duration` (segundos de uma repetição), `loop`, `symmetric`.
- `muscles.primary`, `muscles.secondary` (códigos de `muscles.json`) e `muscles.unconfirmed` (apoios que a fonte não cita e o profissional
  confirma).
- `anchor`: o ponto do corpo que fica preso ao chão e onde.
- `keyframes`: as poses. Cada uma tem `t` (de 0 a 1), `root` (giro do corpo inteiro, em graus) e `joints` (o ângulo de cada articulação,
  em graus). O motor passa de uma pose à outra.
- `contacts`: os pontos que ficam apoiados e não podem escorregar.
- `rules`: a postura certa, escrita como regra que o teste mede (alinhado, em cima de, paralelo ao chão).
- `status`: `draft` até o profissional assinar; só `signed` pode entrar num app.

## Quem vê e quem muda
Tudo é público (o motor é uma biblioteca aberta, sem login). Não há dado pessoal. Só o repositório do motor muda os arquivos.

## Desempenho desde o desenho
- **Volume:** 3 exercícios hoje; 300 em 3 anos. Com 30 KB no máximo cada, 300 exercícios dão até 9 MB se todos forem baixados. Por isso
  **o app baixa só os exercícios que usa**, um arquivo por exercício, nunca a lista inteira.
- **Cálculo por quadro:** 17 ossos e cerca de 30 pontos; conta simples, sem busca. Orçamento: menos de 1 milissegundo por quadro.
- **Limite de peso:** exercício até 30 KB; boneco até 1 MB. Os testes medem os dois.
- **A conferir com o aparelho na mão:** 30 quadros por segundo no tablet Fire.

## Fora desta página
O mapa do corpo em vetor, o sistema nervoso e o boneco final (base do MakeHuman) ganham seus campos quando chegarem.
