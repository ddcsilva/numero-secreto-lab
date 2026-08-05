# Laboratório do Número Secreto

Um jogo de lógica feito com HTML, CSS e JavaScript puros. O objetivo é descobrir um número escondido usando pistas de direção e proximidade.

Este projeto começou como uma atividade que desenvolvi durante o curso [Lógica de programação: explore funções e listas](https://cursos.alura.com.br/course/logica-programacao-funcoes-listas), da Alura. A versão atual foi reorganizada e ampliada para aprofundar os estudos de HTML, CSS e JavaScript.

## Recursos

- Dificuldades Fácil (1 a 10), Médio (1 a 50) e Difícil (1 a 100)
- Pistas de direção e proximidade a cada palpite
- Validação de valores vazios, decimais, repetidos ou fora do intervalo
- Histórico dos cinco palpites mais recentes
- Melhor resultado salvo separadamente para cada dificuldade
- Leitura em voz opcional usando a API nativa do navegador
- Interface responsiva, acessível por teclado e compatível com movimento reduzido

## Como executar

O projeto usa módulos JavaScript nativos. Por isso, abra os arquivos por meio de um servidor local.

No diretório do projeto, execute:

```bash
python -m http.server 4173
```

Depois acesse [http://localhost:4173](http://localhost:4173) no navegador. Uma extensão como o Live Server também pode ser usada.

## Estrutura do projeto

```text
numero-secreto-js/
├── assets/
│   ├── favicon.svg
│   └── number-lab.svg
├── css/
│   └── styles.css
├── docs/
│   ├── README.md
│   ├── 01-html-semantico-e-acessibilidade.md
│   ├── 02-css-layout-e-responsividade.md
│   ├── 03-javascript-funcoes-e-modulos.md
│   ├── 04-logica-e-estado-do-jogo.md
│   ├── 05-dom-eventos-persistencia-e-voz.md
│   └── 06-codigo-limpo-e-testes.md
├── js/
│   ├── app.js
│   ├── game.js
│   ├── speech.js
│   ├── storage.js
│   └── ui.js
├── index.html
└── README.md
```

| Arquivo | Responsabilidade |
| --- | --- |
| `index.html` | Conteúdo, semântica e controles da página |
| `css/styles.css` | Aparência, estados visuais e responsividade |
| `js/game.js` | Regras e estado de uma rodada |
| `js/storage.js` | Recordes e preferências salvos no navegador |
| `js/speech.js` | Leitura opcional das mensagens em voz alta |
| `js/ui.js` | Leitura e atualização dos elementos da página |
| `js/app.js` | Coordenação entre regras, interface, voz e persistência |

## Material de estudo

A pasta [`docs`](docs/README.md) transforma o projeto em uma trilha prática de estudos. Comece pelo índice e siga os capítulos na ordem sugerida.

1. [HTML semântico e acessibilidade](docs/01-html-semantico-e-acessibilidade.md)
2. [CSS, layout e responsividade](docs/02-css-layout-e-responsividade.md)
3. [JavaScript, funções e módulos](docs/03-javascript-funcoes-e-modulos.md)
4. [Lógica e estado do jogo](docs/04-logica-e-estado-do-jogo.md)
5. [DOM, eventos, persistência e voz](docs/05-dom-eventos-persistencia-e-voz.md)
6. [Código limpo e testes](docs/06-codigo-limpo-e-testes.md)

Cada capítulo contém objetivos, exemplos do código real, diagramas, erros comuns e exercícios.

## Roteiro rápido de testes

1. Inicie uma rodada em cada dificuldade e confirme o intervalo exibido.
2. Envie o formulário pelo botão e pela tecla Enter.
3. Teste campo vazio, decimal, zero, valor acima do limite e número repetido.
4. Confirme que palpites inválidos não aumentam as tentativas.
5. Observe as pistas e o histórico limitado a cinco itens.
6. Ao vencer, confirme que novos palpites ficam bloqueados.
7. Inicie outra rodada e verifique a manutenção do melhor resultado.
8. Recarregue a página e confirme a persistência dos recordes e da preferência de voz.
9. Navegue pelos controles usando apenas o teclado.
10. Revise a página em telas de celular, tablet e computador.
