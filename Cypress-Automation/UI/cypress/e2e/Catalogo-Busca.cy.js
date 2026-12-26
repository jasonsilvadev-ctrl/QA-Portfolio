describe("Funcionalidade:Catálogo - Busca", () => {
  beforeEach(() => {
    cy.visit("catalog.html");
  });

  it("deve realizar uma busca válida no catálogo pelo livro 1984", () => {
    cy.get("#search-input").type("1984");
    cy.get(".card-title").should("contain", "1984");
  });

  it("deve encontrar todos os livros da massa de dados", () => {
    cy.fixture("livros").then((livros) => {
      livros.forEach((livro) => {
        cy.get("#search-input").clear().type(livro.titulo);
        cy.get(".card-title").should("contain", livro.titulo);
      });
    });
  });

  it("Deve exibir mensagem ao pesquisar livro que não existe", () => {
    cy.get("#search-input").type("Duna");
    cy.contains("Nenhum livro encontrado").should("be.visible");
  });
});
