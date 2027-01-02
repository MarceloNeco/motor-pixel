<!-- solverone:common v1.0.2 start — generated from rootify-one/agents-md/AGENTS.template.md; do not edit by hand -->
# motor-pixel — instructions for any AI tool or developer

This file is the single source of instructions for this repository. `CLAUDE.md` only imports it.
Read it first, then `ARQUITETURA.md` (Portuguese, for the owner), `PENDENCIAS.md` and `docs/specs/`.

## 1. The platform in five lines

- SolverONE is a family of web apps (solverone.com.br). The owner, Marcelo, is not a developer: talk to him in
  plain Brazilian Portuguese, step by step. He decides product; technical decisions are proposed with a recommendation.
- Source of truth for directives, backlog, specs and work orders: **EaglePlanONE** (when live; until then, the platform
  directive and this repository's documents). Resource inventory (repositories, databases, hosting): **ArchONE**.
  Switches, plans, accounts and families: **RootifyONE**. Help and tours: **AssistONE** (package `assistone.json`).
- The platform directive is `diretrizes/DIRETRIZES-GERAIS.md` (Portuguese; master in `rootify-one`).
  This file points to its sections instead of repeating them.
- Nothing in the platform is a harness: the tool reading this file writes the code. Model and effort are chosen by the
  tool, never by the platform. Anything a tool sends to EaglePlanONE is a pending proposal until the owner approves it.
- Zero cost: free tiers only. A piece that needs a paid service is designed and documented, not switched on.

## 2. Non-negotiable rules

1. **No secrets** in code, repository, chat or files. Keys live only in the server vault (Supabase secrets) or in the
   person's browser vault. If a key shows up in the chat, ask the owner to revoke it.
2. **Rule zero:** before building anything the directive asks for and this repository does not have yet, list what is
   missing and get the owner's explicit "pode". Never create repositories. Publishing rules are in the repository block.
3. **Code in English** (identifiers, comments, file names, SQL objects, JSON keys, commit messages). User-facing text in
   pt-BR, en-US and es-ES. Documents for the owner in Portuguese. Legacy is translated only when rewritten for another
   reason; public contracts keep their names.
4. **No AI vendor or model names** in code, comments, commit messages or user-facing text. No co-author trailers.
5. **Spec first (SDD):** nothing is built or changed without a spec sheet in `docs/specs/` with acceptance criteria;
   every criterion has a test (or says "sem teste"); every change names the sheet that asks for it; if reality changed,
   fix the sheet first. Format: directive section "Especificação antes do código", model in
   `rootify-one/docs/specs/sdd-solverone.md`.
6. **Definition of done:** 14 points with the applicability rule (directive section "Definição de pronto"). What does
   not apply today is written as "não aplicável hoje" with the reason in one line.
7. **Ownership by prefix:** never create, alter or grant on database objects, master files or contracts owned by another
   repository. Ask through the Ponte (`01-PONTE-GERAL`, section 5) instead.
8. **Never edit the AssistONE copies:** `assistone.js` and the `assistone/` folder are identical to the master in
   `MarceloNeco/assist-one` (private) and are only replaced whole, from a published master version. If a copy has a bug,
   ask the ASSISTONE conversation through the Ponte. `assistone.json` is not a copy: it is this repository's AssistONE
   package; keep it up to date in the same pull request whenever a screen, a place (`data-ajuda`) or a tour step changes.
9. **The Ponte first; the owner is not a courier** (owner, 06/Dez/2026): (a) at the start of a session, and whenever the
   owner comes back after a pause (another day or a new subject), read the Ponte (`01-PONTE-GERAL`, section 5) on your
   own before answering, and act on what is asked of this conversation there; (b) never ask the owner to copy output from
   one chat to another or to type an agreed phrase: anything meant for another conversation is written in the Ponte
   (short there, long in the owning repository); (c) ask the owner only what is his decision, with a recommendation, so
   he can answer yes or no.

## 3. Working on an item (the EaglePlanONE protocol)

1. Every piece of work has an **item code** `PREFIX-000000` (e.g. `OMNI-000008`), issued by EaglePlanONE. Until it is
   live, the owner gives the code or the `PENDENCIAS.md` number.
2. **With the port** (an MCP connection to EaglePlanONE): read the work order by its code, mark it picked up, write the
   spec copy into `docs/specs/`, ask the owner through the port, and return the deliverables below. **Without the port:**
   the owner pastes the order; the spec copy still goes into `docs/specs/`; everything else is the same.
3. **Branch:** `<prefix>-<number>-<short-slug>`, lowercase ASCII (e.g. `omni-000008-car-service-order`). If your tool
   imposes the branch name, keep it and put the code in the PR title and in the first line of the PR body
   (`Item: OMNI-000008`).
4. **Pull request title:** `OMNI-000008 · <short title in Portuguese>`. Several items: all codes before the `·`.
5. **"Done" has four deliverables:** (a) the pull request link; (b) the acceptance results published by this
   repository's automated check (`acceptance-results.json`, contract `acceptance-results/1`; generated by the test
   runner, never written by hand); (c) `assistone.json` updated in the same PR and passing the AssistONE validator
   (only when this repository uses the AssistONE);
   (d) knowledge-base article proposals, through the port or under the heading `## Knowledge base proposals` in the
   PR body. A pull request missing one of them is not done.
