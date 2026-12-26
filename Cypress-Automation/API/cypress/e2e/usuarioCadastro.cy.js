/// <reference types="cypress"/>
// Testes de /api/users que complementam o usuario.cy.js, em dois blocos:
// 1. Listagem e acesso: paginação e respostas para token ausente ou inválido
// 2. Cadastro e manutenção: criar, editar, excluir e permissões por perfil
//
// Bloco 1: listagem e controle de acesso
describe("Teste de API - Listagem e acesso de usuários", () => {
  let token;

  // Roda uma vez por bloco: obtém um token novo de administrador
  before(() => {
    cy.loginComo("admin").then((tokenGerado) => {
      token = tokenGerado;
    });
  });

  // Com limit 1, só um usuário pode voltar, mesmo havendo mais no banco
  it("Deve paginar a listagem de usuários", () => {
    cy.api({
      method: "GET",
      url: "/api/users",
      headers: { Authorization: token },
      qs: { page: 1, limit: 1 },
    }).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.users).to.have.length(1);
      expect(response.body.pagination).to.include({ currentPage: 1, limit: 1 });
    });
  });

  // 404 = o ID é válido, mas não existe usuário com ele
  it("Deve retornar 404 para usuário inexistente", () => {
    cy.api({
      method: "GET",
      url: "/api/users/999999",
      headers: { Authorization: token },
      failOnStatusCode: false,
    }).should((response) => {
      expect(response.status).to.equal(404);
      expect(response.body.message).to.equal("Usuário não encontrado.");
    });
  });

  // Requisição sem o header Authorization
  it("Não deve listar usuários sem token", () => {
    cy.api({
      method: "GET",
      url: "/api/users",
      failOnStatusCode: false,
    }).should((response) => {
      expect(response.status).to.equal(401);
      expect(response.body.error).to.equal("MISSING_TOKEN");
    });
  });

  // O header é enviado, mas o token não é um JWT válido
  it("Não deve listar usuários com token inválido", () => {
    cy.api({
      method: "GET",
      url: "/api/users",
      headers: { Authorization: "Bearer token-invalido" },
      failOnStatusCode: false,
    }).should((response) => {
      expect(response.status).to.equal(401);
      expect(response.body.error).to.equal("INVALID_TOKEN");
    });
  });
});

