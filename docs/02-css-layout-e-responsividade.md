# CSS, layout e responsividade

Neste capítulo você estuda como o [`styles.css`](../css/styles.css) organiza a aparência do projeto sem misturar regras aleatórias.

## Objetivos

Ao final, você será capaz de:

- explicar o papel das cascade layers;
- reutilizar valores com propriedades personalizadas;
- escolher entre Grid e Flexbox;
- entender os breakpoints do projeto;
- criar estados de foco, erro e sucesso;
- respeitar a preferência de movimento reduzido.

## 1. A cascata

CSS significa *Cascading Style Sheets*. A cascata decide qual regra vence quando mais de uma regra afeta o mesmo elemento.

O projeto torna essa ordem explícita:

```css
@layer reset, tokens, base, layout, components, states, responsive;
```

As camadas aparecem da mais geral para a mais específica.

| Camada | Responsabilidade |
| --- | --- |
| `reset` | Remove diferenças iniciais entre navegadores |
| `tokens` | Guarda cores, fontes, raios e transições |
| `base` | Define estilos globais de texto e página |
| `layout` | Organiza grandes regiões |
| `components` | Estiliza botões, campos, histórico e controles |
| `states` | Aplica variações como sucesso e dica |
| `responsive` | Adapta a interface a telas menores |

Essa organização ajuda a responder onde uma nova regra deve ser criada.

## 2. Reset consciente

O reset não precisa apagar todos os estilos do navegador. Ele corrige diferenças que atrapalham o layout.

```css
*,
*::before,
*::after {
    box-sizing: border-box;
}

* {
    margin: 0;
}
```

Com `box-sizing: border-box`, a largura declarada inclui conteúdo, padding e borda. Isso deixa os cálculos mais previsíveis.

## 3. Tokens de design

Propriedades personalizadas começam com `--` e guardam valores reutilizáveis.

```css
:root {
    --color-bg: #07111f;
    --color-text: #f6f7fb;
    --color-accent: #7cff6b;
    --radius-md: 1rem;
    --transition-fast: 160ms ease;
}
```

Para usar um token:

```css
.button--primary {
    color: var(--color-bg-deep);
    background: var(--color-accent);
}
```

### Por que usar tokens?

- uma cor possui um nome relacionado à função;
- alterações visuais ficam centralizadas;
- componentes diferentes compartilham o mesmo padrão;
- o código evita valores repetidos sem contexto.

## 4. Grid para a composição principal

CSS Grid é adequado quando linhas e colunas precisam trabalhar juntas.

```css
.lab {
    display: grid;
    grid-template-columns: minmax(0, 1.15fr) minmax(17.5rem, 0.85fr);
}
```

A área do jogo recebe uma fração maior. O painel visual mantém uma largura mínima.

`minmax(0, 1.15fr)` permite que a coluna encolha sem causar rolagem horizontal por causa do conteúdo.

```mermaid
flowchart LR
    LAB[Card principal] --> GAME[Painel do jogo: 1.15fr]
    LAB --> VISUAL[Painel visual: 0.85fr]
```

## 5. Flexbox para alinhamento em uma direção

Flexbox funciona bem quando os elementos precisam se alinhar em uma linha ou coluna.

O controle de voz usa Flexbox para posicionar label e switch:

```css
.voice-control__label {
    display: flex;
    min-height: 2.75rem;
    gap: 0.75rem;
    align-items: center;
}
```

O painel visual também usa Flexbox em coluna. Isso distribui o controle, a ilustração e a observação final.

## 6. Grid nos controles do formulário

Input e botão formam duas colunas em telas maiores:

```css
.guess-field__controls {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.75rem;
}
```

O input ocupa o espaço disponível. O botão usa a largura necessária para seu texto.

O label fica separado dos controles:

```css
.guess-field__label {
    display: block;
    margin-bottom: 0.75rem;
}
```

Esse espaço cria uma relação clara entre pergunta e área de resposta.

## 7. Estados visuais

Um componente pode mudar de aparência sem mudar de estrutura.

```css
.feedback[data-tone="success"] {
    border-color: rgb(124 255 107 / 0.55);
    background: rgb(23 61 44 / 0.75);
}
```

O JavaScript altera `data-tone`. O CSS decide como cada valor deve aparecer.

Essa divisão evita escrever estilos dentro do JavaScript.