6. **Propose, never write truth:** directives, backlog items and articles go to EaglePlanONE as pending proposals.
   Until EaglePlanONE is live, the owner's spreadsheet ("0-SolverONE DIRETRIZES E BACKLOG") is the source of truth for
   directives and backlog, and **only the directives conversation (rootify-one) writes to it**: every other conversation
   asks it through the Ponte, section 5 (tab, subject, ready text), and the four rules apply (one file; new row at the
   end of the tab; never renumber "#"; never sort part of a tab) (owner, 06/Dez/2026). Once EaglePlanONE is live, nobody
   writes to it. `PENDENCIAS.md` numbers are never changed or reused.
7. **Work started without an item:** open the pull request anyway (no code in the title) and propose the record through
   the port. EaglePlanONE lists it under "Trabalho sem item" for the owner to link or create.

## 4. Before you push

- Run this repository's tests (section "How to test" below): they generate `acceptance-results.json` locally so you see
  what you are about to publish. Run the AssistONE validator (`node assistone/pacote.js .`; `teste/rodar.js` also calls
  it). Update `versoes.json`, `sw.js`, `ARQUITETURA.md`,
  `PENDENCIAS.md` and the spec sheet's history, as the repository block says.
- Keep each pull request to one item. Never rewrite history on a branch you did not create.

## 5. Handoff

Every delivery ends by updating the Handoff section of the repository block (date, tool, incremental, next step)
before the final commit. Every agent reads it first and handles everything dated after its own last pass.
<!-- solverone:common end -->

<!-- repository block: maintained by this repository's own conversation -->
## 6. This repository

Motor Pixel is the **graphics engine of the SolverONE platform**: 3D (Three.js r187, copied locally), vector/SVG, image and
motion graphics (animations and videos made in code). It belongs to no app: each app is a client. Clients today: Bolinho de
Chuva (repository `kids`, solverone.com.br/kids/), RiseONE (repository `rise-one`) and any new SolverONE app with graphic
needs. Sound is not here: it belongs to the sibling engine `motor-audio`.
Published at `https://solverone.com.br/motor-pixel/` (GitHub Pages, public repository); apps import
`/motor-pixel/1.0/motor.js`. Stage: static library, no login, no database, no server calls.
It must never: contain an app name inside `1.0/` (what only one app uses stays in that app); call a server or an AI provider
at runtime (platform rule D-A17: AI goes through the `solverone-ia` gateway, and only from apps); load anything from a CDN;
hold a key or secret; break `/1.0/` for the apps that already point to it.

## 7. Layout