// Bloco 2: cadastro, edição, exclusão e permissões
describe("Teste de API - Cadastro e manutenção de usuários", () => {
  let tokenAdmin;
  let usuario;

  // Roda uma vez por bloco: obtém um token novo de administrador
  before(() => {
    cy.loginComo("admin").then((tokenGerado) => {
      tokenAdmin = tokenGerado;
    });
  });

  // Cada teste recebe um usuário próprio, apagado no final
  beforeEach(() => {
    cy.criarUsuario().then((novoUsuario) => {
      usuario = novoUsuario;
    });
  });

  // Limpeza após cada teste. failOnStatusCode: false porque o teste de
  // exclusão já apagou o usuário, e aqui a resposta será 404.
  afterEach(() => {
    cy.request({
      method: "DELETE",
      url: `/api/users/${usuario.id}`,
      headers: { Authorization: tokenAdmin },
      failOnStatusCode: false,
    });
  });

  // Função auxiliar: envia o cadastro. Não precisa de token, pois é uma rota pública
  const cadastrar = (body) =>
    cy.api({
      method: "POST",
      url: "/api/users",
      body,
      failOnStatusCode: false,
    });

  // Confere os dados, garante que a senha não volta na resposta e apaga o usuário extra
  it("Deve cadastrar um usuário com sucesso", () => {
    const email = `novo.${Date.now()}@teste.com`;
    cadastrar({ name: "Novo Usuário", email, password: "senha123" }).then(
      (response) => {
        expect(response.status).to.equal(201);
        expect(response.body.user).to.include({
          name: "Novo Usuário",
          email,
          isAdmin: false,
        });
        expect(response.body.user).to.not.have.property("password");
        cy.request({
          method: "DELETE",
          url: `/api/users/${response.body.user.id}`,
          headers: { Authorization: tokenAdmin },
        });
      },
    );
  });

  // Reaproveita o email do usuário criado no beforeEach
  it("Não deve cadastrar usuário com email já existente", () => {
    cadastrar({
      name: "Repetido",
      email: usuario.email,
      password: "senha123",
    }).should((response) => {
      expect(response.status).to.equal(400);
      expect(response.body.conflictingEmail).to.equal(usuario.email);
    });
  });

  // Testes orientados a dados: cada item vira um teste no forEach abaixo.
  // Para cobrir um novo caso inválido, basta acrescentar um item na lista.
  const cadastrosInvalidos = [
    {
      caso: "sem nome",
      dados: { email: "invalido@teste.com", password: "senha123" },
      mensagem: "Nome, email e senha são obrigatórios.",
    },
    {
      caso: "com nome de 1 caractere",
      dados: { name: "A", email: "invalido@teste.com", password: "senha123" },
      mensagem: "Nome deve ter pelo menos 2 caracteres.",
    },
    {
      caso: "com senha de 5 caracteres",
      dados: { name: "Teste", email: "invalido@teste.com", password: "12345" },
      mensagem: "Senha deve ter pelo menos 6 caracteres.",
    },
    {
      caso: "com email em formato inválido",
      dados: { name: "Teste", email: "email-invalido", password: "senha123" },
      mensagem: "Formato de email inválido.",
    },
  ];

  cadastrosInvalidos.forEach(({ caso, dados, mensagem }) => {
    // O nome do teste é montado com o texto de "caso"
    it(`Não deve cadastrar usuário ${caso}`, () => {
      cadastrar(dados).should((response) => {
        expect(response.status).to.equal(400);
        expect(response.body.message).to.equal(mensagem);
      });
    });
  });

  // Altera só o nome e confirma que o email não mudou
  it("Deve atualizar o próprio nome", () => {
    cy.api({
      method: "PUT",
      url: `/api/users/${usuario.id}`,
      headers: { Authorization: usuario.token },
      body: { name: "Nome Atualizado" },
    }).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.changedFields).to.deep.equal(["name"]);
    });
    cy.api({
      method: "GET",
      url: `/api/users/${usuario.id}`,
      headers: { Authorization: usuario.token },
    }).should((response) => {
      expect(response.body.name).to.equal("Nome Atualizado");
      expect(response.body.email).to.equal(usuario.email);
    });
  });

  // Prova a troca pelos dois lados: a senha nova funciona e a antiga é recusada
  it("Deve trocar a senha e fazer login com a nova", () => {
    cy.api({
      method: "PUT",
      url: `/api/users/${usuario.id}`,
      headers: { Authorization: usuario.token },
      body: { password: "novaSenha456" },
    }).should((response) => {
      expect(response.status).to.equal(200);
    });
    cy.login(usuario.email, "novaSenha456").should("match", /^Bearer /);
    cy.api({
      method: "POST",
      url: "/api/login",
      body: { email: usuario.email, password: usuario.password },
      failOnStatusCode: false,
    }).should((response) => {
      expect(response.status).to.equal(401);
    });
  });

  // 403 = autenticado, mas sem perfil de administrador
  it("Usuário comum não deve listar todos os usuários", () => {
    cy.api({
      method: "GET",
      url: "/api/users",
      headers: { Authorization: usuario.token },
      failOnStatusCode: false,
    }).should((response) => {
      expect(response.status).to.equal(403);
      expect(response.body.error).to.equal("ADMIN_REQUIRED");
    });
  });

  // Cada usuário só pode ver o próprio perfil; aqui ele tenta ver o do usuário 1
  it("Usuário comum não deve ver o perfil de outro usuário", () => {
    cy.api({
      method: "GET",
      url: "/api/users/1",
      headers: { Authorization: usuario.token },
      failOnStatusCode: false,
    }).should((response) => {
      expect(response.status).to.equal(403);
    });
  });

  // Nem a própria conta: excluir é permitido só ao administrador
  it("Usuário comum não deve excluir usuários", () => {
    cy.api({
      method: "DELETE",
      url: `/api/users/${usuario.id}`,
      headers: { Authorization: usuario.token },
      failOnStatusCode: false,
    }).should((response) => {
      expect(response.status).to.equal(403);
      expect(response.body.error).to.equal("ADMIN_REQUIRED");
    });
  });

  // Exclui e depois consulta: o usuário não pode mais ser encontrado (404)
  it("Administrador deve excluir um usuário", () => {
    cy.api({
      method: "DELETE",
      url: `/api/users/${usuario.id}`,
      headers: { Authorization: tokenAdmin },
    }).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.removedUser.email).to.equal(usuario.email);
    });
    cy.api({
      method: "GET",
      url: `/api/users/${usuario.id}`,
      headers: { Authorization: tokenAdmin },
      failOnStatusCode: false,
    }).should((response) => {
      expect(response.status).to.equal(404);
    });
  });
});
