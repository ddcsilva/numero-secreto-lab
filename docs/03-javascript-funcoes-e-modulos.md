# JavaScript, funções e módulos

Neste capítulo você estuda a base da organização JavaScript do projeto. Os exemplos vêm dos arquivos da pasta [`js`](../js/).

## Objetivos

Ao final, você será capaz de:

- diferenciar `const` e `let`;
- criar funções com parâmetros e retorno;
- trabalhar com arrays e objetos;
- reconhecer atualizações imutáveis;
- importar e exportar recursos entre módulos;
- entender por que cada arquivo possui uma responsabilidade.

## 1. `const` e `let`

Use `const` quando a variável não receberá uma nova referência.

```js
const DEFAULT_DIFFICULTY = 'medium';
const ui = createUI();
```

Use `let` quando a variável precisa receber outro valor durante a execução.

```js
let bestScores = loadBestScores();
let round = createRound('medium');
```

Quando um palpite é aceito, `round` passa a apontar para o novo estado retornado por `submitGuess`.

```js
round = result.state;
```

### `const` não torna o conteúdo imutável

Este código é permitido:

```js
const player = { attempts: 0 };
player.attempts = 1;
```

`const` impede apenas `player = outroObjeto`. Para evitar mudanças no objeto, o projeto usa padrões imutáveis e `Object.freeze` em constantes.

## 2. Funções agrupam uma intenção

Uma função recebe dados, executa uma tarefa e pode retornar um resultado.

```js
function getDifficulty(difficultyId) {
    return Object.hasOwn(DIFFICULTIES, difficultyId)
        ? DIFFICULTIES[difficultyId]
        : DIFFICULTIES[DEFAULT_DIFFICULTY];
}
```

| Parte | Exemplo | Papel |
| --- | --- | --- |
| Nome | `getDifficulty` | Comunica a intenção |
| Parâmetro | `difficultyId` | Dado recebido |
| Corpo | acesso a `DIFFICULTIES` | Trabalho realizado |
| Retorno | configuração encontrada | Resultado entregue |

Nomes com verbos ajudam a entender o que a função faz: `createRound`, `submitGuess`, `loadBestScores` e `renderHistory`.

## 3. Parâmetros padrão

Uma função pode definir valores usados quando um argumento não é informado.

```js
export function createRound(
    difficultyId = DEFAULT_DIFFICULTY,
    random = Math.random,
) {
    // criação da rodada
}
```

Na primeira rodada, o jogo chama `createRound()` para usar o nível médio. Nos testes, uma função aleatória controlada pode ser informada.

```js
const round = createRound('easy', () => 0);
console.log(round.secretNumber);
// Saída: 1
```

Essa técnica se chama **injeção de dependência**. A função recebe algo que normalmente buscaria no ambiente.

## 4. Retorno antecipado

Retornos antecipados encerram a função quando uma condição já define o resultado.

```js
if (!normalizedValue) {
    return createFeedback(
        'error',
        'Digite um número para iniciar a análise.',
    );
}
```

Esse formato evita vários blocos `else` aninhados. A sequência de validação fica fácil de ler de cima para baixo.

## 5. Objetos representam entidades

A rodada é um objeto com dados relacionados.

```js
{
    difficultyId: 'medium',
    min: 1,
    max: 50,
    secretNumber: 27,
    attempts: 0,
    guesses: [],
    status: 'playing',
}
```

Cada propriedade responde a uma pergunta sobre a rodada.

| Propriedade | Pergunta |
| --- | --- |
| `difficultyId` | Qual dificuldade está ativa? |
| `min` e `max` | Qual intervalo é válido? |
| `secretNumber` | Qual número deve ser encontrado? |
| `attempts` | Quantos palpites válidos foram feitos? |
| `guesses` | Quais palpites já foram registrados? |
| `status` | A rodada continua ou terminou? |

## 6. Arrays guardam coleções

O histórico usa um array de objetos.

```js
const entry = {
    value: guess,
    direction,
    proximity,
};
```

O projeto usa vários métodos de array.

### `some`

Verifica se ao menos um item atende à condição.

```js
const isRepeated = round.guesses.some(
    (entry) => entry.value === guess,
);
```

### `slice`

Cria uma cópia de uma parte do array.

```js
const visibleGuesses = guesses.slice(0, 5);
```

### `map`

Transforma cada item e devolve um novo array.

```js
const historyItems = visibleGuesses.map(createHistoryItem);
```

## 7. Arrow functions

Arrow functions são úteis para operações curtas.

```js
input.addEventListener('change', handlers.onDifficultyChange);
```

```js
elements.difficultyInputs.forEach((input) => {
    input.checked = input.value === round.difficultyId;
});
```

Funções declaradas continuam sendo usadas quando um nome claro melhora a leitura.

```js
function handleRestart() {
    startRound(round.difficultyId, { announce: true });
}
```

