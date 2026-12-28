# Código limpo e testes

Código limpo não significa código cheio de abstrações. Significa código que comunica sua intenção, separa responsabilidades e pode ser alterado com segurança. Neste capítulo, vamos revisar as decisões do projeto e montar uma estratégia de testes adequada ao seu tamanho.

## Objetivos

Ao final deste capítulo, você será capaz de:

- avaliar responsabilidades entre arquivos e funções;
- escolher nomes coerentes;
- reconhecer efeitos colaterais e isolá-los;
- decidir quando um comentário realmente ajuda;
- testar regras de forma determinística;
- executar uma revisão manual de acessibilidade e responsividade;
- planejar evoluções sem desorganizar o código.

## 1. Código limpo é uma ferramenta de comunicação

O código é lido muitas vezes e escrito poucas vezes. Por isso, uma solução fácil de entender costuma ser mais valiosa do que uma solução curta, mas enigmática.

Neste projeto, a legibilidade aparece em decisões como:

- nomes que descrevem intenção;
- funções com tarefas específicas;
- regras separadas do navegador;
- retornos previsíveis;
- poucos comentários, usados apenas para explicar decisões;
- interface em português e identificadores em inglês.

## 2. Uma responsabilidade principal por módulo

Cada módulo responde a uma pergunta diferente:

| Módulo | Pergunta principal |
| --- | --- |
| `game.js` | Quais são as regras e qual é o próximo estado? |
| `storage.js` | Como carregar e salvar dados sem interromper o jogo? |
| `speech.js` | Como controlar a leitura em voz? |
| `ui.js` | Como apresentar o estado e receber ações na página? |
| `app.js` | Como coordenar todos esses módulos? |

```mermaid
flowchart TD
    App["app.js, coordenação"] --> Game["game.js, regras puras"]
    App --> Storage["storage.js, persistência"]
    App --> Speech["speech.js, voz"]
    App --> UI["ui.js, DOM e eventos"]
```

As setas saem de `app.js` porque ele conhece os serviços necessários. `game.js` não precisa conhecer HTML, armazenamento ou voz.

### Sinal de responsabilidade misturada

Se uma função de `game.js` começasse a usar `document.querySelector()`, ela passaria a depender da página. Isso tornaria a regra mais difícil de reutilizar e testar.

## 3. Nomes revelam intenção

Compare:

```js
function calc(a, b) {
    return Math.abs(a - b);
}
```

com:

```js
function getGuessDistance(guess, secretNumber) {
    return Math.abs(guess - secretNumber);
}
```

A segunda versão informa o significado dos valores, não apenas a operação.

O projeto usa uma convenção simples:

- identificadores técnicos em inglês, como `submitGuess` e `bestScore`;
- textos vistos pelo jogador em português, como `Palpite repetido`;
- constantes em letras maiúsculas, como `DIFFICULTIES`;
- funções iniciadas por verbos, como `createRound`, `renderHistory` e `saveBestScore`.

O mais importante é manter o padrão consistente.

## 4. Funções pequenas e retornos antecipados

Uma função fica mais fácil de acompanhar quando resolve uma tarefa e elimina casos inválidos cedo.

```js
function speak(message) {
    if (!isSupported || !isEnabled || !message) {
        return;
    }

    window.speechSynthesis.cancel();
    // Criação e envio da mensagem.
}
```

O retorno antecipado evita envolver o fluxo principal em vários níveis de `if`.

### Tamanho não é o único critério

Uma função curta pode misturar responsabilidades. Uma função um pouco maior pode continuar coesa se todas as linhas colaborarem para o mesmo objetivo. Pergunte: existe mais de um motivo independente para esta função mudar?

## 5. Interface pública pequena

Nem toda função precisa ser exportada. Funções auxiliares podem permanecer privadas dentro do módulo.

Em `game.js`, o contrato público solicitado pelo projeto é pequeno:

```js
export const DIFFICULTIES = Object.freeze({ /* configurações */ });
export function createRound() {}
export function submitGuess() {}
```

Validação, cálculo de proximidade e criação de mensagens são detalhes internos. Uma interface pública pequena reduz o acoplamento entre arquivos.

## 6. Dados imutáveis facilitam o raciocínio

`submitGuess()` não altera silenciosamente o objeto recebido. Ele devolve um novo estado:

```js
const nextRound = {
    ...round,
    attempts: round.attempts + 1,
    guesses: [...round.guesses, guess]
};
```

Isso permite comparar entrada e saída e reduz surpresas. O fluxo fica parecido com uma transformação:

