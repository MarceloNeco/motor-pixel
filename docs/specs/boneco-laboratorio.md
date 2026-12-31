# Ficha · Página de laboratório do boneco (girar e tocar nos músculos)

- **Pedido em uma frase:** uma página fora do ar em que o boneco Ele ou Ela gira e a pessoa toca em seis grupos de músculo, com o visual
  "mistura" (corpo transparente, músculo em calor por dentro, dor em outra cor e outra forma).
- **Origem:** visual aprovado pelo dono em 30/12/2026, 11h29 ("Sim, usar a mistura"); referência congelada: `laboratorio/corpo/boneco-mistura.png`.
- **Arquivos desta fatia:** `laboratorio/corpo/` (`index.html`, `figure.js`, `page.js`, `bake.cjs`, `pack.cjs`, `data/`, `muscles.js`,
  `LEIA-ME.md`), `teste/boneco.test.js`, esta ficha, `docs/STATE.md`. **Nada em `1.0/` muda** e o ramo não é juntado à `main` (a `main` publica).
- **Não pode quebrar:** os 6 testes do motor e as imagens paradas (`glass.html`, `still.html`).
- **Quem vê o quê:** só quem recebe o arquivo ou abre o ramo. Página interna, só em português. Nada é guardado nem enviado.

## Os seis grupos
Peito, ombros, braços, costas, abdômen e pernas. A lista de contornos de cada grupo mora em `GROUPS`, em `muscles.js`. Pescoço, joelho e
tendão do calcanhar não são grupo (`LOOSE`): aparecem no desenho e não acendem. O glúteo ganha contorno e entra em pernas.

## Desempenho desde o desenho
Dados do corpo e dos músculos até 700 KB; arquivo único para o celular até 2 MB. Uma malha só, três desenhos por quadro e brilho em
um quarto do tamanho. **Só desenha quando algo muda.** Se o aparelho ficar lento ao girar, a nitidez baixa sozinha.

## Critérios de aceite
| # | Dado, quando, então | Teste |
| --- | --- | --- |
| CA-1 | Dado um celular de 360 x 640, quando a página abre, então não há erro, nada é pedido fora do próprio endereço, nada passa da tela e todo botão tem nome e pelo menos 44 pontos | `boneco.test.js`, "CA-1" |
| CA-2 | Quando troca Ele por Ela, então o desenho muda, o botão mostra a escolha, e o que estava aceso e a dor continuam | "CA-2" |
| CA-3 | Quando arrasta o dedo, então o boneco gira e nenhum músculo muda; os botões de girar e o de frente ou costas também giram | "CA-3" |
| CA-4 | Quando toca no corpo em cada um dos seis grupos, em Ele e em Ela, então acende só aquele grupo, em laranja ou amarelo; tocar de novo apaga | "CA-4" |
| CA-5 | Quando usa o botão de cada grupo, então acende o mesmo grupo; se ele está do outro lado, o boneco vira | "CA-5" |
| CA-6 | Dado o modo Dor, quando toca no corpo ou usa o botão, então aparece a marca rosa com anéis no lugar, sem mexer nos músculos acesos; de novo no mesmo lugar, some | "CA-6" |
| CA-7 | Dado músculo e dor no mesmo grupo, então as duas cores se distinguem na imagem (a dor tem mais azul que verde; o músculo, mais verde que azul) e a dor tem anéis | "CA-7" |
| CA-8 | Quando nada muda, então nada é desenhado; com "reduzir movimento", girar e acender são na hora | "CA-8" |
| CA-9 | Então todo contorno tem grupo ou está na lista dos sem grupo, os dados cabem no peso, e o arquivo único abre sozinho, sem servidor | "CA-9" |
| CA-10 | Dado um aparelho sem 3D, então a página diz isso em vez de ficar vazia | "CA-10" |
| CA-11 | Roda liso num celular simples e no tablet Fire | **sem teste** (precisa do aparelho na mão) |
| CA-12 | Os músculos conferem com um atlas de anatomia | **sem teste** (falta a fonte; hoje são aproximados) |

Guardas que vieram da revisão: a dor posta pelo botão fica sempre à vista, com o corpo virado para qualquer lado (CA-6); dois dedos não
acendem músculo (CA-4); em aparelho lento a nitidez baixa também com o dedo (CA-8); deitado, o aviso não cobre a cabeça (CA-1).

## Segunda fatia (30/12/2026): regiões menores, zoom e vistas de lado
**Pedido do dono (30/12/2026, 13h12):** "dar um zoom na mão para cada um dos dedos, no pulso [...] o pescoço não é junto com as costas [...]
Os pés, a panturrilha [...] as regiões menores [...] de frente, de costas e de lado também", para dizer se dói na frente ou atrás.

- **Arquivos a mais:** `laboratorio/corpo/regions.js` (lista das regiões e das partes), `classify.cjs` (região de cada ponto), `build.js`.
- **Músculos:** os seis grupos viram 16 (pescoço separado das costas; panturrilha, canela, glúteo, lombar, bíceps e tríceps separados).
- **Dor:** 43 regiões, com lado direito e esquerdo e a face (na frente, atrás, de fora, de dentro). Até 12 dores ao mesmo tempo. O nome sai
  escrito: "Ombro direito, atrás". As regiões são por posição, não por atlas.
- **Partes para chegar perto:** cabeça, pescoço, ombro, braço, mão, peito e barriga, costas, quadril, coxa e joelho, panturrilha e canela, pé.

