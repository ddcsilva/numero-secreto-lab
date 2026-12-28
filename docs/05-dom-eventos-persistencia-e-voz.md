# DOM, eventos, persistência e voz

Neste capítulo, vamos ligar as regras do jogo à página. A ideia é entender como o navegador recebe ações, atualiza a interface, guarda preferências e usa recursos opcionais, sem misturar essas tarefas com a lógica principal.

## Objetivos

Ao final deste capítulo, você será capaz de:

- localizar e atualizar elementos do DOM com segurança;
- compreender eventos de formulário, teclado e controles;
- renderizar conteúdo sem usar `innerHTML`;
- armazenar dados simples no `localStorage`;
- tratar falhas de APIs do navegador;
- usar `speechSynthesis` como melhoria opcional;
- reconhecer o papel de `ui.js`, `storage.js`, `speech.js` e `app.js`.

## 1. O que é o DOM

Quando o navegador lê o HTML, ele cria uma representação em memória chamada DOM, ou Document Object Model. Cada elemento da página passa a ser um objeto que o JavaScript pode consultar e atualizar.

Por exemplo, este HTML:

```html
<strong id="attempts-count">0</strong>
```

pode ser localizado assim:

```js
const attemptsCount = document.querySelector('#attempts-count');
```

Depois, o texto pode ser atualizado:

```js
attemptsCount.textContent = '3';
```

O projeto concentra essas consultas em `js/ui.js`. Isso evita espalhar seletores CSS por todos os módulos.

## 2. Consultando elementos com segurança

O método `document.querySelector()` retorna o primeiro elemento que corresponde ao seletor. Se nada for encontrado, ele retorna `null`.

No projeto, a função `getRequiredElement()` verifica esse caso:

```js
function getRequiredElement(selector) {
    const element = document.querySelector(selector);

    if (!element) {
        throw new Error(`Elemento obrigatório não encontrado: ${selector}`);
    }

    return element;
}
```

Essa decisão ajuda a detectar erros de integração entre HTML e JavaScript logo no carregamento. Sem a verificação, o erro surgiria depois, em outra linha, com uma mensagem menos útil.

## 3. Renderizar é transformar estado em interface

Renderizar significa apresentar na página os dados que existem no estado do jogo.

```mermaid
flowchart LR
    A["Estado atual"] --> B["Funções de renderização"]
    B --> C["Textos e atributos no DOM"]
    C --> D["Interface visível"]
```

Um exemplo simplificado:

```js
function renderStats(round, bestScore) {
    elements.attemptsCount.textContent = String(round.attempts);
    elements.bestScore.textContent = bestScore === null
        ? 'Nenhum'
        : String(bestScore);
    elements.activeRange.textContent = `${round.min} a ${round.max}`;
}
```

Observe que a função recebe dados e atualiza apenas a parte correspondente da tela.

### Por que usar `textContent`

O projeto usa `textContent` para inserir textos. Esse recurso trata o valor como texto comum, sem interpretá-lo como HTML.

```js
messageElement.textContent = feedback.message;
```

Isso deixa a intenção clara e evita riscos desnecessários associados à criação de HTML a partir de strings.

## 4. Criando o histórico sem `innerHTML`

Cada palpite do histórico é criado com elementos reais do DOM:

```js
const item = document.createElement('li');
const value = document.createElement('strong');

value.textContent = String(guess.value);
item.append(value);
```

Depois, os itens prontos substituem o conteúdo anterior:

```js
historyList.replaceChildren(...items);
```

Esse processo oferece três vantagens:

- deixa explícita a estrutura criada;
- mantém os valores como texto;
- facilita a inclusão de classes e atributos em cada elemento.

## 5. `createUI()` e o uso de closure

O módulo `ui.js` exporta uma função chamada `createUI()`. Ela localiza os elementos uma vez e retorna apenas as operações que outros módulos podem usar.

```js
export function createUI() {
    const elements = {
        form: getRequiredElement('#guess-form'),
        input: getRequiredElement('#guess-input')
    };

    function focusGuessInput() {
        elements.input.focus();
    }

    return {
        focusGuessInput
    };
}
```