```text
estado atual + ação = novo estado + feedback
```

## 7. Efeitos colaterais ficam nas bordas

Um efeito colateral é uma interação que ultrapassa o retorno da função, como:

- alterar o DOM;
- gravar no `localStorage`;
- iniciar uma fala;
- mudar o foco;
- gerar um número aleatório.

O projeto mantém as regras centrais puras e coloca efeitos em módulos específicos.

```mermaid
flowchart LR
    Browser["APIs do navegador"] --> Edge["storage.js, speech.js e ui.js"]
    Edge --> App["app.js"]
    App --> Pure["game.js"]
```

A geração aleatória merece atenção. `createRound()` aceita uma função geradora como parâmetro opcional. Em produção, usa `Math.random`. Em testes, pode receber um valor controlado.

## 8. Quando escrever comentários

Um comentário é útil quando explica o motivo de uma decisão que não está evidente.

Comentário útil:

```js
// O jogo continua sem persistência quando o navegador bloqueia o armazenamento.
```

Comentário desnecessário:

```js
// Soma um à quantidade de tentativas.
attempts: round.attempts + 1
```

Se o comentário apenas traduz a linha seguinte, prefira melhorar o nome ou a estrutura. A documentação didática extensa fica nesta pasta, sem poluir o código de produção.

## 9. Testes determinísticos das regras

Na raiz do repositório, use o Node.js 24 para executar a suíte com o comando abaixo. Não é preciso instalar pacotes.

```sh
node --test
```

Os arquivos de [regras](../tests/game.test.js), [persistência](../tests/storage.test.js) e [voz](../tests/speech.test.js) usam o executor de testes do Node.js. Os dois últimos simulam APIs do navegador. Para conferir o áudio do dispositivo e a interação por teclado, siga também a seção 13.

Um teste determinístico produz o mesmo resultado sempre que é executado. Como o número secreto normalmente é aleatório, o projeto permite injetar uma função previsível:

```js
const round = createRound('easy', () => 0);
```

Na dificuldade fácil, esse gerador cria o número `1`. Assim, a vitória pode ser testada sem adivinhação:

```js
const result = submitGuess(round, '1');

console.assert(result.state.status === 'won');
console.assert(result.state.attempts === 1);
```

Essa técnica é chamada de injeção de dependência: a função recebe algo que normalmente buscaria por conta própria.

## 10. Matriz de testes da lógica

Os testes abaixo verificam as principais regras:

| Cenário | Entrada | Resultado esperado |
| --- | --- | --- |
| campo vazio | `''` | erro, nenhuma tentativa |
| decimal ou notação científica | `'2.5'`, `'2,5'`, `'1e1'` | erro, nenhuma tentativa |
| abaixo do limite | `'0'` | erro, nenhuma tentativa |
| acima do limite | `'51'` no médio | erro, nenhuma tentativa |
| palpite repetido | mesmo inteiro duas vezes | erro na segunda vez |
| palpite menor | valor abaixo do segredo | direção `higher` |
| palpite maior | valor acima do segredo | direção `lower` |
| muito perto | distância dentro do primeiro limite | proximidade `very-close` |
| perto | distância dentro do segundo limite | proximidade `close` |
| longe | distância maior | proximidade `far` |
| acerto | valor igual ao segredo | estado `won` |
| palpite após vitória | qualquer valor | erro, estado preservado |

O número de tentativas só aumenta para palpites válidos e ainda não utilizados.

## 11. Testando persistência

`storage.js` precisa ser verificado em situações normais e adversas:

1. nenhum recorde salvo retorna `null`;
2. um resultado melhor substitui o anterior;
3. um resultado pior mantém o recorde;
4. dificuldades diferentes guardam valores independentes;
5. JSON corrompido não interrompe o jogo;
6. `getItem()` ou `setItem()` lançando erro não interrompem o jogo;
7. a preferência de voz aceita apenas o formato esperado.

Para um teste isolado, um objeto simples pode simular o armazenamento:

```js
const memory = new Map();

const localStorageMock = {
    getItem: (key) => memory.get(key) ?? null,
    setItem: (key, value) => memory.set(key, value)
};
```

## 12. Testando a voz

O controlador precisa respeitar os seguintes contratos:

- sem as APIs necessárias, `isSupported` é falso;
- desativado, `speak()` não inicia fala;
- ativado, `speak()` cancela a fala anterior e envia a nova;
- ao desativar, uma fala em andamento é cancelada;
- uma mensagem vazia é ignorada;
- a interface oculta o controle quando não há suporte;
- uma falha na leitura atual desativa a voz e exibe um aviso.

