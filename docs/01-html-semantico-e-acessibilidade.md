# HTML semântico e acessibilidade

Neste capítulo você entende como o [`index.html`](../index.html) organiza o conteúdo do jogo e oferece uma experiência utilizável por teclado e tecnologias assistivas.

## Objetivos

Ao final, você será capaz de:

- escolher elementos HTML de acordo com seu significado;
- associar textos e campos de formulário;
- entender o envio de um formulário;
- reconhecer regiões que mudam durante o jogo;
- explicar como foco e teclado ajudam na acessibilidade.

## 1. Estrutura antes da aparência

HTML descreve o significado do conteúdo. CSS cuida da aparência e JavaScript cuida do comportamento.

Uma estrutura simplificada da página é:

```html
<main class="app-shell">
    <section class="lab" aria-labelledby="game-title">
        <div class="game-panel">
            <h1 id="game-title">Decifre o número escondido</h1>
            <form id="game-form">...</form>
        </div>

        <aside class="visual-panel">...</aside>
    </section>
</main>
```

| Elemento | Papel |
| --- | --- |
| `<main>` | Identifica o conteúdo principal da página |
| `<section>` | Agrupa uma parte do conteúdo com tema próprio |
| `<aside>` | Contém informação complementar ao jogo |
| `<h1>` | Apresenta o assunto principal da página |
| `<form>` | Agrupa controles que enviam dados juntos |

O atributo `aria-labelledby="game-title"` usa o texto do `h1` como nome acessível da seção.

## 2. Formulário e agrupamento lógico

As dificuldades pertencem ao mesmo grupo de escolha. Por isso, o projeto usa `fieldset` e `legend`.

```html
<fieldset class="difficulty">
    <legend>Selecione a dificuldade</legend>

    <label class="difficulty__option">
        <input type="radio" name="difficulty" value="easy">
        <span>Fácil</span>
    </label>
</fieldset>
```

Os três radios compartilham `name="difficulty"`. O navegador permite apenas uma opção marcada nesse grupo.

### Por que o input está dentro do label?

Ao clicar no texto ou no card inteiro, o radio é ativado. Isso aumenta a área clicável e ajuda quem usa telas sensíveis ao toque.

## 3. Label e campo de palpite

O campo de palpite possui um label associado por `for` e `id`.

```html
<label class="guess-field__label" for="guess-input">
    Qual é o seu palpite?
</label>

<input
    id="guess-input"
    name="guess"
    type="text"
    pattern="[0-9]+"
    inputmode="numeric"
    aria-describedby="guess-help validation-message"
    required
>
```

Essa associação oferece duas vantagens:

1. clicar no label leva o foco ao campo;
2. leitores de tela anunciam o propósito do input.

O atributo `inputmode="numeric"` sugere o teclado numérico no celular. O campo de texto preserva a vírgula em `2,5`, que alguns navegadores descartam em campos do tipo `number`. Assim, o jogo pode rejeitar o decimal antes de convertê-lo em `25`.

O atributo `pattern` descreve o formato esperado. Com `novalidate` no formulário, o jogo controla as mensagens em português. O JavaScript confere o formato e os limites do nível. A descrição associada pelo atributo `aria-describedby` informa o intervalo atual e eventuais erros.

## 4. Envio com botão e Enter

O botão principal usa `type="submit"`.

```html
<button id="submit-guess" type="submit">
    Analisar palpite
</button>
```

O evento é tratado no formulário, não apenas no clique do botão. Assim, botão e teclado seguem o mesmo fluxo.

```mermaid
flowchart LR
    A[Usuário informa um número] --> B{Como enviou?}
    B -->|Botão| C[Evento submit]
    B -->|Enter| C
    C --> D[JavaScript valida o palpite]
```

Esse padrão evita duplicar a lógica de envio.

## 5. Mensagens que mudam

O jogo atualiza mensagens após cada tentativa. O atributo `aria-live` pede que tecnologias assistivas anunciem essas mudanças.

```html
<p
    id="feedback-message"
    role="status"
    aria-live="polite"
    aria-atomic="true"
>
    Tudo pronto. Faça seu primeiro palpite.
</p>
```

| Atributo | Função |
| --- | --- |
| `role="status"` | Identifica uma mensagem de estado |
| `aria-live="polite"` | Aguarda uma pausa antes de anunciar |
| `aria-atomic="true"` | Anuncia a mensagem inteira quando ela muda |

O texto de validação também possui `aria-live="polite"`. Dessa forma, erros não ficam disponíveis apenas visualmente.

## 6. Estado inválido

Quando o palpite falha na validação, o JavaScript adiciona `aria-invalid="true"` ao campo.

```js
elements.input.setAttribute('aria-invalid', 'true');
elements.validationMessage.textContent = message;
elements.input.focus();
```

O atributo comunica o erro. O foco retorna ao campo para que o usuário possa corrigir o valor.

## 7. Ordem de foco

Elementos interativos nativos já participam da navegação com Tab. O fluxo esperado é:

1. dificuldades;
2. campo de palpite;
3. botão **Analisar palpite**;
4. botão **Reiniciar rodada**;
5. controle **Leitura em voz**.

Ao usar as setas para mudar a dificuldade, o foco permanece no grupo. Pressione Tab para ir ao campo de palpite. Após uma vitória, o jogo move o foco para **Jogar novamente**. Isso evita deixar o foco em um campo que acabou de ser desativado.

## 8. Link para pular conteúdo

O primeiro elemento do `body` é um link que aparece quando recebe foco.

```html
<a class="skip-link" href="#game">Ir para o jogo</a>
```

Esse recurso permite pular diretamente para a área principal. Ele é útil em páginas que possuem conteúdo antes da aplicação.

## Erros comuns

### Usar texto visual sem label

Um texto próximo ao campo não cria uma associação automática. Use `label` com `for` e `id`.

### Transformar tudo em `div`

Uma `div` não informa se o conteúdo é formulário, botão, lista ou título. Prefira elementos nativos quando eles representam a intenção correta.

### Atualizar apenas a cor

Cor não deve ser a única forma de comunicar sucesso ou erro. O projeto também usa texto, atributos e mudança de foco.

### Remover o outline

Sem indicador de foco, uma pessoa que usa teclado não sabe qual controle está ativo. O CSS deste projeto substitui o estilo padrão por um foco visível.

## Experimente

### Exercício 1: inspecione a árvore

Abra as ferramentas do navegador e localize o painel de acessibilidade. Confirme o nome acessível do campo e dos radios.

### Exercício 2: use apenas o teclado

1. Atualize a página.
2. Não use o mouse.
3. Escolha uma dificuldade com Tab e setas.
4. Digite um número.
5. Envie com Enter.
6. Continue até vencer.

Anote qualquer ponto em que o foco pareça confuso.

### Exercício 3: provoque um erro

Envie o campo vazio. Observe `aria-invalid` no inspetor e confirme que o número de tentativas não mudou.

## Resumo

- HTML semântico descreve a função de cada parte.
- Labels conectam instruções e controles.
- O formulário unifica clique e Enter.
- `aria-live` anuncia mensagens dinâmicas.
- O gerenciamento de foco orienta a próxima ação.

## Próximo capítulo

Continue em [CSS, layout e responsividade](02-css-layout-e-responsividade.md).
