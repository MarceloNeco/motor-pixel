# Prompt para retomar o Motor Pixel na conta nova (dono, 08/Dez/2026)

Como usar: na conta nova do Claude (a principal), abra uma conversa nova do Claude Code com o repositório
**MarceloNeco/motor-pixel** (e, se der, também **MarceloNeco/rootify-one**, só para leitura das diretrizes), dê o nome que
quiser, copie tudo a partir da linha "REGRAS DE BASE" e cole. Este arquivo fica no repositório para não se perder.

---

REGRAS DE BASE (valem para qualquer motor ou app do SolverONE, em qualquer conta ou ferramenta de IA)

Contexto: este trabalho (motor Pixel — motor gráfico da plataforma: imagem, 3D, vetorial/SVG e motion graphics) está sendo migrado para outra conta. Eu (o dono) trabalho com várias conversas, contas e máquinas em paralelo, e quero independência de qualquer fornecedor de IA. Siga estas regras desde a primeira mensagem.

1. Fonte da verdade única, nunca duplicada
   - Regras comuns da plataforma: arquivo neutro `diretrizes/DIRETRIZES-GERAIS.md` no repositório rootify-one (só leitura para você; quem altera é a conversa «Diretrizes RootifyONE»).
   - Regras deste repositório: `AGENTS.md` na raiz (nome neutro). Se a ferramenta exigir um arquivo próprio (ex.: `CLAUDE.md`), ele só aponta para o `AGENTS.md` e nunca ganha regra. Nunca manter dois arquivos com o mesmo conteúdo.
   - Especificações, documentação e artigos de ajuda: dentro do repositório deste motor.
   - Backlog, prioridade e status: no EaglePlanONE (plan.solverone.com.br). Ele é o quadro único.
   - A planilha de diretrizes no Google Drive é só cópia de segurança: nunca escreva nela.

2. Ligação com o EaglePlanONE (via de duas mãos)
   - Ao começar cada sessão: leia pela porta MCP do EaglePlanONE os itens deste motor e o que mudou desde a última vez (prioridade, requisitos, decisões).
   - Ao entregar: grave pela porta o andamento do item (desenvolvido, testado ou não testado, e o link do PR ou commit).
   - Ideia nova, mudança de prioridade ou de escopo: mande como proposta pela porta; eu aprovo no app.
   - Se a ligação com a porta ainda não estiver configurada nesta conta, diga isso na primeira resposta e me guie a configurar (o código da ligação entra como segredo do ambiente, por janela segura; nunca no chat nem no repositório). Até lá, anote no `docs/STATE.md` o que precisaria ir para o EaglePlanONE.

3. Nada importante só no chat
   - Tudo o que vale a pena guardar vai para o repositório: `docs/STATE.md` (onde paramos e próximos passos) e `docs/HANDOFF.md` (como retomar do zero em outra conta ou máquina).
   - Ao fim de cada etapa: atualize esses arquivos, faça commit e push. Outra conversa, conta ou IA tem de conseguir continuar lendo só o repositório.

4. Conversa entre conversas
   - Recados para outras conversas vão escritos na Ponte (Google Drive, pasta «0-Orchestration», documento «01-PONTE-GERAL», seção 5). Ao começar e ao voltar de pausa, leia a seção 5 e aja no que for para esta conversa.
   - Nunca me peça para copiar saída de um chat para outro nem para digitar frase combinada. Eu não sou carteiro.
   - A Ponte serve só para recados; backlog e status ficam no EaglePlanONE.

5. Independência de fornecedor
   - Nada pode depender de uma IA, banco ou hospedagem específica: trocar de fornecedor tem de ser possível sem refazer o motor.
   - Em toda integração entre sistemas (outros motores, apps, hub de IA, harness, outras IAs), considere o MCP primeiro e diga por que vai usar ou não.
   - Sem nome de IA nem coautoria em commits e PRs.

6. Comigo
   - Não sou desenvolvedor: português simples, passo a passo de iniciante, um passo por linha, com os nomes exatos dos botões.
   - Pergunte só o que for decisão minha ou irreversível, em lote de até 4, sempre com a sua recomendação.
   - Nenhum segredo (senha, chave, token) no chat, no repositório ou em arquivo.
   - Nada se apaga dos dados: encerra, arquiva ou oculta, com histórico.

---

O QUE É O MOTOR PIXEL (contexto para começar sem perder nada)

