# Trilha de estudos do Laboratório do Número Secreto

Esta documentação usa o próprio projeto como material de estudo. Você aprende um conceito, encontra sua aplicação no código e pratica com uma pequena alteração.

O projeto começou durante o curso [Lógica de programação: explore funções e listas](https://cursos.alura.com.br/course/logica-programacao-funcoes-listas), da Alura. A versão atual expande a atividade com organização em módulos, acessibilidade, responsividade e persistência local.

## Para quem é esta trilha

O conteúdo foi pensado para quem já conhece a sintaxe básica de HTML, CSS e JavaScript, mas quer entender como essas partes trabalham juntas em um projeto real.

Você não precisa conhecer frameworks ou ferramentas de build.

## Como estudar

1. [Inicie o servidor local](../README.md#getting-started) e jogue uma rodada em cada dificuldade.
2. Leia um capítulo por vez.
3. Abra os arquivos citados durante a leitura.
4. Faça os exercícios da seção **Experimente**.
5. Execute os [testes automatizados](../README.md#tests) e confira o [roteiro de testes manuais](06-codigo-limpo-e-testes.md#13-testes-manuais-da-interface) antes e depois de cada alteração.
6. Registre com suas palavras o que mudou e por quê.

> Dica: evite apenas copiar os exemplos. Digite, teste, altere valores e observe o resultado.

## Mapa da trilha

```mermaid
flowchart TD
    A[HTML e acessibilidade] --> B[CSS e responsividade]
    B --> C[Funções e módulos JavaScript]
    C --> D[Lógica e estado do jogo]
    D --> E[DOM, eventos, persistência e voz]
    E --> F[Código limpo e testes]
```

| Ordem | Capítulo | O que você aprende |
| --- | --- | --- |
| 1 | [HTML semântico e acessibilidade](01-html-semantico-e-acessibilidade.md) | Estrutura, formulários, labels, teclado e mensagens dinâmicas |
| 2 | [CSS, layout e responsividade](02-css-layout-e-responsividade.md) | Camadas, variáveis, Grid, Flexbox, estados e media queries |
| 3 | [JavaScript, funções e módulos](03-javascript-funcoes-e-modulos.md) | Funções, arrays, objetos, imutabilidade, importação e exportação |
| 4 | [Lógica e estado do jogo](04-logica-e-estado-do-jogo.md) | Número aleatório, validação, proximidade e transições de estado |
| 5 | [DOM, eventos, persistência e voz](05-dom-eventos-persistencia-e-voz.md) | Interface dinâmica, eventos, armazenamento e APIs do navegador |
| 6 | [Código limpo e testes](06-codigo-limpo-e-testes.md) | Responsabilidades, nomes, comentários, cenários e evolução segura |

## Visão geral da arquitetura

```mermaid
flowchart LR
    HTML[index.html] -->|carrega| CSS[styles.css]
    HTML -->|carrega| APP[app.js]
    APP --> GAME[game.js]
    APP --> UI[ui.js]
    APP --> STORAGE[storage.js]
    APP --> SPEECH[speech.js]
    UI -->|lê e atualiza| DOM[DOM da página]
    STORAGE -->|consulta as dificuldades| GAME
    STORAGE --> LOCAL[(localStorage)]
    SPEECH --> BROWSER[API de voz do navegador]
```

O arquivo `app.js` funciona como coordenador. Ele solicita uma mudança às regras, salva dados quando necessário e pede que a interface seja atualizada.

## Responsabilidade de cada módulo

| Módulo | Pergunta que ele responde |
| --- | --- |
| `game.js` | O palpite é válido e como a rodada deve mudar? |
| `storage.js` | Como ler e salvar dados locais sem quebrar o jogo? |
| `speech.js` | O navegador suporta voz e quando uma mensagem deve ser falada? |
| `ui.js` | Quais elementos devem mudar na página? |
| `app.js` | Em qual ordem essas partes devem trabalhar? |

## Glossário rápido

| Termo | Significado neste projeto |
| --- | --- |
| **DOM** | Representação da página que o JavaScript consegue consultar e alterar |
| **Estado** | Dados que descrevem a rodada atual, como tentativas e palpites |
| **Módulo** | Arquivo JavaScript com responsabilidade e interface próprias |
| **Função pura** | Função que usa as entradas para produzir uma saída sem alterar o ambiente externo |
| **Evento** | Ação percebida pelo navegador, como clique, envio ou mudança de opção |
| **Persistência** | Capacidade de manter dados mesmo após atualizar a página |
| **API** | Conjunto de recursos oferecidos por outro sistema, como o navegador |
| **Responsividade** | Adaptação da interface a diferentes tamanhos de tela |

## Projeto de estudo sugerido

Depois de concluir os capítulos, tente implementar uma quarta dificuldade. Antes de escrever código, responda:

- Qual módulo deve conhecer a nova faixa numérica?
- Quais textos da interface precisam mudar?
- O recorde deve ser salvo separadamente?
- Quais cenários precisam ser testados?

Essas perguntas treinam a habilidade mais importante desta trilha: alterar uma parte sem misturar responsabilidades.

## Próximo capítulo

Comece por [HTML semântico e acessibilidade](01-html-semantico-e-acessibilidade.md).

[Voltar ao README do projeto](../README.md)