Não é necessário avaliar a qualidade de cada voz instalada. Esse detalhe pertence ao sistema e ao navegador.

## 13. Testes manuais da interface

Algumas características dependem do navegador e da percepção visual. Por isso, uma revisão manual continua importante.

### Teclado e acessibilidade

- Percorra a página usando apenas Tab e Shift + Tab.
- Confirme que todos os controles exibem foco visível.
- Envie um palpite com Enter.
- Gere um erro e confirme `aria-invalid` no campo.
- Vença a rodada e verifique o foco no botão de nova rodada.
- Use um leitor de tela para conferir a região `aria-live`.
- Confirme que nenhuma informação depende somente de cor.

### Responsividade

Revise pelo menos estas dimensões:

| Largura e altura | Referência |
| --- | --- |
| 320 por 568 | celular compacto |
| 390 por 844 | celular |
| 768 por 1024 | tablet |
| 1280 por 720 | notebook |
| 1440 por 900 | desktop |

Em cada tamanho, procure rolagem horizontal, cortes, sobreposições, controles menores que 44 pixels e textos difíceis de ler.

### Movimento reduzido

Ative a preferência de redução de movimento no sistema operacional. As animações decorativas devem parar ou ficar praticamente instantâneas.

## 14. Fluxo de verificação antes de concluir uma mudança

```mermaid
flowchart TD
    A["Entender o comportamento esperado"] --> B["Alterar o módulo responsável"]
    B --> C["Executar verificações de sintaxe"]
    C --> D["Testar regras afetadas"]
    D --> E["Testar a interface no navegador"]
    E --> F["Revisar teclado e responsividade"]
    F --> G["Atualizar documentação, se necessário"]
```

Esse fluxo reduz a chance de uma correção local criar um problema em outra parte.

## 15. Erros comuns

### Criar uma abstração antes de existir repetição

Nem toda linha parecida precisa virar uma camada genérica. Extraia quando isso melhorar a compreensão ou evitar divergências reais.

### Usar nomes genéricos

`data`, `value` e `result` podem ser adequados em um contexto curto. Fora dele, nomes como `bestScore`, `guessValue` e `submissionResult` explicam melhor a intenção.

### Testar apenas o caminho feliz

Entradas vazias, repetidas, fora da faixa e APIs indisponíveis revelam muitos problemas reais.

### Misturar refatoração e mudança de regra sem verificar etapas

Quando possível, preserve o comportamento durante a reorganização e depois altere a regra. Isso facilita identificar a origem de um erro.

### Confiar somente na aparência

Uma interface pode parecer correta e ainda falhar com teclado, leitor de tela, armazenamento bloqueado ou tela estreita.

## Experimente

1. Crie uma função geradora que sempre retorne `0.99` e confirme o maior número secreto de cada dificuldade.
2. Escreva uma sequência de `console.assert()` para todos os casos da matriz de lógica.
3. Simule um `localStorage` cujo `setItem()` lança um erro e confirme que a rodada continua.
4. Adicione uma nova dificuldade `expert` com faixa de 1 a 500. Liste os módulos que precisam mudar e explique o motivo.
5. Proponha um botão para limpar recordes. Antes de programar, defina em qual módulo ficará cada parte.
6. Revise uma função do projeto e tente melhorar um nome sem alterar seu comportamento.

## Roteiro para evoluções futuras

Antes de adicionar um recurso, responda:

1. Isso é regra, persistência, voz, interface ou coordenação?
2. O estado precisa de um novo campo?
3. A mudança altera o contrato de alguma função pública?
4. Qual cenário de teste demonstra o comportamento?
5. A experiência funciona com teclado e em tela pequena?
6. O recurso depende de uma API opcional do navegador?
7. A documentação precisa de um novo exemplo?

Essas perguntas ajudam a preservar a organização conforme o projeto cresce.

## Resumo

- Responsabilidades claras reduzem o acoplamento.
- Nomes consistentes comunicam intenção.
- Funções puras e dados imutáveis simplificam testes.
- Efeitos colaterais ficam isolados nas bordas do sistema.
- Comentários devem explicar decisões, não repetir o código.
- Testes determinísticos cobrem regras, enquanto revisões manuais cobrem navegador, acessibilidade e visual.
- Uma evolução segura começa pela identificação do módulo responsável e termina com documentação atualizada.

## Continue estudando

Volte ao mapa de estudos, escolha um exercício e implemente uma evolução pequena. Tente explicar cada decisão com suas próprias palavras.

[Voltar ao índice da trilha](README.md)
