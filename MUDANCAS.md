# Mudanças do Motor Pixel

## 1.1.0 — 31/12/2026 (em ramo separado, ainda não publicada)

- **O motor que abre nas TVs de 2021.** A pasta `1.1/` é a `1.0/` inteira, com os mesmos módulos e as mesmas funções, escrita do jeito que o navegador dessas TVs (Chromium 79) consegue ler. O Three.js continua o r187.
- O que falta nesse navegador (`WeakRef` e `FinalizationRegistry`) ganhou um substituto dentro de `1.1/libs/three.core.js`, que só existe onde o navegador não tem o seu. Em navegador novo nada muda.
- `vetor.carregarSVG` também ganhou um substituto (`replaceChildren`, que esse navegador não tem).
- **As duas versões convivem no aparelho:** a gaveta da `1.1/` se chama `motor-pixel@1.1-<versão>` (a da `1.0/` continua `motor-pixel-<versão>`), e uma não apaga a da outra. O `sw-motor.js` da `1.1/` cuida só dos endereços `/motor-pixel/1.1/`. Enquanto houver app em cada versão, o aparelho guarda as duas.
- **Cuidado no navegador antigo:** peça ou imagem 3D jogada fora sem `dispose()` fica na memória até a cena acabar. Com `dispose()`, sai na hora.
- A `1.0/` não mudou em nada e continua no ar (um teste compara arquivo por arquivo). Cada app troca para a `1.1/` quando quiser.
- A `1.1/` é feita por `ferramentas/make-1.1.js`; ninguém edita à mão. Ficha: `docs/specs/motor-1.1-tv-antiga.md`. Testes: `teste/old-tv.test.js`.

## 1.0.0 — 19/11/2026

- Primeira versão publicada em `solverone.com.br/motor-pixel/1.0/`, a partir do pacote "Motor-Grafico" (pesquisa de 16/11/2026), com o nome novo **Motor Pixel**.
- Módulos: `nucleo`, `efeitos`, `offline`, `vetor`, `zoom`, `cena3d`, `personagens3d`, `camera3d`, `realce3d`, `holograma`.
- Three.js r187 copiado em `1.0/libs/` (minificado, com licença), com os addons usados (OrbitControls, GLTFLoader e o pós-processamento do brilho). Os módulos importam a biblioteca por caminho relativo: o app **não** precisa de importmap.
- **Gaveta compartilhada**: `offline.guardarNoAparelho()` guarda o motor uma vez só no aparelho (gaveta `motor-pixel-<versão>`), para todos os apps do mesmo endereço, e só marca um módulo como guardado quando todos os arquivos dele chegaram inteiros; `1.0/sw-motor.js` entrega esses arquivos no service worker de cada app, com ou sem internet.
- `personagens3d.criarPersonagem(null, url, cena)` já usa o leitor de .glb do motor; `lista()` mostra as animações e expressões do modelo.
- Exemplos novos em `/exemplos/`: cena 3D com personagem, partes 3D que acendem (realce3d) e holograma, com um boneco .glb livre (CC0) feito por `ferramentas/gerar-boneco.js`.
- Testes em `teste/` (`node --test teste/*.test.js`).
