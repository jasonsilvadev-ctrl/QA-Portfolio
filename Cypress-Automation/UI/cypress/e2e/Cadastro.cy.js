const { faker } = require("@faker-js/faker");
import cadastroPage from "../support/pages/cadastroPage";
describe("Funcionalidade: Cadastro no Hub de Leitura", () => {
  beforeEach(() => {
    //cy.visit("register.html");
    cadastroPage.visitarPaginaCadastro();
  });
  it("Deve fazer o cadastro com sucessos", () => {
    cy.get("#name").type("Lucas");
    cy.get("#email").type(`teste1+${Date.now()}@teste.com`);
    cy.get("#phone").type("11999999999");
    cy.get("#password").type("@123456");
    cy.get("#confirm-password").type("@123456");
    cy.get("#terms-agreement").check();
    cy.get("#register-btn").click();
    cy.contains("Seu Portal do Conhecimento").should("be.visible");
  });
  it("Deve fazer o cadastro com e-mail dinâmico", () => {
    cy.get("#name").type("Lucas");
    cy.get("#email").type(`${Date.now()}@teste.com`);
    cy.get("#phone").type("11999999999");
    cy.get("#password").type("@123456");
    cy.get("#confirm-password").type("@123456");
    cy.get("#terms-agreement").check();
    cy.get("#register-btn").click();
    cy.contains("Seu Portal do Conhecimento").should("be.visible");
  });
  it("Deve fazer o cadastro usando o faker", () => {
    let name = faker.person.fullName();
    let email = faker.internet.email();
    let phone = faker.phone.number("119########");
    let password = faker.internet.password(8, true, /[A-Za-z0-9]/, "@");
    cy.get("#name").type(name);
    cy.get("#email").type(email);
    cy.get("#phone").type(phone);
    cy.get("#password").type(password);
    cy.get("#confirm-password").type(password);
    cy.get("#terms-agreement").check();
    cy.get("#register-btn").click();
    cy.contains("Seu Portal do Conhecimento").should("be.visible");
    cy.url().should("include", "dashboard.html");
    cy.get("#user-name").should("contain.text", name);
  });
  it("Deve fazer cadastro com comando customizados", () => {
    cy.cadastro("Teste", '@123456"');
  });
  it("Deve fazer cadastro com sucesso usando page object", () => {
    cadastroPage.preencherCadastro(
      "Lucas",
      `${Date.now()}@teste.com`,
      "11999999999",
      "@123456"
    );
    cy.contains("Seu Portal do Conhecimento").should("be.visible");
  });
});