| Path | What lives there |
|---|---|
| `1.0/motor.js` | Entry point: `Motor.usar(...)` loads modules on demand; holds `versao` |
| `1.0/manifesto.json` | Module list, dependencies, libraries and maximum weight of each module; holds `versao` |
| `1.0/modulos/` | `nucleo`, `efeitos`, `offline`, `vetor`, `zoom`, `cena3d`, `camera3d`, `realce3d`, `personagens3d`, `holograma` |
| `1.0/libs/` | Three.js r187 (minified, MIT licence) and only the addons in use |
| `1.1/` | The same engine for the browsers of 2021 TVs (Chromium 79): made from `1.0/` by `ferramentas/make-1.1.js`, never edited by hand (spec `docs/specs/motor-1.1-tv-antiga.md`). **Published on 02/Jan/2027 with the owner's "pode"; no game points to it yet** |
| `1.0/sw-motor.js` | Shared drawer `motor-pixel-<version>`: one copy on the device for every app of the domain, online and offline |
| `exemplos/` | Live examples (vector, 3D, highlight, hologram) and `sw-de-um-app.js` (how an app's service worker uses the drawer) |
| `apps/bolinho-de-chuva/`, `apps/riseone/` | Plans of how each client app uses the engine (documents only; never imported by `1.0/`) |
| `docs/01`–`docs/07` | Architecture, module reference, vector, 3D, weight and offline, how an app uses it, criteria of done |
| `docs/STATE.md`, `docs/HANDOFF.md` | Where we stopped and next steps; how to resume from scratch on another account or machine |
| `docs/PROMPT-*.md` | Historical prompts the owner pasted to start conversations (kept as written) |
| `docs/prints/` | Screenshots of the examples at 360 px and 1920 px |
| `teste/` | Tests (`node --test teste/*.test.js`, Playwright with the environment's Chromium) |
| `ferramentas/` | Local server, screenshot tool, CC0 test character generator, `make-1.1.js` (makes `1.1/`; needs esbuild in the workshop only) |
| `.claude/skills/` | Skills any AI tool can read as plain Markdown: `threejs` (official Three.js guidance for AIs adapted to these rules), `motion-3d-por-referencia` and `referencia` (motion 3D from a reference video or image, by Felipe Borges / Fala IA; credit in `FONTE-SOLVERONE.md`) |
| `README.md`, `COMO-USAR.md`, `FONTES.md`, `MUDANCAS.md` | Overview, how to use, sources and licences, release notes |

## 8. How to test and publish

- Tests: `node --test teste/*.test.js`. Before publishing a visual change: `node ferramentas/prints.js` (examples at 360 px
  and 1920 px, saved in `docs/prints/`).
- Versions: apps point to `/1.0/`. Adding = `1.1` (new folder `1.1/`; `1.0/` stays online); breaking = `2.0`. Every version:
  the same `versao` in `1.0/manifesto.json` and `1.0/motor.js` (a test checks it) and a note in `MUDANCAS.md`.
  Documentation-only deliveries do not bump the version.
- Publishing: **always authorized** (owner, 02/Nov/2026). Branch from `origin/main`, pull request, tests green, merge, then
  tell the owner in a few plain lines what changed and where to see it. GitHub Pages republishes from `main`.
  Undo: revert the merge commit on `main`.
- There is no `versoes.json`, `sw.js`, `ARQUITETURA.md`, `PENDENCIAS.md` or `assistone.json` here (library, not an app; no
  AssistONE). Their roles: `MUDANCAS.md` (release notes), `1.0/sw-motor.js` (offline), `docs/01`–`07` (architecture),
  `docs/STATE.md` (backlog notes until EaglePlanONE is live). `acceptance-results.json`: não aplicável hoje (no spec sheets
  in `docs/specs/` yet and the platform workflow master does not exist).

## 9. Owner's rules specific to this repository

- Public function names stay in **Portuguese** (`usar`, `criarCena`, `realcar`…): they are a public contract the apps
  already call (owner, 08/Dez/2026). New internal code follows the common block.
- **WebGL by default**; the children's Amazon Fire tablet has no WebGPU (owner, Nov/2026).
- Respect "reduce motion" and light mode; the weight of each module lives in `manifesto.json` (owner, 16/Nov/2026).
- **Shared drawer**: the engine is stored once per device for every app of the domain (owner, 16/Nov/2026).
- **Home of everything graphic** for every SolverONE app (owner, 24/Nov/2026). Using 3D? Follow the `threejs` skill; when
  the Three.js version changes, update its `referencia/` too. From any reference, keep only the method: never a brand,
  character, scene, text or palette of another company. A finished video goes into the app as a file.
- Paid generation tools (owner, 08/Dez/2026): Higgsfield (video and image) only during development, with a credit estimate
  and the owner's ok first; the result enters as a file. Voice and narration belong to `motor-audio` (ask through the Ponte).
- Integrations: consider MCP first and say why it is or is not used (owner, 08/Dez/2026).
- Nothing important lives only in the chat: update `docs/STATE.md` and `docs/HANDOFF.md` at the end of every step
  (owner, 08/Dez/2026).
- Owner contact: plain Brazilian Portuguese, step by step, one step per line, exact button names; questions only on his
  decisions, at most 4 at a time, each with a recommendation; low cost (default effort, helpers only when worth it, small
  draft renders and one final render).

## 10. Handoff (state of the repository)

- Last delivery: 31/Dec/2026 (cloud coding session, Brazino account, which took the Pixel front on this day) — **engine 1.1.0, the one that opens on 2021 TVs, built on
  31/Dec/2026 and published on 02/Jan/2027 with the owner's "Com certeza, vai em frente" (`https://solverone.com.br/motor-pixel/1.1/`)** (spec `docs/specs/motor-1.1-tv-antiga.md`, CA-1 to CA-9; tests
  `teste/old-tv.test.js`, committed red before the code). `1.1/` is `1.0/` converted for Chromium 79 with stand-ins for `WeakRef` and `FinalizationRegistry` at the
  top of `libs/three.core.js`; `1.0/` did not change (`teste/1.0.sha256.json` guards it: **a change in `1.0/` must fail there**). To make it again:
  `ESBUILD=<path to node_modules/esbuild> node ferramentas/make-1.1.js`. CA-5 runs only with a real Chromium 79 (`CHROMIUM79=<path>`): seen green in the session.
  One independent review: "cannot publish", 4 findings reproduced (2 high, 2 medium), each a red test before the fix: `vetor.carregarSVG` broke on Chromium 79
  (`replaceChildren`: stand-in at the top of the module); **the offline drawers of 1.0 and 1.1 deleted each other, so the drawers of 1.1 are called
  `motor-pixel@1.1-<version>` and its `sw-motor.js` looks after `/motor-pixel/1.1/` only** (RN-8, CA-10); no test drew the glow (CA-5 now draws it and makes every
  module work); on browsers without `WeakRef` what is dropped without `dispose()` stays in memory until the scene ends (RN-9, written in `1.1/libs/LEIA-ME.md`).
  **A test that only loads a module proves nothing about what the module does.** Not tried on a real TV. Next: each game moves to `1.1/` in its own front.
- Before: 24/Dez/2026 — documents only: `docs/STATE.md` and `docs/HANDOFF.md` brought up to date; the sync between the
  two accounts lives in `MarceloNeco/frentes` (line "Pixel", `passagens/pixel.md`), and the Ponte is an archive since
  20/Dez/2026 (common block here still v1.0.2; copy the newer one on the next delivery). Engine unchanged (1.0.0).
- Before: 08/Dez/2026 — adopted `AGENTS.md` (common block v1.0.2), one-line `CLAUDE.md`, `docs/STATE.md` and
  `docs/HANDOFF.md`; the old-name test no longer reads the historical prompts. Engine unchanged (1.0.0).
- Who worked when:

  | From | To | Tool | Summary |
  |---|---|---|---|
  | 2026-11-16 | 2026-11-26 | Claude Code (cloud), old account | Engine 1.0.0, examples, tests, 3D skills |
  | 2026-12-08 | 2026-12-08 | Claude Code (cloud), new account, project "PIXEL Image Engine" | Migration: base rules adopted |
  | 2026-12-24 | 2026-12-24 | Cloud coding session, marceloneco account | Documents synced for the two accounts |

- Next step: see `docs/STATE.md`, section "Próximos passos".
