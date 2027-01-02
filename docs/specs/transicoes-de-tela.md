# Ficha: transições de tela (módulo `transicoes`)

App: motor-pixel · Unidade: `transicoes` · Versão: entra numa versão nova do motor, nunca na `1.0/` · Origem: ideia 172 do banco, pedido do dono em 01/01/2027
Estado: **rascunho, construído em ramo separado (`claude/pixel-transicoes-de-tela`), não publicado.** Falta o dono ver o movimento na página de laboratório e dar o "pode".
Arquivos: `laboratorio/transicoes/index.js` (o módulo), `laboratorio/transicoes/index.html` (a página de ver) · Testes: `teste/transicoes.test.js`

## 1. Para que serve
Dar a todos os apps o mesmo jeito de abrir, fechar e trocar de tela. Hoje cada app faz o seu: em cinco repositórios lidos em 01/01/2027, quase tudo abre com
movimento e fecha de uma vez, sem movimento, porque a `janela.js` tira a janela da tela na hora. Ir e voltar de página costumam ter o mesmo movimento.

## 2. Os dez movimentos
| # | Movimento | Onde se usa | Funções |
|---|---|---|---|
| 1 | Menu lateral (☰) | todos os apps | `abrirGaveta`, `fecharGaveta` |
| 2 | Menu de opções, que cresce do botão | três pontinhos, filtros | `abrirMenu`, `fecharMenu` |
| 3 | Janela: folha no celular, no meio no computador | adicionar, editar, confirmar | `abrirJanela`, `fecharJanela` |
| 4 | Aviso | "Salvo", "Desfazer" | `mostrarAviso`, `tirarAviso` |
| 5 | Troca de página, com ida e volta | abas e telas | `trocarPagina(sai, entra, 1 ou -1)` |
| 6 | Cartão que abre e vira página | resumos da tela inicial | `abrirCartao`, `fecharCartao` |
| 7 | Parte que abre e fecha | grupos do ☰, "Saiba mais" | `abrirParte`, `fecharParte` |
| 8 | Item que entra e sai da lista | compras, contas, tarefas | `entrarItem`, `sairItem` |
| 9 | Troca de fase com bolha | só jogos | `cobrirTela` |
| 10 | Prêmio | só jogos | `premiar` |

Tremer no erro e pulinho no toque já existem em `efeitos` e não se repetem aqui.

## 3. Regras
| # | Regra |
|---|---|
| RN-1 | Três tempos e duas curvas, num lugar só: entrar 0,22 s, sair 0,15 s, festa 0,45 s (só jogos); curva que desacelera no fim; curva com salto só no prêmio. Dentro da diretriz (0,15 a 0,25 s para o que abre ao clicar) |
| RN-2 | Com "reduzir movimento", do aparelho ou do app, nada se mexe e tudo continua funcionando |
| RN-3 | Cada função responde `true` (acabou, pode esconder) ou `false` (outro movimento tomou o lugar, não esconda). O app só esconde com `true` |
| RN-4 | Nada trava: se o navegador não avisar que acabou, a resposta vem em até 0,2 s depois do tempo do movimento |
| RN-5 | Código nosso, escrito do zero. Nada foi copiado da Transitions.dev: a licença dela não deixa republicar a coleção, e este repositório é público. Da Genjutsu (MIT) veio só a ideia de mostrar o movimento e esperar o sim |
| RN-6 | Sem biblioteca, sem arquivo de estilo, sem internet, sem nome de app. Escrita que o Chromium 79 entende |
| RN-7 | Nenhum app publicado muda por causa desta entrega. Cada um adota na frente dele, com o "pode" do dono |

