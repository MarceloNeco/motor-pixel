# Ficha: Motor Pixel 1.1, o motor que abre nas TVs de 2021

App: motor-pixel · Unidade: pasta `1.1/` · Versão: 1.1.0 · Origem: três recados no `frentes` (Descida 3D, 28/12/2026; TV LG, 30/12/2026)
Estado: **construída em ramo separado, não publicada.** Juntar na `main` publica o site: só com o "pode" do dono.

## 1. Para que serve
O navegador da TV LG de 2021 (Chromium 79) não consegue ler o Three.js da `1.0/`. Por isso, nessa TV, o H-rraaa não começa, o cubo do Aqua não
abre e o Mão na Massa e o Vruuum! 2.0 caem no desenho 2D. O Slide resolveu com uma cópia própria (`FeatureTesting/descida-3d/tv2021/`). A `1.1/` é
essa solução feita uma vez só, no motor, para todos os apps.

## 2. Regras
| # | Regra |
|---|---|
| RN-1 | A `1.0/` não muda em nada: nem um byte. Os apps que apontam para ela continuam iguais |
| RN-2 | A `1.1/` tem os mesmos arquivos, os mesmos módulos e as mesmas funções da `1.0/`. Ela é gerada por `ferramentas/make-1.1.js`; ninguém edita à mão |
| RN-3 | Nenhum `.js` da `1.1/` usa escrita ou função mais nova que o Chromium 79 (lista no teste CA-3) |
| RN-4 | O que falta nesse navegador (`WeakRef` e `FinalizationRegistry`) ganha um substituto dentro de `1.1/libs/three.core.js`, que só existe onde o navegador não tem o seu. Em navegador novo nada muda |
| RN-5 | Versão `1.1.0` no `manifesto.json` e no `motor.js`; nenhum arquivo da `1.1/` aponta para `/motor-pixel/1.0/` |
| RN-8 | **As duas versões convivem no mesmo aparelho.** A `1.0/` apaga toda gaveta que começa com `motor-pixel-` e não é a dela. Por isso a gaveta da `1.1/` tem outro começo, `motor-pixel@1.1-<versão>`, e a `1.1/` só apaga as gavetas antigas dela mesma. O `sw-motor.js` da `1.1/` cuida só dos endereços `/motor-pixel/1.1/`. Enquanto houver app em cada versão, o aparelho guarda as duas (cerca de 0,9 MB cada) |
| RN-9 | No navegador antigo, peça ou imagem 3D jogada fora **sem** `dispose()` fica na memória até a cena acabar (o substituto não consegue soltar sozinho). Com `dispose()`, sai na hora, como sempre. Isso fica escrito em `1.1/libs/LEIA-ME.md` |
| RN-6 | Valem as regras de sempre: sem CDN, sem nome de app, sem chave, peso dentro do manifesto |
| RN-7 | Trocar um app para a `1.1/` é trabalho da frente do app, com o teste dela. Aqui só se entrega a pasta |

