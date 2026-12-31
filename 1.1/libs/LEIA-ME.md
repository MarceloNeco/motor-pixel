# libs — bibliotecas copiadas (sem CDN)

- `three.module.js` + `three.core.js`: Three.js **r187** (npm `three@0.187.0`), minificados com esbuild, licença MIT em `LICENSE-three.txt`.
- `three-addons/`: só os addons que o motor usa (OrbitControls, GLTFLoader e dependências, pós-processamento do brilho),
  minificados, com o `import 'three'` trocado por caminho relativo (o app não precisa de importmap).
- Planejados (ainda não copiados): PixiJS (`cena2d`) e Rive (`rive`), quando esses módulos entrarem.
- **Só na `1.1/`:** no começo do `three.core.js` há substitutos de `WeakRef` e `FinalizationRegistry` para navegador anterior ao Chromium 84 (TVs de 2021). Lá, peça ou imagem 3D jogada fora sem `dispose()` fica na memória até a cena acabar; com `dispose()`, sai na hora.
Para trocar a versão do Three.js: nova pasta de versão do motor (ex.: `1.1/`), nunca por cima da `1.0/`.
