/// <reference types="cypress"/>
// Token de acesso, preenchido no before e usado em todos os testes.
let token;

// Agrupa os testes de consulta (GET) de usuários.
describe("Teste de API - Gestão de usuários", () => {
  // PREPARAÇÃO: roda uma vez, antes dos testes, e faz login para obter o token.
  before(() => {
    // Lê as credenciais do admin em cypress/fixtures/usuarios.json.
    cy.fixture("usuarios").then(({ admin }) => {
      // cy.request chama a API direto, sem abrir página.
      // O endereço base (baseUrl) vem do cypress.config.js.
      cy.request("POST", "/api/login", {
        email: admin.email,
        password: admin.password,
      }).then((response) => {
        expect(response.status).to.equal(200);
        token = response.body.token; // já vem com "Bearer "
      });
    });
  });

  // Cenário: o administrador lista todos os usuários.
  it("Deve listar usuários com sucesso", () => {
    // cy.api (cypress-plugin-api) faz a chamada e mostra os detalhes na tela.
    cy.api({
      method: "GET",
      url: "/api/users",
      headers: {
        // Envia o token. Sem ele, a API responde 401.
        Authorization: token,
      },
    }).should((response) => {
      // 200 = sucesso. A lista de usuários vem em body.users.
      (expect(response.status).to.equal(200),
        expect(response.body.users).to.be.an("array"));
    });
  });
  // Cenário: conferir os campos do primeiro usuário da lista.
  it("Deve validar  propriedade de um usuário", () => {
    cy.api({
      method: "GET",
      url: "/api/users",
      headers: { Authorization: token },
    }).should((response) => {
      expect(response.status).to.be.equal(200);
      // Valida que os campos existem, sem conferir os valores.
      expect(response.body.users[0]).to.have.property("id");
      expect(response.body.users[0]).to.have.property("name");
      expect(response.body.users[0]).to.have.property("email");
    });
  });
  // Cenário: buscar um único usuário pelo ID.
  // Atenção: depende de o usuário 2 existir no banco.
  it("Deve listar um usuário com sucesso buscando por ID", () => {
    cy.api({
      method: "GET",
      url: "/api/users/2",
      headers: { Authorization: token },
    }).should((response) => {
      expect(response.status).to.equal(200);
      // Aqui o usuário vem direto no body. O segundo valor (2) confere o ID.
      expect(response.body).to.have.property("id", 2);
      expect(response.body).to.have.property("name");
      expect(response.body).to.have.property("email");
    });
  });
  // Cenário: usar parâmetros para paginar e filtrar a lista.
  it("Deve listar usuários usando parâmetros", () => {
    const busca = "admin@biblioteca.com";

    cy.api({
      method: "GET",
      url: "/api/users",
      headers: { Authorization: token },
      // qs = query string: vira /api/users?page=1&limit=5&search=...
      qs: { page: 1, limit: 5, search: busca },
    }).should((response) => {
      expect(response.status).to.equal(200);
      // Valida que a API respeitou a página e o limite pedidos.
      expect(response.body.pagination.currentPage).to.equal(1);
      expect(response.body.pagination.limit).to.equal(5);
      // Valida que a busca trouxe só o usuário procurado.
      expect(response.body.users).to.have.length(1);
      expect(response.body.users[0].email).to.equal(busca);
    });
  });
});
