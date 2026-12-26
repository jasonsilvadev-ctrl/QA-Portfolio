/// <reference types="cypress"/>
// Testes do endpoint POST /api/login: login válido e tentativas que devem falhar.
// A linha acima ativa o autocompletar do Cypress no editor.
//
describe("Teste de API - Login", () => {
  // Guarda as credenciais lidas da fixture para usar em todos os testes
  let usuarios;

  // Roda uma única vez, antes de todos os testes: carrega cypress/fixtures/usuarios.json
  before(() => {
    cy.fixture("usuarios").then((dados) => {
      usuarios = dados;
    });
  });

  // Função auxiliar: evita repetir a requisição em cada teste.
  // failOnStatusCode: false impede o Cypress de falhar sozinho em respostas 4xx/5xx,
  // permitindo validar o erro no próprio teste.
  const fazerLogin = (body) =>
    cy.api({
      method: "POST",
      url: "/api/login",
      body,
      failOnStatusCode: false,
    });

  // Caminho feliz: além do status, confere o perfil e o formato do token (Bearer + 3 partes do JWT)
  it("Deve fazer login como administrador", () => {
    fazerLogin({
      email: usuarios.admin.email,
      password: usuarios.admin.password,
    }).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.email).to.equal(usuarios.admin.email);
      expect(response.body.isAdmin).to.equal(true);
      expect(response.body.token).to.match(/^Bearer .+\..+\..+$/);
    });
  });

  // O mesmo login com perfil comum; a resposta nunca pode expor a senha
  it("Deve fazer login como usuário comum", () => {
    fazerLogin({
      email: usuarios.comum.email,
      password: usuarios.comum.password,
    }).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.isAdmin).to.equal(false);
      expect(response.body).to.not.have.property("password");
    });
  });

  // 401 = credenciais recusadas. Também garante que nenhum token foi entregue
  it("Não deve fazer login com senha incorreta", () => {
    fazerLogin({ email: usuarios.admin.email, password: "senhaErrada" }).should(
      (response) => {
        expect(response.status).to.equal(401);
        expect(response.body.error).to.equal("INVALID_CREDENTIALS");
        expect(response.body).to.not.have.property("token");
      },
    );
  });

  // O erro é igual ao de senha incorreta, para não revelar quais emails existem
  it("Não deve fazer login com email não cadastrado", () => {
    fazerLogin({ email: "naoexiste@teste.com", password: "senha123" }).should(
      (response) => {
        expect(response.status).to.equal(401);
        expect(response.body.error).to.equal("INVALID_CREDENTIALS");
      },
    );
  });

  // 400 = requisição malformada: a API recusa antes de procurar o usuário no banco
  it("Não deve fazer login com email em formato inválido", () => {
    fazerLogin({ email: "email-invalido", password: "senha123" }).should(
      (response) => {
        expect(response.status).to.equal(400);
        expect(response.body.error).to.equal("INVALID_EMAIL_FORMAT");
      },
    );
  });

  // Campo obrigatório ausente: o body vai só com o email
  it("Não deve fazer login sem informar a senha", () => {
    fazerLogin({ email: usuarios.admin.email }).should((response) => {
      expect(response.status).to.equal(400);
      expect(response.body.error).to.equal("MISSING_FIELDS");
    });
  });
});
