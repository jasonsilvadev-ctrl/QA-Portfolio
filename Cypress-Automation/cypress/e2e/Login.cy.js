/// <reference types="cypress" />
describe("Funcionalidade: Login", () => {
  beforeEach(() => {
    cy.visit("login.html");
  });

  it("Deve fazer o login com sucesso", () => {
    cy.get('#email').type('admin@biblioteca.com');
    cy.get('#password').type('admin123');
    cy.get('#login-btn').click();
    cy.get('.modal-footer > .btn').click();
    cy.url().should('include','dashboard');
  });
  it('Deve fazer login com comandos customizados',()=>{
    cy.login('admin@biblioteca.com','admin123')
    cy.url().should('include','dashboard');
  })
  it('Deve fazer login usando massa de dados (fixture)', () => {
    cy.fixture('usuarios').then((usuarios) => {
      cy.login(usuarios.admin.email, usuarios.admin.senha);
    });
    cy.url().should('include', 'dashboard');
  });
  it('Deve fazer login com fixture',()=>{
    cy.fixture('usuarios').then((usuarios)=>{
        cy.login(usuarios.admin.email,usuarios.admin.senha)
    })
  })
});
