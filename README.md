# QA Portfolio

Portfólio de Quality Assurance com foco em automação de testes end-to-end. Este repositório reúne projetos que demonstram a criação de casos de teste, a automação com Cypress e a validação de regras de negócio em aplicações web.

---

## Projetos

### [Cypress-Automation](Cypress-Automation/)

Suíte de testes end-to-end com **Cypress** para o formulário de contato da aplicação *Hub de Leitura*.

**O que é validado**

- Envio bem-sucedido de um formulário de contato preenchido corretamente
- Mensagens de erro exibidas quando campos obrigatórios não são preenchidos (nome, e-mail, assunto e mensagem)
- Mensagens exibidas pela interface, conferidas com o texto real da aplicação

**Destaques técnicos**

- Configuração de `baseUrl` no `cypress.config.js`, para que os testes usem caminhos relativos
- Uso de `beforeEach` para isolar o estado de cada cenário
- Seletores por atributo `name` e `id`, mais estáveis que seletores de classe CSS
- Caso sem validação de formato de e-mail marcado como pendente (`it.skip`), com justificativa documentada no código

**Stack:** JavaScript · Cypress 16 · Node.js

---

## Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) (versão LTS)
- A aplicação *Hub de Leitura* em execução em `http://localhost:3000`

### Passos

```bash
cd Cypress-Automation
npm install

# Executa a suíte em modo headless (terminal)
npx cypress run

# Abre a interface interativa do Cypress
npx cypress open
```

---

## Estrutura

```
QA-Portfolio/
└── Cypress-Automation/
    ├── cypress/
    │   ├── e2e/
    │   │   └── HubDeLeitura.cy.js   # Testes do formulário de contato
    │   ├── fixtures/
    │   └── support/                 # Comandos e configurações globais
    ├── cypress.config.js            # baseUrl e configuração do Cypress
    └── package.json
```

---

## Próximos passos

- Incluir validação de formato de e-mail na aplicação e reativar o teste pendente
- Adicionar scripts `cy:open` e `cy:run` no `package.json`
- Integrar a execução da suíte a um pipeline de CI (GitHub Actions)

---

## Contato

Quer conversar sobre o trabalho ou sobre oportunidades em QA? Entre em contato pelo perfil no GitHub.