A função interna continua acessando `elements` mesmo depois de `createUI()` terminar. Esse comportamento é chamado de closure.

O objeto `elements` permanece privado. Já `focusGuessInput()` faz parte da interface pública do módulo.

## 6. Eventos: como a página recebe ações

Eventos avisam que algo aconteceu. O projeto trabalha principalmente com:

| Evento | Origem | Uso no projeto |
| --- | --- | --- |
| `submit` | formulário | envia o palpite pelo botão ou pela tecla Enter |
| `change` | opções de dificuldade | inicia uma rodada com a nova faixa |
| `change` | seletor de voz | ativa ou desativa a leitura |
| `input` | campo de palpite | limpa a mensagem de erro durante a correção |

O envio pertence ao formulário, não apenas ao botão:

```js
elements.form.addEventListener('submit', handlers.onSubmit);
```

O manipulador coordenado por `app.js` impede o recarregamento da página antes de processar a jogada:

```js
function handleSubmit(event) {
    event.preventDefault();
    const result = submitGuess(round, ui.getGuess());
    // Coordenação do resultado.
}
```

O próprio navegador envia o formulário quando o jogador pressiona Enter no campo. Com isso, o clique e o teclado acionam o mesmo manipulador de `submit`.

## 7. Eventos sem misturar responsabilidades

`ui.js` sabe onde estão os elementos e quais eventos eles produzem. Porém, ele não decide as regras do jogo.

`app.js` entrega funções para responder às ações:

```js
ui.bindHandlers({
    onSubmit: handleSubmit,
    onRestart: handleRestart,
    onDifficultyChange: handleDifficultyChange,
    onSpeechChange: handleSpeechChange,
});
```

Esse formato cria uma fronteira clara:

```mermaid
sequenceDiagram
    actor Jogador
    participant UI as ui.js
    participant App as app.js
    participant Game as game.js

    Jogador->>UI: envia o formulário
    UI->>App: onSubmit(evento)
    App->>Game: submitGuess(estado, valor do campo)
    Game-->>App: novo estado e feedback
    App->>UI: renderiza o resultado
```

## 8. Foco e estado de erro

O foco indica qual controle receberá a próxima ação do teclado. Ele também ajuda tecnologias assistivas a acompanhar o fluxo.

Quando um palpite é inválido, a interface:

- mantém o jogador no campo;
- define `aria-invalid="true"`;
- apresenta a mensagem na região `aria-live`.

Quando o jogador volta a digitar, `aria-invalid` é removido. Após a vitória, o foco vai para o botão de nova rodada.

O foco não deve ser usado apenas como efeito visual. Ele precisa acompanhar a próxima ação lógica esperada.

## 9. `app.js` como coordenador

`app.js` mantém o estado atual e conecta os módulos. Ele não contém detalhes de HTML, regras de proximidade ou chamadas diretas ao `localStorage`.

```mermaid
flowchart TD
    A["Evento da interface"] --> B["app.js coordena"]
    B --> C["game.js calcula"]
    B --> D["storage.js carrega ou salva"]
    B --> E["speech.js fala, se ativado"]
    C --> B
    D --> B
    B --> F["ui.js renderiza"]
```

Essa divisão reduz o número de motivos para alterar cada arquivo.

## 10. Persistência com `localStorage`

O `localStorage` guarda pares de chave e valor no navegador. Os dados permanecem após recarregar ou fechar a página, desde que o navegador permita o armazenamento.

O projeto usa chaves versionadas:

```js
const BEST_SCORES_KEY = 'numero-secreto:best-scores:v1';
const SPEECH_ENABLED_KEY = 'numero-secreto:speech-enabled:v1';
```

A versão no final permite mudar o formato no futuro sem interpretar dados antigos de maneira incorreta.

### Valores complexos precisam virar texto

O `localStorage` armazena strings. Para salvar um objeto, usamos JSON:

```js
localStorage.setItem(BEST_SCORES_KEY, JSON.stringify(scores));
```

Para reconstruir o objeto:

```js
const scores = JSON.parse(localStorage.getItem(BEST_SCORES_KEY));
```

### Por que existe `try...catch`