Não existe um único formato correto para todas as situações. O projeto escolhe conforme a intenção.

## 8. Desestruturação

Desestruturação retira propriedades de um objeto.

```js
const { guess } = validation;
```

Também aparece nos imports:

```js
import { createRound, DIFFICULTIES, submitGuess } from './game.js';
```

## 9. Template literals

Textos entre crases podem incluir valores com `${}`.

```js
const rangeText = `${round.min} a ${round.max}`;
```

```js
const message = `Digite um número de ${round.min} a ${round.max}.`;
```

Isso evita concatenações difíceis de ler.

## 10. Operador ternário

O operador ternário escolhe entre dois valores.

```js
const direction = guess < round.secretNumber
    ? 'higher'
    : 'lower';
```

Use o ternário para decisões pequenas. Para vários caminhos ou efeitos, prefira `if`.

## 11. Coalescência nula

O operador `??` usa o valor da direita apenas quando o da esquerda é `null` ou `undefined`.

```js
const savedScores = { easy: 3, medium: null };
const best = savedScores.medium ?? 'Nenhum';
// Resultado: 'Nenhum'
```

Nesse exemplo, a ausência de recorde resulta no texto exibido pela interface. Para escolher a dificuldade, `getDifficulty` usa `Object.hasOwn` e aceita apenas os níveis definidos pelo jogo.

## 12. Imutabilidade com spread

Em vez de alterar a rodada recebida, `submitGuess` retorna um novo objeto.

```js
const nextState = {
    ...round,
    attempts,
    guesses: [entry, ...round.guesses],
};
```

O spread `...round` copia as propriedades. As propriedades seguintes substituem os valores que mudaram.

O histórico também é novo. `[entry, ...round.guesses]` adiciona o item no início sem usar `push` no array anterior.

### Benefício

Você consegue comparar estado anterior e estado seguinte sem descobrir alterações escondidas.

```mermaid
flowchart LR
    A[Estado anterior] --> B[submitGuess]
    G[Palpite] --> B
    B --> C[Novo estado]
    A -. permanece igual .-> D[Disponível para comparação]
```

## 13. `Object.freeze`

As dificuldades são configurações que não devem mudar.

```js
export const DIFFICULTIES = Object.freeze({
    easy: Object.freeze({ id: 'easy', label: 'Fácil', min: 1, max: 10 }),
    // outras dificuldades
});
```

O congelamento externo protege a coleção. O congelamento de cada item protege suas propriedades.

## 14. Módulos ES

Módulos permitem dividir o programa em arquivos com interfaces claras.

### Exportar

```js
export function submitGuess(round, rawValue) {
    // regras do palpite
}
```

### Importar

```js
import { submitGuess } from './game.js';
```

O navegador carrega o arquivo principal com:

```html
<script type="module" src="js/app.js"></script>
```

`type="module"` também evita criar variáveis globais para cada declaração do arquivo.

## 15. Closure

Uma closure acontece quando uma função interna continua acessando dados da função externa.

```js
export function createSpeechController() {
    let isEnabled = false;

    function setEnabled(enabled) {
        isEnabled = Boolean(enabled);
    }

    return { setEnabled };
}
```

`setEnabled` consegue acessar `isEnabled`, mesmo sendo usada fora de `createSpeechController`. O estado interno não precisa ser uma variável global.

## Erros comuns

### Usar `let` para tudo

Comece com `const`. Troque para `let` somente quando a referência precisar mudar.

### Criar funções genéricas demais

Nomes como `processData` ou `doThing` escondem a intenção. Prefira nomes que respondem o que está sendo feito.

### Alterar objetos recebidos

Mutações podem criar efeitos difíceis de rastrear. Para o estado do jogo, retorne novos objetos.

### Exportar funções internas

Exporte apenas o que outros módulos realmente usam. Funções auxiliares permanecem privadas no arquivo.

## Experimente

### Exercício 1: teste a geração controlada

Abra o console em uma página que carregue os módulos e execute:

```js
const game = await import('./js/game.js');
const round = game.createRound('easy', () => 0.5);
console.log(round.secretNumber);
// Saída: 6
```

### Exercício 2: explore arrays

Crie um array com três palpites. Use `some` para verificar um número, `slice` para limitar resultados e `map` para obter apenas os valores.

### Exercício 3: adicione uma função privada

Crie em `game.js` uma função que formate tentativas no singular ou plural. Use-a sem exportar. Depois verifique se `app.js` continua funcionando sem conhecer essa função.

## Resumo

- `const` é o padrão e `let` sinaliza reatribuição.
- Funções pequenas representam intenções claras.
- Arrays e objetos modelam os dados do jogo.
- Spread ajuda a criar novos estados.
- Módulos expõem apenas as interfaces necessárias.
- Closures guardam estado sem variáveis globais.

## Próximo capítulo

Continue em [Lógica e estado do jogo](04-logica-e-estado-do-jogo.md).
