/// references types="cypress" />

describe("Funcionalidade: Catálogo de Livros", () => {
  beforeEach(() => {
    cy.visit("catalog.html");
  });

  it("Deve exibir o catálogo de livros", () => {
    cy.contains("Conheça Nosso Acervo").should("be.visible");
  });
  it("Deve permitir clicar em adicionar à cesta", () => {
    cy.get(
      ":nth-child(1) > .card > .card-body > .mt-auto > .d-grid > .btn-primary",
    ).click();
    cy.get("#cart-count").should("contain.text", "1");
  });
  it("Deve permitir clicar em adicionar à cesta para múltiplos livros", () => {
    cy.get(".btn-primary").click({ multiple: true });
  });
  it("Deve permitir clicar no primeiro livro e verificar detalhes", () => {
    cy.get(".btn-primary").first().click();
  });
  it("Deve permitir clicar no último livro e verificar detalhes", () => {
    cy.get(".btn-primary").last().click();
  });
});