O armazenamento pode falhar por bloqueios de privacidade, políticas do navegador, limite de espaço ou conteúdo corrompido.

```js
try {
    window.localStorage.setItem(key, value);
} catch {
    // O jogo continua funcionando sem persistência.
}
```

O jogo lê e grava em operações separadas. Se o navegador permitir apenas leitura, o recorde anterior continua visível e os novos resultados valem durante a sessão. Antes de gravar, o módulo consulta os recordes novamente para levar em conta melhorias salvas por outra aba.

## 11. Voz como melhoria progressiva

A voz usa a API nativa `speechSynthesis`. Como nem todo navegador oferece esse recurso, ela é tratada como melhoria opcional.

O módulo verifica o suporte:

```js
const synthesis = window.speechSynthesis;
const isSupported = typeof synthesis?.speak === 'function'
    && typeof synthesis.cancel === 'function'
    && typeof window.SpeechSynthesisUtterance === 'function';
```

Se não houver suporte, `ui.js` oculta o seletor. O restante do jogo continua disponível.

### Controlador de voz

`createSpeechController()` mantém internamente a preferência atual e expõe três recursos:

| Recurso | Responsabilidade |
| --- | --- |
| `isSupported` | informa se as APIs necessárias existem |
| `setEnabled()` | atualiza o estado da voz e cancela uma fala ao desativar |
| `speak()` | lê uma mensagem apenas quando há suporte e permissão |

Antes de iniciar uma fala, o controlador cancela a anterior, se houver. Ele mantém uma referência à mensagem atual em `current`. Se o navegador enviar um erro atrasado de uma fala cancelada, a referência identifica que o aviso pertence à fala antiga.

Se a mensagem atual falhar, `app.js` desliga a leitura e avisa o jogador. As pistas continuam disponíveis em texto e o jogador pode ativar a voz novamente.

### Por que a voz começa desligada

Áudio inesperado pode incomodar, confundir ou disputar atenção com leitores de tela. A ativação acontece por escolha do jogador e a preferência é armazenada para as próximas visitas.

## 12. Erros comuns

### Colocar regras do jogo no evento do botão

Isso prende a lógica ao DOM e dificulta testes. O evento deve encaminhar o valor para `submitGuess()`.

### Atualizar a página com `innerHTML`

Além de desnecessário neste projeto, isso mistura estrutura e conteúdo em strings. Prefira `textContent`, `createElement()` e `replaceChildren()`.

### Acessar o `localStorage` sem proteção

Uma falha de armazenamento não deveria interromper a rodada. Isole o acesso e trate exceções.

### Considerar voz um requisito obrigatório

APIs do navegador variam. Detecte o recurso e mantenha a função principal disponível sem ele.

### Criar vários ouvintes para a mesma ação

Eventos duplicados podem executar a jogada mais de uma vez. Registre os ouvintes uma vez durante a inicialização.

## Experimente

1. Abra as ferramentas do navegador e altere o conteúdo de `numero-secreto:speech-enabled:v1`. Recarregue a página e observe a leitura da preferência.
2. Adicione temporariamente um `console.log()` no manipulador de envio. Confirme que clique e Enter passam pelo mesmo ponto. Depois, remova o log.
3. Desative o `localStorage` no navegador ou faça `setItem()` lançar um erro em um teste isolado. Confirme que o jogo continua funcionando.
4. Mude a mensagem de uma jogada e verifique que a região visual e a voz recebem o mesmo texto.
5. Inspecione o histórico no DOM e identifique os elementos criados por `document.createElement()`.

## Resumo

- O DOM representa a página e permite atualizações pelo JavaScript.
- `ui.js` concentra elementos, eventos, renderização e foco.
- `app.js` coordena as ações sem assumir responsabilidades dos outros módulos.
- `localStorage` exige conversão para strings e tratamento de falhas.
- `speechSynthesis` é opcional, começa desligado e não bloqueia o jogo.
- Eventos de formulário garantem que botão e Enter compartilhem o mesmo fluxo.

## Próximo capítulo

No último capítulo, vamos reunir os critérios de organização, legibilidade e verificação do projeto.

[Continuar para 06. Código limpo e testes](06-codigo-limpo-e-testes.md)
