# Lógica e estado do jogo

Neste capítulo você acompanha uma rodada do início ao fim dentro do [`game.js`](../js/game.js).

Esse módulo não consulta HTML, CSS, `localStorage` ou voz. Ele recebe dados e devolve resultados. Por isso, suas regras são fáceis de testar.

## Objetivos

Ao final, você será capaz de:

- entender a geração inclusiva do número secreto;
- explicar o formato do estado da rodada;
- acompanhar a sequência de validação;
- calcular direção e proximidade;
- reconhecer transições entre rodada ativa e vitória;
- testar regras sem abrir a interface.

## 1. Configuração das dificuldades

As faixas estão centralizadas em uma constante.

```js
export const DIFFICULTIES = Object.freeze({
    easy: Object.freeze({ id: 'easy', label: 'Fácil', min: 1, max: 10 }),
    medium: Object.freeze({ id: 'medium', label: 'Médio', min: 1, max: 50 }),
    hard: Object.freeze({ id: 'hard', label: 'Difícil', min: 1, max: 100 }),
});
```

Centralizar esses dados evita repetir números em várias funções do módulo.

Se um identificador desconhecido for informado, `getDifficulty` retorna a dificuldade padrão.

## 2. Geração do número secreto

`Math.random()` produz um número maior ou igual a 0 e menor que 1.

Para gerar um inteiro dentro de uma faixa inclusiva:

```js
const intervalSize = difficulty.max - difficulty.min + 1;
const secret = Math.floor(randomValue * intervalSize) + difficulty.min;
```

O `+ 1` no tamanho inclui o limite máximo.

### Exemplo com faixa de 1 a 10

| Valor aleatório | Cálculo principal | Resultado |
| --- | --- | --- |
| `0` | `floor(0 * 10) + 1` | `1` |
| `0.5` | `floor(0.5 * 10) + 1` | `6` |
| próximo de `1` | `floor(0.999... * 10) + 1` | `10` |

O código limita o valor aleatório antes do cálculo. Isso protege a função caso um teste forneça um valor fora do contrato esperado.

## 3. Criação da rodada

`createRound` reúne a configuração e o número gerado.

```js
export function createRound(difficultyId = DEFAULT_DIFFICULTY, random = Math.random) {
    const difficulty = getDifficulty(difficultyId);

    return {
        difficultyId: difficulty.id,
        min: difficulty.min,
        max: difficulty.max,
        secretNumber: generateSecretNumber(difficulty, random),
        attempts: 0,
        guesses: [],
        status: 'playing',
    };
}
```

Esse objeto é o **estado da rodada**. Ele contém tudo que as regras precisam para avaliar o próximo palpite.

## 4. Estados possíveis

O jogo possui uma máquina de estados pequena.

```mermaid
stateDiagram-v2
    [*] --> playing: createRound
    playing --> playing: palpite errado válido
    playing --> playing: palpite inválido sem alterar estado
    playing --> won: palpite correto
    won --> playing: nova rodada
```

| Estado | Significado |
| --- | --- |
| `playing` | A rodada aceita palpites |
| `won` | O número foi encontrado e a rodada terminou |

`submitGuess` verifica o estado antes de qualquer outra regra. Uma rodada encerrada não aceita novos palpites.

## 5. Pipeline de validação

A validação acontece em ordem. A primeira falha encerra a função.

```mermaid
flowchart TD
    A[Valor recebido] --> B{Está vazio?}
    B -->|Sim| E1[Erro: informe um número]
    B -->|Não| C{É inteiro?}
    C -->|Não| E2[Erro: use número inteiro]
    C -->|Sim| D{Está no intervalo?}
    D -->|Não| E3[Erro: valor fora da faixa]
    D -->|Sim| F{Já foi usado?}
    F -->|Sim| E4[Erro: palpite repetido]
    F -->|Não| G[Palpite válido]
```

### Campo vazio

O valor é convertido para texto e passa por `trim()`.

```js
const normalizedValue = String(rawValue).trim();
```

Isso trata `''` e textos com apenas espaços.

### Número inteiro

```js
if (!/^[0-9]+$/.test(normalizedValue)) {
    return createFeedback('error', 'Use apenas dígitos de 0 a 9, sem pontos ou vírgulas.');
}

const guess = Number(normalizedValue);
```

A expressão regular exige uma sequência de dígitos. Converter o texto primeiro aceitaria entradas como `1e1` ou `5.0`. A conversão posterior permite reconhecer `01` e `1` como o mesmo palpite.

### Dentro da faixa

```js
if (guess < round.min || guess > round.max) {
    // feedback de erro
}
```

### Sem repetição

```js
const isRepeated = round.guesses.some(
    (entry) => entry.value === guess,
);
```

Palpites inválidos não aumentam as tentativas e não entram no histórico.

## 6. Contrato de `submitGuess`

A função sempre devolve um objeto com duas partes.

