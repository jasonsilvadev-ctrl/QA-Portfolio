# QA Portfolio

Portfólio de Quality Assurance com foco em automação de testes end-to-end. Este repositório reúne projetos que demonstram a criação de casos de teste, a automação com Cypress e Playwright e a validação de regras de negócio em aplicações web.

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

### [Playwright-Automation](Playwright-Automation/)

Suíte de testes end-to-end com **Playwright** para os fluxos de contato, cadastro e catálogo da aplicação *Hub de Leitura*.

**O que é validado**

- **Contato:** preenchimento e envio do formulário, com confirmação da mensagem de sucesso
- **Cadastro:** criação de conta com dados gerados, redirecionamento para o dashboard e nome do usuário exibido
- **Catálogo:** exibição do acervo, adição de um ou mais livros à cesta (com conferência do contador) e acesso à página de detalhes do primeiro e do último livro

**Destaques técnicos**

- `baseURL` configurável pela variável `BASE_URL`, para rodar os mesmos testes em outros ambientes
- Dados de teste gerados com **Faker** (`pt_BR`), evitando colisão de e-mails entre execuções
- Localizadores por papel e nome acessível (`getByRole`), que acompanham o que o usuário vê na tela
- Asserções com espera automática (`toHaveValue`, `toHaveURL`, `toContainText`), sem pausas fixas
- Execução no Google Chrome instalado (`channel: 'chrome'`), com o Playwright fixado em uma versão estável

**Stack:** JavaScript · Playwright 1.64 · Faker · Node.js

---

## Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) (versão LTS)
- A aplicação *Hub de Leitura* em execução em `http://localhost:3000`

### Cypress

```bash
# Testes de interface
cd Cypress-Automation/UI
npm install
npx cypress run     # modo headless (terminal)
npx cypress open    # interface interativa

# Testes de API (a partir da raiz do repositório)
cd Cypress-Automation/API
npm install
npx cypress run
```

### Playwright: interface

```bash
cd Playwright-Automation/UI
npm install

# Executa a suíte no terminal
npx playwright test

# Abre o modo UI, com a linha do tempo de cada passo
npx playwright test --ui

# Abre o relatório HTML da última execução
npx playwright show-report

# Roda contra outro ambiente
BASE_URL=https://outro-endereco.com npx playwright test
```

### Playwright: API

Antes de rodar, crie o arquivo `Playwright-Automation/API/.env` com as credenciais de um usuário administrador:

```
API_USER=email-do-administrador
API_PASSWORD=senha-do-administrador
```

```bash
cd Playwright-Automation/API
npm install
npx playwright test
```

Os testes de interface do Playwright rodam no Google Chrome, que precisa estar instalado na máquina.

---

## Estrutura

```
QA-Portfolio/
├── Cypress-Automation/
│   ├── API/
│   │   ├── cypress/
│   │   │   ├── e2e/                 # Livros e usuários
│   │   │   ├── fixtures/
│   │   │   └── support/
│   │   └── cypress.config.js
│   └── UI/
│       ├── cypress/
│       │   ├── e2e/                 # Cadastro, login, contato, catálogo e busca
│       │   ├── fixtures/            # Massa de dados
│       │   └── support/             # Comandos customizados e page objects
│       └── cypress.config.js
└── Playwright-Automation/
    ├── API/
    │   ├── tests/                   # Gestão de usuários
    │   └── playwright.config.js
    └── UI/
        ├── tests/                   # Cadastro, login, contato, catálogo e busca
        ├── fixtures/                # Massa de dados
        ├── pages/                   # Page objects
        ├── support/                 # Funções reutilizáveis
        └── playwright.config.js
```

---

## Próximos passos

- Incluir validação de formato de e-mail na aplicação e reativar o teste pendente
- Adicionar scripts `cy:open` e `cy:run` no `package.json`
- Integrar a execução das suítes a um pipeline de CI (GitHub Actions)
- Adicionar ao Playwright cenários negativos de cadastro (termos não aceitos, senhas diferentes)

---

## Contato

Quer conversar sobre o trabalho ou sobre oportunidades em QA? Entre em contato pelo perfil no GitHub.