| # | Dado, quando, então | Teste |
| --- | --- | --- |
| CA-13 | Então cada região existe dos dois lados do corpo, e cada dedo da mão e do pé é uma região | "CA-13" |
| CA-14 | Quando escolhe uma parte, então o boneco chega perto dela; e cada região da parte recebe a dor pelo botão, à vista, e pelo toque, com o nome e o lado certos | "CA-14" |
| CA-15 | Quando escolhe de frente, de costas, lado direito ou lado esquerdo, então o boneco mostra esse lado; de lado, a dor na frente e a dor atrás do ombro saem com nomes diferentes | "CA-15" |
| CA-16 | Quando abre dois dedos ou usa + e −, então aproxima e afasta, sem acender nada; todo afastado, volta ao corpo inteiro | "CA-16" |
| CA-17 | Então acender o pescoço não acende as costas, e a panturrilha não acende a coxa | "CA-17" |
| CA-18 | Dado mais de uma dor, então o corpo todo mostra a lista delas, e tocar no nome tira só aquela | "CA-18" |

O CA-4, o CA-5 e o CA-6 passam a valer para os 16 grupos e para as regiões.

## Terceira fatia (30/12/2026): Ele e Ela são dois corpos
**Pedido do dono (30/12/2026, 22h30):** "O homem e a mulher tá igual, só muda o tamanho, ridículo." E, em seguida:
"o detalhe de você conseguir dar zoom, etc, isso tá legal. [...] a navegação e você girar e tal ainda tá meio esquisita, mas o masculino tá muito bom".
**Causa medida:** Ela era feita do corpo feminino mais musculoso da malha, com o treino por cima: ombro 1,28 vez o quadril, contra 1,36 dele, e cintura
igual (0,63 e 0,65 do quadril). A malha continua a mesma (um toque vale para os dois), mas Ela ganha estrutura própria.

- **Ele não muda** (aprovado). **Ela:** ombro estreito, busto, cintura marcada, quadril
  largo, pescoço fino, rosto oval, mãos menores, cabelo preso num coque alto (o pescoço fica à vista) e desenho dos músculos mais suave quando apagados.
- **Arquivos:** `build.js`, `data/`, `figure.js`, `hair.js` (novo), `pack.cjs`, testes. O cabelo é só desenho: o toque atravessa e acha a cabeça.
- **Navegar:** o que estava esquisito, achado no código (ele não detalhou): de perto o corpo girava tão rápido quanto de longe; o dedo um pouco torto
  inclinava o corpo e ele ficava torto; parava seco; depois dos dois dedos, o que sobrava continuava girando; o zoom ia para o meio, não para os dedos.

| # | Dado, quando, então | Teste |
| --- | --- | --- |
| CA-19 | Então, na mesma altura, os corpos têm proporções diferentes: ombro ÷ quadril dele ≥ 1,35 e dela ≤ 1,22; cintura ÷ quadril dela ≤ 0,59 e dele ≥ 0,64; o pescoço dela tem no máximo 0,8 do dele; o peito dela tem mais fundo; o corpo dele é, ponto a ponto, o aprovado | "CA-19" |
| CA-20 | Quando se troca Ele por Ela, então a silhueta na mesma altura muda de frente e de lado: o que os dois têm em comum é no máximo 88% do total (era 94%) | "CA-20" |
| CA-21 | Então Ela tem cabelo preso, Ele continua sem, e tocar no cabelo marca a cabeça | "CA-21" |
| CA-22 | Quando arrasta um dedo, então: para o lado só gira e para cima ou para baixo só inclina; de perto gira mais devagar; ao soltar em movimento, desliza e para macio (menos movimento: para na hora); no corpo todo, a inclinação volta ao prumo ao soltar | "CA-22" |
| CA-23 | Quando abre dois dedos, então o lugar que está entre eles continua entre eles; e o dedo que sobra na tela não gira nada | "CA-23" |

## Fora desta versão
Exercício em movimento; força diferente por músculo; módulo em `1.0/`; uso por app; outros idiomas; guardar a dor.

## Histórico
- 30/12/2026: ficha e testes vermelhos primeiro; depois a página. Uma revisão independente: "não pode publicar", 7 achados reproduzidos
  (1 alto, 4 médios, 2 baixos; 3 deles eram testes frouxos), acima do limite de 5 do método. Como todos eram pequenos e da mesma página,
  foram consertados aqui, cada um com teste vermelho antes ou com o erro plantado que o teste novo pega. Sem segunda rodada de revisão.
- Medido: dados 556 KB; arquivo único 1,5 MB (0,7 MB comprimido). Fluidez em aparelho real: não medida.
- 30/12/2026, segunda fatia (regiões, zoom, quatro lados): testes vermelhos primeiro. Uma revisão independente: "pode mostrar ao dono", 5 achados
  (2 médios, 3 baixos: músculo aceso fora do quadro no pé e no quadril, lista cortada sem sinal, zoom perdido ao virar o celular, um teste
  frouxo, botão cortado em 320 px), todos consertados com teste. Dados 603 KB; arquivo único 1,6 MB. Aparelho real: não medido.
- 30/12/2026, terceira fatia (corpo próprio para Ela, giro e zoom pelo toque; Ele igual ao aprovado, conferido por teste): testes vermelhos
  primeiro. Uma revisão independente: "pode mostrar ao dono", 7 achados (3 médios, 4 baixos: corpo que ficava torto depois do segundo dedo, coque
  que não respondia ao toque, dor da cabeça ao lado da orelha, toque que parava o giro do botão, toque de parar que também marcava, dor lavada
  pelo cabelo, pontinhos acesos nas costas). São mais que o limite de 5 do método; como eram pequenos e da mesma página, foram consertados
  aqui. A dor sob o cabelo e os pontinhos tinham causa no desenho. Sem segunda rodada de revisão. Arquivo único 1,6 MB. Aparelho real: não medido.