```js
{
    state: nextRound,
    feedback: {
        kind: 'hint',
        message: 'Está perto. O número secreto é maior que 25.',
        direction: 'higher',
        proximity: 'close',
    },
}
```

| Campo | Uso |
| --- | --- |
| `state` | Próximo estado da rodada |
| `feedback.kind` | Estado visual da mensagem |
| `feedback.message` | Texto apresentado e falado |
| `feedback.direction` | Indica se o segredo é maior ou menor |
| `feedback.proximity` | Classifica a distância |

Em um erro, `state` continua apontando para a rodada recebida. Nenhuma tentativa é registrada.

## 7. Direção

Se o palpite é menor que o segredo, o próximo número deve ser maior.

```js
const direction = guess < round.secretNumber
    ? 'higher'
    : 'lower';
```

Os identificadores internos permanecem em inglês. A interface converte o resultado para textos em português.

## 8. Proximidade

A proximidade usa porcentagens da faixa ativa.

```js
const veryCloseLimit = Math.max(1, Math.ceil(rangeSize * 0.05));
const closeLimit = Math.max(3, Math.ceil(rangeSize * 0.15));
```

| Dificuldade | Muito perto | Perto | Longe |
| --- | --- | --- | --- |
| Fácil, até 10 | distância até 1 | distância até 3 | acima de 3 |
| Médio, até 50 | distância até 3 | distância até 8 | acima de 8 |
| Difícil, até 100 | distância até 5 | distância até 15 | acima de 15 |

`Math.max` garante limites úteis nas faixas menores. `Math.ceil` arredonda para cima.

## 9. Palpite correto

Quando `guess === round.secretNumber`, a função:

1. aumenta as tentativas;
2. cria a entrada de histórico com proximidade `exact`;
3. adiciona a entrada no começo do histórico;
4. muda o estado para `won`;
5. devolve a mensagem de conclusão.

```js
state: {
    ...round,
    attempts,
    guesses: [entry, ...round.guesses],
    status: 'won',
}
```

O singular ou plural é escolhido pela quantidade:

```js
attempts === 1 ? 'tentativa' : 'tentativas'
```

## 10. Palpite errado válido

Um erro válido também cria um novo estado, mas mantém `status: 'playing'`.

```js
state: {
    ...round,
    attempts,
    guesses: [entry, ...round.guesses],
}
```

Como `status` não é substituído, o valor da rodada anterior é copiado pelo spread.

## 11. Fluxo completo

```mermaid
sequenceDiagram
    participant App as app.js
    participant Game as game.js
    participant UI as ui.js

    App->>Game: submitGuess(round, valor)
    Game->>Game: valida valor
    Game->>Game: calcula direção e proximidade
    Game-->>App: novo estado e feedback
    App->>UI: render(novo estado, feedback)
    UI-->>App: interface atualizada
```

O módulo de regras não sabe como o resultado será exibido. Ele apenas produz dados.

## 12. Teste determinístico

Injetar a função aleatória torna o segredo previsível.

```js
const round = createRound('easy', () => 0);
const result = submitGuess(round, '1');

console.log(result.state.status);
// Saída: won

console.log(result.state.attempts);
// Saída: 1
```

Esse teste não depende de DOM ou navegador.

## Erros comuns

### Aumentar tentativas antes da validação

Isso faria valores vazios e repetidos contarem. O incremento deve ocorrer apenas após `validation.valid`.

### Gerar o número com limite incorreto

Esquecer o `+ 1` no tamanho do intervalo impede que o maior número seja sorteado.

### Misturar mensagem com manipulação do DOM

`game.js` pode criar textos de feedback, mas não deve consultar elementos da página.

### Expor o segredo no HTML

O número secreto permanece no estado interno. Ele não é colocado em atributo, texto ou log do navegador.

## Experimente

### Exercício 1: teste os limites

Use `() => 0` e `() => 0.999999` como funções aleatórias. Confirme o primeiro e o último número de cada dificuldade.

### Exercício 2: acompanhe a imutabilidade

Guarde uma rodada, envie um palpite e compare os dois objetos.

```js
const first = createRound('easy', () => 0);
const result = submitGuess(first, '5');

console.log(first.attempts);
// Saída: 0

console.log(result.state.attempts);
// Saída: 1
```

### Exercício 3: desenhe uma nova regra

Imagine que um palpite repetido deve exibir quantas posições atrás ele apareceu. Descreva os dados necessários antes de alterar o código.

## Resumo

- A rodada reúne todos os dados das regras.
- A geração inclui os dois limites da faixa.
- A validação usa retornos antecipados.
- Palpites inválidos não alteram o estado.
- Direção e proximidade são cálculos independentes da interface.
- Um palpite válido sempre produz um novo estado.

## Próximo capítulo

Continue em [DOM, eventos, persistência e voz](05-dom-eventos-persistencia-e-voz.md).