### Estado inválido

```css
.guess-field input[aria-invalid="true"] {
    border-color: var(--color-danger);
    box-shadow: 0 0 0 3px rgb(255 107 122 / 0.12);
}
```

O mesmo atributo usado por acessibilidade também controla o estilo de erro.

## 8. Foco visível

O projeto define um padrão global:

```css
:focus-visible {
    outline: 3px solid var(--color-support);
    outline-offset: 3px;
}
```

`:focus-visible` mostra o destaque principalmente quando o navegador entende que ele é necessário, como durante a navegação por teclado.

O switch possui uma regra específica porque seu input visual está escondido:

```css
.voice-control__input:focus-visible + .voice-control__switch {
    outline: 3px solid var(--color-support);
    outline-offset: 3px;
}
```

## 9. Responsividade

O projeto possui quatro breakpoints.

| Largura | Principal adaptação |
| --- | --- |
| Até 900 px | Botão passa para baixo do input e histórico fica mais compacto |
| Até 720 px | Card vira uma coluna e painel visual aparece abaixo do jogo |
| Até 420 px | Cards de dificuldade e textos ficam mais compactos |
| Até 360 px | Cada opção de dificuldade posiciona o botão de rádio acima do texto |

Exemplo da mudança principal:

```css
@media (max-width: 720px) {
    .lab {
        grid-template-columns: minmax(0, 1fr);
    }

    .visual-panel {
        border-top: 1px solid var(--color-border);
        border-left: 0;
    }
}
```

Em telas estreitas, a ordem visual acompanha a ordem do HTML. Os controles do jogo aparecem antes da ilustração e da opção de voz.

## 10. Tipografia fluida

`clamp()` define valor mínimo, preferido e máximo.

```css
h1 {
    font-size: clamp(2.15rem, 4.5vw, 4rem);
}
```

O título cresce de acordo com a largura da tela, mas nunca fica menor ou maior que os limites definidos.

## 11. Movimento reduzido

Algumas pessoas sentem desconforto com animações. O navegador pode informar essa preferência.

```css
@media (prefers-reduced-motion: reduce) {
    *,
    *::before,
    *::after {
        transition-duration: 0.01ms !important;
        animation-duration: 0.01ms !important;
        animation-iteration-count: 1 !important;
    }
}
```

O SVG da ilustração possui uma regra equivalente para interromper suas órbitas.

## 12. Imagem SVG

SVG descreve formas com texto XML. Ele pode ser ampliado sem perder nitidez.

O arquivo [`number-lab.svg`](../assets/number-lab.svg) contém:

- círculos e elipses para o radar;
- gradientes para profundidade;
- filtros de brilho;
- animações leves;
- uma media query para movimento reduzido.

Como a imagem é decorativa, o HTML usa `alt=""` e `aria-hidden="true"`. O conteúdo importante já está escrito na página.

## Erros comuns

### Criar uma media query para cada problema

Primeiro use layouts flexíveis. Adicione breakpoint apenas quando a composição realmente precisar mudar.

### Repetir cores diretamente

Se uma cor representa uma função recorrente, crie um token com nome semântico.

### Usar `!important` para disputar regras

Organize a cascata e a especificidade. Neste projeto, `!important` aparece apenas para garantir a preferência de movimento reduzido.

### Definir altura fixa para o card

O conteúdo muda durante o jogo. Uma altura fixa pode cortar mensagens e histórico.

## Experimente

### Exercício 1: altere o tema

Mude apenas `--color-accent` e `--color-support`. Observe quantos componentes respondem sem outras alterações.

### Exercício 2: simule telas menores

Abra o modo responsivo do navegador e teste:

- 390 por 844 px;
- 768 por 1024 px;
- 1280 por 720 px.

Confirme que não existe rolagem horizontal.

### Exercício 3: desligue animações

Ative a preferência de movimento reduzido nas ferramentas do navegador. Verifique a ilustração e as transições dos controles.

## Resumo

- Cascade layers tornam a ordem das regras explícita.
- Tokens centralizam decisões visuais.
- Grid organiza regiões em duas dimensões.
- Flexbox alinha grupos em uma direção.
- Estados usam atributos já presentes no HTML.
- Media queries mudam a composição somente quando necessário.

## Próximo capítulo

Continue em [JavaScript, funções e módulos](03-javascript-funcoes-e-modulos.md).