## 4. Critérios de aceite
| # | Dado / Quando / Então | Não pode | Teste |
|---|---|---|---|
| CA-1 | Dado qualquer movimento, quando roda, então usa só os tempos e as curvas do módulo | Passar de 0,25 s fora dos jogos | sim |
| CA-2 | Dado um menu no meio da abertura, quando fecho, então ele volta de onde estava e a primeira chamada responde `false` | Pular para o começo, nem esconder o que acabou de reabrir | sim |
| CA-3 | Dado "reduzir movimento", no aparelho ou no app, então nada anima e a fase do jogo troca igual | Deixar de responder ou de trocar a fase | sim |
| CA-4 | Dado um navegador que não avisa o fim, então a resposta chega em menos de 0,6 s | Travar a tela | sim |
| CA-5 | Dado algo saindo, então ele não recebe toque; no fim os estilos voltam e nada fica rodando | Piscar na tela depois de fechado | sim |
| CA-6 | Dado um aviso centralizado por `transform`, então ele se mexe sem sair do lugar | Pular para o lado | sim |
| CA-7 | Dadas ida e volta, então os lados são opostos | Ir e voltar iguais | sim |
| CA-8 | Dado um cartão, então a página nasce no lugar dele; em aparelho fraco, só desliza | Animação pesada no modo leve | sim |
| CA-9 | Dada a troca de fase, então ela acontece uma vez, com a tela coberta, e a bolha sempre sai | Bolha presa se a fase der erro | sim |
| CA-10 | Dado um menu, então ele cresce do lado do botão | Crescer sempre do mesmo canto | sim |
| CA-11 | Então o módulo cabe em 10 KB, sem rede, sem nome de app e sem escrita nova demais | Passar de 10 KB | sim |
| CA-12 | Dada uma parte reaberta no meio do fechar, então volta ao tamanho inteiro; e as duas páginas acabam juntas | Parar pela metade, ou a página velha piscar | sim |
| CA-13 | Dado um navegador de verdade (e o Chromium 79 do laboratório), quando rodo os dez, então o começo e o fim estão no lugar certo | Erro na tela | **sem teste**: aqui não há navegador |
| CA-14 | Dado um celular simples e o tablet Fire, então nenhum movimento passa de 34 ms no pior quadro | Engasgar | **sem teste**: botão "Testar agora" da página |

## 5. Desempenho desde o desenho
Limite: 10 KB (hoje 9,6 KB). Quase tudo mexe só em posição, tamanho aparente e transparência. Exceções: parte que abre e item de lista mexem na altura de uma peça só (com mais de
uma tela e meia, só aparecem aos poucos) e o cartão recorta a página (no modo leve, não). A bolha é desenhada com um quarto do tamanho.

## 6. Como um app adota, sem mudar o aprovado
1. Nada muda sozinho: quem aponta para a `1.0/` continua igual.
2. A `janela.js` é comum aos apps: o fechar com movimento entra nela uma vez, na frente dona dela, esperando a resposta antes de tirar a janela. Sem isso, o fechar continua seco.
3. O app troca um movimento por vez e liga a opção "Reduzir animações" dele com `configurar({ reduzir: true ou false })`.
4. `<details>`: segurar o fechar, esperar `fecharParte` e só então tirar o `open`.

## 7. Para entrar no motor
- Decidir a versão: o `motor 1.1` das TVs (ramo `claude/practical-archimedes-3cxt8v`) também espera o "pode", e um teste dele exige os mesmos arquivos da `1.0/`. Recomendação: publicar o 1.1 como está e pôr este módulo na `1.2/`; ou juntar os dois antes de publicar, mudando aquele teste.
- No lugar definitivo, mudar só a linha do `import` do `nucleo`; no manifesto: `"transicoes": { "arquivo": "modulos/transicoes/index.js", "tipo": "comum", "pesoMaxKB": 10, "depende": ["nucleo"] }`.
- Falta uma revisão independente (uma rodada) antes de publicar, e os critérios CA-13 e CA-14.

## 8. Segurança e LGPD
Sem dado, sem login, sem chamada a servidor. A página usa nomes e itens inventados e não guarda nada.

## 9. Fora desta versão
Trocar qualquer app; mudar a `janela.js`; biblioteca de animação; GSAP (licença própria); movimento ligado à rolagem (ideia 100).

## 10. Histórico
| Data | O que mudou | Quem pediu |
|---|---|---|
| 01/01/2027 | Ficha, testes, módulo e página de laboratório, em ramo separado | dono: "Então bora melhorar as que são elegíveis!!!" |