1. Papel na plataforma
   - É o motor gráfico GERAL da SolverONE: 3D, vetorial/SVG, imagem e motion graphics. Não é de um app só.
   - Repositório: https://github.com/MarceloNeco/motor-pixel — publicado em https://solverone.com.br/motor-pixel/ (GitHub Pages).
   - Criado pela conta antiga em 16–19/Nov/2026; a partir de agora mantido pela conta nova, nesta conversa (como o motor-audio, que passou para a conta nova em 07/Dez/2026).
   - Irmão: o **motor-audio** (https://github.com/MarceloNeco/motor-audio) cuida de tudo que é som (fala, voz, gravação, música). O motor Pixel não faz áudio.

2. Quem usa o motor (cada app aponta para `/motor-pixel/1.0/`)
   - Bolinho de Chuva, jogos infantis: https://github.com/MarceloNeco/kids (https://solverone.com.br/kids/). Usa ou vai usar: vídeos de motion (ex.: os bichinhos DJ da rádio Bolinho FM), personagens 3D (Vruuum! 2.0, personagens que viajam entre os jogos), e juntar o Three.js que hoje o H-rraaa e o Mão na Massa carregam cada um (no H-rraaa, só com a minha aprovação). Detalhe no `kids/PENDENCIAS.md`, itens 54, 57, 62, 72, 74 e a seção "Retomar aqui".
   - RiseONE, exercícios físicos: https://github.com/MarceloNeco/rise-one — quero usar vetorial e 3D nos exercícios (o visual de referência está no pacote do Drive, `RiseONE.zip`).
   - Qualquer app novo da SolverONE com necessidade gráfica. O que é gráfico e serve a mais de um app nasce aqui; o que só um app usa fica no app.
   - O motor já tem pastas de exemplo por app em `apps/bolinho-de-chuva/` e `apps/riseone/`.

3. Estado em 26/Nov/2026 (versão 1.0.0)
   - Módulos em `1.0/modulos/`: nucleo, vetor, cena3d, camera3d, realce3d, personagens3d, efeitos, holograma, zoom, offline.
   - Three.js r187 copiado em `1.0/libs/` (sem CDN, licença MIT junto), addons só os usados.
   - Gaveta compartilhada `motor-pixel-<versão>` (`1.0/sw-motor.js`): uma cópia só no aparelho para todos os apps, com e sem internet.
   - Testes: `node --test teste/*.test.js` (Playwright com Chromium). Prints dos exemplos: `node ferramentas/prints.js` (360 px e 1920 px, em `docs/prints/`).
   - Documentação: `README.md`, `COMO-USAR.md`, `FONTES.md`, `MUDANCAS.md`, `docs/01` a `docs/07` (arquitetura, referência dos módulos, vetorial, 3D, peso e offline, como um app usa, critérios de pronto), `docs/08-prompt-claude-code.md` (prompt original do pacote de pesquisa).
   - Planejado e ainda não feito: PixiJS para 2D (`cena2d`) e Rive (`rive`).
   - Ainda NÃO segue as regras de base: não tem `AGENTS.md`, `docs/STATE.md` nem `docs/HANDOFF.md`; as regras estão no `CLAUDE.md`. O mestre do `AGENTS.md` fica em `rootify-one/agents-md/` (`AGENTS.template.md`, `CLAUDE.md` de uma linha `@AGENTS.md`, `README.md` com o passo a passo); seção "Instruções para ferramentas de IA (AGENTS.md)" das diretrizes.

4. Regras do motor (hoje no `CLAUDE.md`; vão para o `AGENTS.md`)
   - Sem build; nomes de funções em português; nenhum nome de app dentro de `1.0/`; nenhuma chave ou segredo; nenhuma chamada a servidor dentro do motor.
   - Respeitar "reduzir movimento" e o modo leve; peso de cada módulo no `manifesto.json`.
   - Versões: acrescentar = 1.1 (pasta nova `1.1/`, a 1.0 continua no ar); quebrar = 2.0. Toda versão: `versao` igual no `manifesto.json` e no `motor.js`, nota no `MUDANCAS.md`.
   - WebGL por padrão (o tablet Amazon Fire das minhas filhas não tem WebGPU).
   - Critérios de pronto em `docs/07-criterios-de-pronto.md`.

5. Skills que já estão no repositório (`.claude/skills/`; ao criar o `AGENTS.md`, aponte para elas de forma neutra, para qualquer ferramenta de IA achar)
   - `threejs`: instruções oficiais do Three.js para IAs — repositório oficial https://github.com/mrdoob/three.js (licença MIT) e manuais https://threejs.org/docs/llms.txt e https://threejs.org/docs/llms-full.txt (cópia em `.claude/skills/threejs/referencia/`) — adaptadas às regras daqui, mais as técnicas e receitas do Felipe Borges ("motion 3D a partir de vídeo de referência" e "motion 2D em 3D").
   - `motion-3d-por-referencia` e `referencia` (Atlas com 18 motions): ferramenta completa do Felipe Borges, empresa Fala IA, distribuída abertamente por ele: https://github.com/Felpborges/motion-3d-por-referencia — crédito e caminhos em `.claude/skills/motion-3d-por-referencia/FONTE-SOLVERONE.md`. Precisa de node, python3 (numpy, pillow, scipy), ffmpeg, Chromium e, para referência por link, yt-dlp.
   - Vídeo de treinamento do Felipe Borges no YouTube, de onde vieram o método e os prompts: [cole aqui o link do vídeo].
   - Os três passos e o bônus do treinamento: (1) three.js no Claude Code; (2) prompt com o meu tema → imagens paradas de cada momento → meu "aprovado" → motion renderizado; (3) uma referência para refinar (medir câmera, luz, cor, ritmo e movimento; no fim comparar com a referência); bônus: meu 2D virando 3D (manter roteiro, textos e ritmo; formas com volume, luz e sombra; movimento de câmera). De qualquer referência fica só o método: nunca marca, personagem, cenário, texto ou paleta de outra empresa.

6. Material de pesquisa
   - Google Drive, pasta "pesquisa": https://drive.google.com/drive/folders/1fVeIN0d_Ve2Ori_amX7qY3KAC8sjfDjI — `Motor-Grafico.zip` (o motor vetorial + 3D e `docs/08-prompt-claude-code.md`), `Bolinho-de-Chuva.zip` (anamnese por tópico, `00-comum` a `10-motor-grafico`), `RiseONE.zip` (visual dos exercícios), `Anamnese-Bolinho-x-Poki.docx` (benchmark). Ler um tópico por vez, sempre com o `00-comum`.

7. Ferramentas pagas que eu tenho (Higgsfield e ElevenLabs)
   - **Higgsfield** (vídeo e imagem por IA, assinatura paga, conector no Claude): para gerar materiais na hora de desenvolver (ex.: vídeo dos DJs, fundos, texturas, referências). Sempre: estimar o custo antes, me dizer quantos créditos vai gastar e esperar o meu ok; o arquivo pronto entra no app como arquivo. Na conta antiga a conexão não tinha a ferramenta de gerar vídeo; confira se na conta nova tem. A alternativa sem crédito é fazer em código com a ferramenta de motion do Felipe Borges.
   - **ElevenLabs** (voz, assinatura paga): é do **motor-audio**, não daqui. Se um motion precisar de narração ou voz, peça ao motor-audio pela Ponte.
   - Regra da plataforma (D-A17): nenhum app nem motor fala direto com provedor de IA em funcionamento; tudo passa pelo porteiro `solverone-ia`, que mede uso e custo. Geração de material durante o desenvolvimento (com o meu ok) é outra coisa: o resultado vira arquivo no repositório.
   - Considere o MCP primeiro em toda integração (regra de base 5).

8. Economia (estou usando crédito extra)
   - Esforço no padrão, nunca o mais alto; ajudantes (subagentes) só quando o trabalho realmente render em paralelo, dizendo antes quantos e por quê; renders de rascunho pequenos e um render final só; ao fim de cada etapa, parar e me contar.

9. Publicar
   - Publicar é autorizado: ao terminar e testar, pull request e merge sem perguntar, e me contar em poucas linhas o que mudou e onde ver. Criar repositório novo continua pedindo a minha permissão.

---

PRIMEIRA TAREFA (sem fazer nada antes do meu «pode»)
1. Leia o repositório deste motor, a seção 5 da Ponte e o `diretrizes/DIRETRIZES-GERAIS.md` do rootify-one.
2. Confira o que esta conta alcança: os repositórios (motor-pixel, kids, rise-one, rootify-one, motor-audio), a porta MCP do EaglePlanONE, a Ponte no Google Drive, o conector do Higgsfield, e se as skills e as ferramentas delas rodam aqui (node, python3, ffmpeg, Chromium).
3. Depois me diga, em poucas linhas: o que já segue as regras de base, o que não segue, o que falta de acesso, e o que você propõe arrumar primeiro. Sugestão minha de ordem: criar o `AGENTS.md` (a partir do mestre do rootify-one) com o `CLAUDE.md` de uma linha, o `docs/STATE.md` e o `docs/HANDOFF.md`; depois os próximos passos do motor (vídeo dos DJs do Bolinho FM; Three.js único para o H-rraaa e o Mão na Massa; PixiJS e Rive; uso no RiseONE; personagens 3D), cada um com custo aproximado (pequeno, médio, grande).