## 3. Critérios de aceite (`teste/old-tv.test.js`)
| # | Dado / Quando / Então | Teste |
|---|---|---|
| CA-1 | Dada a `1.0/`, quando comparo cada arquivo com a lista guardada em `teste/1.0.sha256.json`, então todos são iguais e não há arquivo a mais nem a menos | sim |
| CA-2 | Dadas as duas pastas, então a `1.1/` tem exatamente os mesmos caminhos da `1.0/` | sim |
| CA-3 | Dado cada `.js` da `1.1/`, então não há `static{`, `?.`, `??`, `\|\|=`, `&&=`, `??=`, `.replaceAll(`, `Object.hasOwn`, `structuredClone`; `WeakRef`, `FinalizationRegistry` e `.replaceChildren(` só aparecem em arquivo que traz o substituto no começo | sim |
| CA-4 | Dado um navegador de hoje, quando carrego cada módulo pela `1.1/`, então ele entrega as mesmas funções da `1.0/`, e a cena 3D cria, desenha e destrói sem erro | sim |
| CA-5 | Dado um Chromium 79 de verdade, então a `1.0/` não abre (prova de que o laboratório é mesmo antigo), e pela `1.1/` os 10 módulos carregam e **cada um trabalha** (desenho vetorial carregado, aceso e com zoom; efeitos; guardar no aparelho; câmera e realce 3D), a cena 3D desenha uma peça, o boneco `.glb` abre e o brilho do holograma **é desenhado de verdade** (as duas passadas, com cor na tela), sem erro | sim, só no laboratório (`CHROMIUM79=<caminho>`); sem ele o teste é pulado |
| CA-6 | Dado um navegador de hoje, então o `WeakRef` continua sendo o dele; dado um sem `WeakRef` nem `FinalizationRegistry`, então a `1.1/` cria os substitutos e o 3D desenha | sim |
| CA-7 | Então a versão é `1.1.0` nos dois lugares, o `MUDANCAS.md` cita a 1.1.0, a `1.0/` continua `1.0.0` e nenhum arquivo da `1.1/` cita `/motor-pixel/1.0/` | sim |
| CA-8 | Então cada módulo e cada biblioteca da `1.1/` existe e cabe no peso do manifesto dela; sem `import "three"` solto, sem nome de app, sem chave | sim |
| CA-9 | Dada a ferramenta, quando gero a `1.1/` de novo numa pasta à parte, então sai igual à que está guardada | sim, quando o `esbuild` está instalado (`ESBUILD=<caminho>`); sem ele o teste é pulado |
| CA-10 | Dado um aparelho, quando guardo a `1.0/`, depois a `1.1/` e depois a `1.0/` de novo, então as duas continuam guardadas inteiras | sim |
| CA-11 | Dado um navegador sem `WeakRef`, quando uma peça e uma imagem entram na cena e saem com `dispose()`, então a conta de memória do 3D volta ao que era; e o `1.1/libs/LEIA-ME.md` explica a RN-9 | sim |

## 4. Quem vê o quê, dados e segurança
Biblioteca estática: sem login, sem banco, sem chamada a servidor. Nada é guardado além da gaveta do motor no aparelho.

## 5. Desempenho desde o desenho
No navegador antigo vale a RN-9 (memória de quem esquece o `dispose()`). A conversão acrescenta código para a escrita antiga. O peso de cada arquivo, antes e depois, fica no histórico desta ficha; o limite é o do manifesto.
Quadros por segundo numa TV de verdade não foram medidos: o laboratório desenha no processador.

## 6. Fora desta versão
Trocar os jogos para a `1.1/`; tirar a cópia do Slide; módulo novo; outra versão do Three.js; o tratamento de imagem do Slide (`cinema.js`) dentro do motor.

## 7. Histórico
| Data | Versão | O que mudou | Quem pediu |
|---|---|---|---|
| 31/12/2026 | 1.1.0 | Ficha e testes; a pasta ainda não existe | Recados da Descida 3D e da TV LG |
| 31/12/2026 | 1.1.0 | Pasta `1.1/` gerada. Peso: `1.0/` 894 KB, `1.1/` 891 KB (as duas partes do Three.js: 754,2 KB antes, 754,6 KB depois; os módulos ficam menores porque os comentários ficam só na `1.0/`). Visto num Chromium 79 de verdade: a `1.0/` não abre; pela `1.1/` os 10 módulos carregam e a cena, o boneco e o brilho desenham | Os mesmos |
| 31/12/2026 | 1.1.0 | Revisão independente (uma rodada): "não pode publicar", 4 achados reproduzidos. Regras RN-5 corrigida, RN-8 e RN-9 novas; CA-3 e CA-5 mais exigentes; CA-10 e CA-11 novos. A frase da linha acima sobre o brilho não estava provada: o teste só criava a cena. Consertado: substituto de `replaceChildren`, gaveta própria, brilho desenhado no teste, nota do `dispose()`. 11 de 11 testes, também no Chromium 79 de verdade. Sem segunda rodada de revisão | Revisor |
