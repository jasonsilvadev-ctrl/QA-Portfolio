/// <reference types="cypress"/>
let token;

describe("Teste de API - Gestão de usuários", () => {
  before(() => {
    cy.fixture("usuarios").then(({ admin }) => {
      cy.request("POST", "/api/login", {
        email: admin.email,
        password: admin.password,
      }).then((response) => {
        expect(response.status).to.equal(200);
        token = response.body.token; // já vem com "Bearer "
      });
    });
  });

  it("Deve listar usuários com sucesso", () => {
    cy.api({
      method: "GET",
      url: "/api/users",
      headers: {
        Authorization: token,
      },
    }).should((response) => {
      (expect(response.status).to.equal(200),
        expect(response.body.users).to.be.an("array"));
    });
  });
  it("Deve validar  propriedade de um usuário", () => {
    cy.api({
      method: "GET",
      url: "/api/users",
      headers: { Authorization: token },
    }).should((response) => {
      expect(response.status).to.be.equal(200);
      expect(response.body.users[0]).to.have.property("id");
      expect(response.body.users[0]).to.have.property("name");
      expect(response.body.users[0]).to.have.property("email");
    });
  });
  it("Deve listar um usuário com sucesso buscando por ID", () => {
    cy.api({
      method: "GET",
      url: "/api/users/2",
      headers: { Authorization: token },
    }).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body).to.have.property("id", 2);
      expect(response.body).to.have.property("name");
      expect(response.body).to.have.property("email");
    });
  });
  it("Deve listar usuários usando parâmetros", () => {
    const busca = "admin@biblioteca.com";

    cy.api({
      method: "GET",
      url: "/api/users",
      headers: { Authorization: token },
      qs: { page: 1, limit: 5, search: busca },
    }).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.pagination.currentPage).to.equal(1);
      expect(response.body.pagination.limit).to.equal(5);
      expect(response.body.users).to.have.length(1);
      expect(response.body.users[0].email).to.equal(busca);
    });
  });
});
