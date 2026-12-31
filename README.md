<div align="center">

# QA Portfolio

**Jason Alves da Silva**

Projetos de testes de interface, API, performance, mobile e unidade, com CI/CD, Docker e IA.

[![Playwright Tests](https://github.com/jasonsilvadev-ctrl/QA-Portfolio/actions/workflows/playwright.yml/badge.svg)](https://github.com/jasonsilvadev-ctrl/QA-Portfolio/actions/workflows/playwright.yml)

![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![Cypress](https://img.shields.io/badge/Cypress-17202C?logo=cypress&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-2EAD33)
![Postman](https://img.shields.io/badge/Postman-FF6C37?logo=postman&logoColor=white)
![Cucumber](https://img.shields.io/badge/Cucumber-23D96C?logo=cucumber&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-C21325?logo=jest&logoColor=white)
![JMeter](https://img.shields.io/badge/JMeter-D22128?logo=apachejmeter&logoColor=white)
![K6](https://img.shields.io/badge/K6-7D64FF?logo=k6&logoColor=white)
![Appium](https://img.shields.io/badge/Appium-662D91?logo=appium&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub%20Actions-2088FF?logo=githubactions&logoColor=white)

[Projetos](#projetos) · [Destaques](#destaques) · [Como executar](#como-executar) · [Próximos passos](#próximos-passos)

</div>

---

## Projetos

| Nº | Tema | Projeto | Ferramentas |
|:-:|---|---|---|
| 1 | Automação de interface | [HUB-DE-LEITURA](https://github.com/jasonsilvadev-ctrl/HUB-DE-LEITURA) | Cypress |
| 2 | Testes de API | [HUB-DE-LEITURA](https://github.com/jasonsilvadev-ctrl/HUB-DE-LEITURA) · [Collection do Postman](https://github.com/jasonsilvadev-ctrl/Hub-de-Leitura-Collection-Postman) | Cypress, Postman |
| 3 | CI/CD | [ci-cd-teste-exemplo](https://github.com/jasonsilvadev-ctrl/ci-cd-teste-exemplo) | GitHub Actions, Jenkins, Allure |
| 4 | Containers | [docker-gms](https://github.com/jasonsilvadev-ctrl/docker-gms) | Docker Compose, Cypress |
| 5 | Automação avançada e BDD | [teste-cy-base](https://github.com/jasonsilvadev-ctrl/teste-cy-base) · [cucumber-cypress-exemplo](https://github.com/jasonsilvadev-ctrl/cucumber-cypress-exemplo) | Cypress, Cucumber |
| 6 | Performance | [TestePerformance](https://github.com/jasonsilvadev-ctrl/TestePerformance) · [Teste-Performance-K6](https://github.com/jasonsilvadev-ctrl/Teste-Performance-K6) | JMeter, K6 |
| 7 | Mobile Android | [Teste-mobile-Android](https://github.com/jasonsilvadev-ctrl/Teste-mobile-Android) | Appium, WebdriverIO |
| 8 | Testes de unidade | [exercicio-js](https://github.com/jasonsilvadev-ctrl/exercicio-js) | Jest |
| 9 | IA aplicada a testes | [Testes-com-IA](Testes-com-IA/) | IA generativa, Cypress |

Este repositório também tem duas suítes para a aplicação *Hub de Leitura*: [Cypress-Automation](Cypress-Automation/) e [Playwright-Automation](Playwright-Automation/).

---

## Destaques

### [Cypress-Automation](Cypress-Automation/)

| Fluxo | O que é validado |
|---|---|
| **Contato** | Envio com sucesso e mensagens de erro quando falta nome, e-mail, assunto ou mensagem |
| **Cadastro** | Criação de conta, redirecionamento para o dashboard e nome do usuário exibido |
| **Login** | Entrada com usuário válido e redirecionamento para o dashboard |
| **Catálogo** | Exibição do acervo e adição de um livro à cesta, com conferência do contador |
| **Busca** | Livros encontrados pelo título e mensagem quando o livro não existe |

**Técnicas:** comandos customizados, fixtures, dados com Faker, `baseUrl` e `beforeEach` para isolar cada cenário. O caso sem validação de formato de e-mail está pendente (`it.skip`), com a justificativa no código.

### [Playwright-Automation](Playwright-Automation/)

| Fluxo | O que é validado |
|---|---|
| **Contato** | Preenchimento e envio do formulário, com mensagem de sucesso |
| **Cadastro** | Conta criada com dados gerados, redirecionamento e nome do usuário exibido |
| **Catálogo** | Exibição do acervo, um ou mais livros na cesta e página de detalhes |

**Técnicas:** localizadores por papel e nome acessível (`getByRole`), espera automática sem pausas fixas, dados com Faker (`pt_BR`) e `baseURL` configurável. A suíte roda no GitHub Actions.

### [Testes-com-IA](Testes-com-IA/)

Comparação entre cenários escritos por mim e cenários gerados por IA para a reserva de livros.

> **Defeito encontrado:** quando o Hub recusa uma reserva, a tela não avisa o usuário.

---

## Como executar

**Pré-requisitos:** [Node.js](https://nodejs.org/) (versão LTS), Google Chrome e o *Hub de Leitura* em execução em `http://localhost:3000`.

Os projetos em outros repositórios têm as instruções no próprio README.

<details>
<summary><b>Iniciar o Hub de Leitura</b></summary>

```bash
git clone https://github.com/jasonsilvadev-ctrl/hub-de-leitura-integrado2.git
cd hub-de-leitura-integrado2
npm ci
npm run db
npm start
```

</details>

<details>
<summary><b>Rodar os testes de Cypress</b></summary>

```bash
cd Cypress-Automation
npm install

# Executa a suíte no terminal
npx cypress run

# Abre a interface interativa
npx cypress open
```

</details>

<details>
<summary><b>Rodar os testes de Playwright</b></summary>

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

</details>

<details>
<summary><b>Ver a estrutura de pastas</b></summary>

```text
QA-Portfolio/
├── Cypress-Automation/
│   ├── cypress/
│   │   ├── e2e/                     # Contato, cadastro, login, catálogo e busca
│   │   ├── fixtures/                # Dados de teste
│   │   └── support/                 # Comandos customizados
│   └── cypress.config.js
├── Playwright-Automation/
│   ├── tests/                       # Contato, cadastro e catálogo
│   └── playwright.config.js
└── Testes-com-IA/
    ├── cenarios/                    # Cenários humanos, da IA e comparação
    └── cypress/e2e/                 # Testes da reserva de livros
```

</details>

---

## Próximos passos

- [ ] Incluir validação de formato de e-mail na aplicação e reativar o teste pendente
- [ ] Adicionar scripts `cy:open` e `cy:run` no `package.json`
- [ ] Integrar a suíte de Cypress ao GitHub Actions, como já acontece com a de Playwright
- [ ] Adicionar ao Playwright cenários negativos de cadastro (termos não aceitos, senhas diferentes)

---

<div align="center">

Quer conversar sobre o trabalho ou sobre oportunidades em QA?
Fale comigo pelo [meu perfil no GitHub](https://github.com/jasonsilvadev-ctrl).

</div>
