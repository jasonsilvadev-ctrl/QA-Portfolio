# Testes com IA: reserva de livros

Experimento que compara cenários de teste escritos por uma pessoa com cenários gerados por IA, para a reserva de livros do *Hub de Leitura*.

## Quem fez o quê

| Parte | Autor |
|---|---|
| 4 cenários iniciais | Jason; a IA fez uma pergunta e separou as respostas em itens |
| 10 cenários adicionais | IA (Claude Opus 5.6) |
| Comparação com o código do Hub | IA |
| Escolha dos 3 cenários para automatizar | Sugestão da IA, aceita por Jason |
| Código dos testes em Cypress | IA |
| Conclusão | Jason |

## Etapas

1. [Cenários escritos por Jason](cenarios/cenarios-humanos.md)
2. [Cenários gerados por IA, com o prompt e a limitação do experimento](cenarios/cenarios-ia.md)
3. [Comparação e escolha](cenarios/comparacao.md)
4. [Testes automatizados](cypress/e2e/Reserva.cy.js)

## Resultado

| Teste | Resultado |
|---|---|
| IA-01: reservar um livro disponível | Passou |
| H-04: avisar quando o livro fica indisponível | Falhou |
| IA-04: avisar quando o livro já foi reservado | Falhou |

As duas falhas mostram um defeito do Hub: a API recusa a reserva, mas a tela não avisa o usuário. Por isso, elas são esperadas até o Hub ser corrigido.

[Ver a execução no GitHub Actions](https://github.com/jasonsilvadev-ctrl/QA-Portfolio/actions/runs/53031486109)

## Conclusão

**O que a IA acrescentou:** o mais importante foi a reserva repetida. Se a mesma pessoa reservar o livro duas vezes, outra pessoa fica sem o livro.

**Onde ela errou ou exagerou:** escreveu os testes primeiro em Playwright, e eu pedi para refazer em Cypress, que conheço mais.

**O que eu decidi:** usaria a IA para gerar cenários, mas eu mesmo revisaria.

## Como executar

Pré-requisitos: [Node.js](https://nodejs.org/) (versão LTS) e Git.

Em um terminal, inicie o Hub de Leitura:

```bash
git clone https://github.com/jasonsilvadev-ctrl/hub-de-leitura-integrado2.git
cd hub-de-leitura-integrado2
git checkout 5b69f92b763e50e3404778fb56c9c359793d37cb
npm ci
npm run db
npm start
```

Em outro terminal, na pasta `Testes-com-IA`:

```bash
npm install
npm test
```
