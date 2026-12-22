// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
Cypress.Commands.add("login", (email, password) => {
  cy.get("#email").type(email);
  cy.get("#password").type(password);
  cy.get("#login-btn").click();
  cy.get(".modal-footer > .btn").click();
});
Cypress.Commands.add("cadastro", (nome, password) => {
  cy.get("#name").type("Lucas");
  cy.get("#email").type(`${Date.now()}@teste.com`);
  cy.get("#phone").type("11999999999");
  cy.get("#password").type(password);
  cy.get("#confirm-password").type(password);
  cy.get("#terms-agreement").check();
  cy.get("#register-btn").click();
  cy.contains("Seu Portal do Conhecimento").should("be.visible");
});
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })
