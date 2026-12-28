# Laboratório do Número Secreto

[![Tests](https://github.com/ddcsilva/numero-secreto-lab/actions/workflows/tests.yml/badge.svg?branch=main)](https://github.com/ddcsilva/numero-secreto-lab/actions/workflows/tests.yml)
![HTML](https://img.shields.io/badge/HTML-57606A?style=flat)
![CSS](https://img.shields.io/badge/CSS-57606A?style=flat)
![JavaScript](https://img.shields.io/badge/JavaScript-57606A?style=flat)

Guess a hidden number in as few attempts as possible. Each guess tells you whether to go higher or lower and how close you are. The game and its six hands-on lessons are in Brazilian Portuguese.

[Getting started](#getting-started) · [Mobile screenshot](docs/screenshots/phone.png) · [Trilha de estudos em português](docs/README.md)

![Medium difficulty in a desktop browser. The secret is higher than 25 and very close to, but lower than, 40.](docs/screenshots/desktop.png)

## Getting started

Use a modern browser and a local HTTP server. With Git and Python 3 installed, run the following commands.

```sh
git clone https://github.com/ddcsilva/numero-secreto-lab.git
cd numero-secreto-lab
python3 -m http.server 4173 --bind 127.0.0.1
```

Open [http://127.0.0.1:4173](http://127.0.0.1:4173). If your Python 3 command is `python`, substitute it for `python3`. Live Server also works. The browser loads native JavaScript modules over HTTP, so opening `index.html` directly can fail. There is no build step or package installation.

## How to play

1. Choose **Fácil** (1–10), **Médio** (1–50) or **Difícil** (1–100). Changing the difficulty starts a new round.
2. Enter a whole number and press **Enter** or choose **Analisar palpite**. Empty, decimal, repeated and out-of-range guesses cost no attempts.
3. Follow **maior** (higher) or **menor** (lower). In the screenshot, 40 is very close and too high. On medium difficulty, “Muito perto” means a distance of at most three, so try 37, 38 or 39.
4. After a win, choose **Jogar novamente**. The game tracks the fewest attempts separately for each difficulty.

The history shows the five most recent guesses. The game remembers every guess in the round so that an older guess still counts as a duplicate.

## Features and browser support

- Navigate with Tab, change difficulty with the arrow keys and submit guesses with Enter. The layout adapts to small screens and respects reduced motion preferences.
- Turn on **Leitura em voz** for spoken feedback. Speech depends on browser support and installed voices. If synthesis fails, the game displays a warning and keeps the text clues available.
- Best scores and the speech setting use `localStorage` in the current browser. If writes are blocked, new results last only until the page reloads. A reload always starts a fresh round.

## Tech stack and structure

| Files | Responsibility |
| --- | --- |
| [index.html](index.html), [styles.css](css/styles.css) and [assets](assets/) | Semantic HTML, CSS Grid and Flexbox, responsive controls and SVG graphics. Google Fonts supplies Space Grotesk and IBM Plex Mono, with system fallbacks. |
| [game.js](js/game.js) | Generates the number, validates guesses and returns the next round state and clue. |
| [app.js](js/app.js) and [ui.js](js/ui.js) | Connect form events to the game, render history and manage focus and live feedback. |
| [storage.js](js/storage.js) and [speech.js](js/speech.js) | Handle browser storage and optional speech synthesis through the Web Speech API. |

The guess field uses a numeric keyboard hint while preserving the typed text. Some browsers drop the comma in `2,5` from a number input, turning it into `25`. Checking the original text before conversion prevents that guess from being counted.

## Tests

With Node.js 24, run the suite from the repository root.

```sh
node --test
```

The equivalent npm command is `npm test`. Both commands use Node's built-in test runner without installing dependencies. [GitHub Actions](.github/workflows/tests.yml) runs the same suite on pushes and pull requests.

- [Game tests](tests/game.test.js) use a controlled random source to check range boundaries, hints, duplicate guesses and the end of a round.
- [Storage tests](tests/storage.test.js) simulate blocked writes, malformed records and scores saved by another tab.
- [Speech tests](tests/speech.test.js) simulate missing browser support, cancellation and synthesis errors. They do not play audio.

For a quick browser check, submit `2,5` and confirm the counter stays at zero. Finish a round, check that further guesses are disabled, then reload and verify the record. The [manual checklist](docs/06-codigo-limpo-e-testes.md#13-testes-manuais-da-interface) covers keyboard navigation, screen sizes and reduced motion.

## Study guide

The [Portuguese study guide](docs/README.md) follows the code through six chapters with diagrams, examples, common mistakes and exercises.

1. [Semantic HTML and accessibility](docs/01-html-semantico-e-acessibilidade.md)
2. [CSS, layout and responsiveness](docs/02-css-layout-e-responsividade.md)
3. [JavaScript functions and modules](docs/03-javascript-funcoes-e-modulos.md)
4. [Game logic and state](docs/04-logica-e-estado-do-jogo.md)
5. [DOM events, persistence and speech](docs/05-dom-eventos-persistencia-e-voz.md)
6. [Clean code and testing](docs/06-codigo-limpo-e-testes.md)

## Origin and credits

[Danilo Silva](https://github.com/ddcsilva) started this project as an exercise in Alura’s [Lógica de programação: explore funções e listas](https://cursos.alura.com.br/course/logica-programacao-funcoes-listas). The [original repository version](https://github.com/ddcsilva/numero-secreto-lab/tree/65999070a6049a72ac9544f189f38112f4459b69) already expanded the exercise with JavaScript modules, accessibility features, local records, optional speech and the study guide.

The [follow-up changes](https://github.com/ddcsilva/numero-secreto-lab/compare/6599907...6de7de8) tightened guess validation, kept keyboard focus on the difficulty selector when switching levels, improved recovery from storage and speech failures, and added automated tests.

The original repository did not specify a license.
