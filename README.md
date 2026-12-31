# QA Portfolio

Portfólio de Quality Assurance com foco em automação de testes end-to-end. Este repositório reúne projetos que demonstram a criação de casos de teste, a automação com Cypress e Playwright e a validação de regras de negócio em aplicações web.

---

## Projetos

### [Cypress-Automation](Cypress-Automation/)

Suíte de testes end-to-end com **Cypress** para os fluxos de contato, cadastro, login e catálogo da aplicação *Hub de Leitura*.

**O que é validado**

- **Contato:** envio do formulário com sucesso e mensagens de erro quando falta nome, e-mail, assunto ou mensagem
- **Cadastro:** criação de conta, redirecionamento para o dashboard e nome do usuário exibido
- **Login:** entrada com usuário válido e redirecionamento para o dashboard
- **Catálogo:** exibição do acervo e adição de um livro à cesta, com conferência do contador
- **Busca:** livros encontrados pelo título e mensagem quando o livro não existe

**Destaques técnicos**

- Configuração de `baseUrl` no `cypress.config.js`, para que os testes usem caminhos relativos
- Uso de `beforeEach` para isolar o estado de cada cenário
- Comandos customizados para login e cadastro
- Dados de teste com **Faker** e fixtures
- Seletores por atributo `name` e `id` nos formulários, mais estáveis que seletores de classe CSS
- Caso sem validação de formato de e-mail marcado como pendente (`it.skip`), com justificativa documentada no código

**Stack:** JavaScript · Cypress 16 · Faker · Node.js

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

### Outros projetos

| Tema | Repositório |
|---|---|
| Automação de UI e API com Cypress | [HUB-DE-LEITURA](https://github.com/jasonsilvadev-ctrl/HUB-DE-LEITURA) |
| Collection de API no Postman | [Hub-de-Leitura-Collection-Postman](https://github.com/jasonsilvadev-ctrl/Hub-de-Leitura-Collection-Postman) |
| CI/CD com GitHub Actions | [ci-cd-teste-exemplo](https://github.com/jasonsilvadev-ctrl/ci-cd-teste-exemplo) |
| Docker | [docker-gms](https://github.com/jasonsilvadev-ctrl/docker-gms) |
| Cypress avançado: Intercept e App Actions | [teste-cy-base](https://github.com/jasonsilvadev-ctrl/teste-cy-base) |
| BDD com Cucumber | [cucumber-cypress-exemplo](https://github.com/jasonsilvadev-ctrl/cucumber-cypress-exemplo) |
| Performance com JMeter | [TestePerformance](https://github.com/jasonsilvadev-ctrl/TestePerformance) |
| Performance com K6 | [Teste-Performance-K6](https://github.com/jasonsilvadev-ctrl/Teste-Performance-K6) |
| Mobile Android com Appium | [Teste-mobile-Android](https://github.com/jasonsilvadev-ctrl/Teste-mobile-Android) |
| Testes de unidade com Jest | [exercicio-js](https://github.com/jasonsilvadev-ctrl/exercicio-js) |
| Testes com IA: cenários e automação | [Testes-com-IA](Testes-com-IA/) |

---

## Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org/) (versão LTS)
- A aplicação *Hub de Leitura* em execução em `http://localhost:3000`

### Cypress

```bash
cd Cypress-Automation
npm install

# Executa a suíte em modo headless (terminal)
npx cypress run

# Abre a interface interativa do Cypress
npx cypress open
```

### Playwright

```bash
cd Playwright-Automation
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

Os testes rodam no Google Chrome, que precisa estar instalado na máquina.

---

## Estrutura

```
QA-Portfolio/
├── Cypress-Automation/
│   ├── cypress/
│   │   ├── e2e/
│   │   │   ├── Cadastro.cy.js
│   │   │   ├── Catalogo.cy.js
│   │   │   ├── Catalogo-Busca.cy.js
│   │   │   ├── Contato.cy.js
│   │   │   └── Login.cy.js
│   │   ├── fixtures/
│   │   └── support/                 # Comandos e configurações globais
│   ├── cypress.config.js            # baseUrl e configuração do Cypress
│   └── package.json
├── Testes-com-IA/
│   ├── cenarios/                    # Cenários humanos, da IA e comparação
│   └── cypress/e2e/Reserva.cy.js    # Testes da reserva de livros
└── Playwright-Automation/
    ├── tests/
    │   ├── Contato.spec.js          # Formulário de contato
    │   ├── Cadastro.spec.js         # Criação de conta
    │   └── Catalogo.spec.js         # Catálogo e cesta de livros
    ├── playwright.config.js         # baseURL, navegador e relatório
    └── package.json
```

---

## Próximos passos

- Incluir validação de formato de e-mail na aplicação e reativar o teste pendente
- Adicionar scripts `cy:open` e `cy:run` no `package.json`
- Integrar a suíte de Cypress ao GitHub Actions, como já acontece com a de Playwright
- Adicionar ao Playwright cenários negativos de cadastro (termos não aceitos, senhas diferentes)

---

## Contato

Quer conversar sobre o trabalho ou sobre oportunidades em QA? Entre em contato pelo perfil no GitHub.
