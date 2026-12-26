/// <reference types="cypress"/>
// Bugs conhecidos da API Hub de Leitura.
// Cada teste descreve o comportamento ESPERADO, por isso falha enquanto o bug
// existir e passa a funcionar como teste de regressão depois da correção.
describe("Teste de API - Bugs conhecidos", () => {
  // Token usado na limpeza e nas ações de administrador
  let tokenAdmin;
  // IDs do que cada teste criar, para apagar no afterEach
  let usuariosCriados;
  let livroId;

  // Roda uma vez: obtém um token novo de administrador
  before(() => {
    cy.loginComo("admin").then((token) => {
      tokenAdmin = token;
    });
  });

  // Zera as listas antes de cada teste
  beforeEach(() => {
    usuariosCriados = [];
    livroId = null;
  });

  // A limpeza fica aqui para rodar mesmo quando o teste falha
  afterEach(() => {
    // failOnStatusCode: false evita que um erro na limpeza quebre os outros testes
    const apagar = (url) =>
      cy.request({
        method: "DELETE",
        url,
        headers: { Authorization: tokenAdmin },
        failOnStatusCode: false,
      });

    usuariosCriados.forEach((id) => apagar(`/api/users/${id}`));
    if (livroId) apagar(`/api/books/${livroId}`);
  });

  // Anota o ID antes das validações, para a limpeza funcionar mesmo se elas falharem
  const guardarUsuario = (response) => {
    if (response.body.user) usuariosCriados.push(response.body.user.id);
  };

  // Obtido: 201 com isAdmin true, mesmo sem token.
  // A documentação diz que apenas admins podem definir isAdmin.
  it("BUG: não deve criar administrador sem autenticação", () => {
    cy.api({
      method: "POST",
      url: "/api/users",
      body: {
        name: "Falso Admin",
        email: `falso.admin.${Date.now()}@teste.com`,
        password: "senha123",
        isAdmin: true,
      },
      failOnStatusCode: false,
    }).then((response) => {
      guardarUsuario(response);
      // Vale recusar o cadastro ou ignorar o campo e criar um usuário comum
      const criouAdmin =
        response.status === 201 && response.body.user.isAdmin === true;
      expect(criouAdmin, "administrador criado sem token").to.equal(false);
    });
  });

  // Obtido: 500 (FOREIGN KEY constraint failed).
  // A documentação diz que o histórico é removido junto com o usuário.
  // Enquanto o bug existir, o usuário deste teste permanece no banco.
  it("BUG: deve excluir usuário que só tem reservas canceladas", () => {
    // Passo 1: cria um usuário novo, sem histórico
    cy.criarUsuario().then((usuario) => {
      usuariosCriados.push(usuario.id);
      const headers = { Authorization: usuario.token };

      // Passo 2: reserva um livro disponível e cancela a reserva em seguida,
      // deixando o usuário apenas com histórico
      cy.request({
        method: "GET",
        url: "/api/books",
        qs: { available: true, limit: 1 },
      }).then((catalogo) => {
        cy.request({
          method: "POST",
          url: "/api/reservations",
          headers,
          body: { bookId: catalogo.body.books[0].id },
        }).then((reserva) => {
          cy.request({
            method: "DELETE",
            url: `/api/reservations/${reserva.body.reservation.id}`,
            headers,
          });
        });
      });

      // Passo 3: sem reservas ativas, a exclusão deveria ser aceita
      cy.api({
        method: "DELETE",
        url: `/api/users/${usuario.id}`,
        headers: { Authorization: tokenAdmin },
        failOnStatusCode: false,
      }).should((response) => {
        expect(response.status).to.equal(200);
      });
    });
  });

  // Obtido: 201. O cadastro em POST /api/users já faz essa validação.
  it("BUG: não deve registrar usuário com email em formato inválido", () => {
    cy.api({
      method: "POST",
      url: "/api/register",
      body: {
        name: "Email Inválido",
        email: `email-invalido-${Date.now()}`,
        password: "senha123",
      },
      failOnStatusCode: false,
    }).then((response) => {
      guardarUsuario(response);
      expect(response.status).to.equal(400);
    });
  });

  // Obtido: total_copies passa de 5 para 1, com 5 exemplares disponíveis.
  it("BUG: não deve alterar o total de exemplares ao editar sem enviar total_copies", () => {
    const livro = { title: `Livro Bug ${Date.now()}`, author: "Autor Cypress" };

    // Passo 1: cadastra um livro com 5 exemplares
    cy.request({
      method: "POST",
      url: "/api/books",
      headers: { Authorization: tokenAdmin },
      body: { ...livro, total_copies: 5 },
    }).then((response) => {
      livroId = response.body.book.id;

      // Passo 2: edita só a categoria, sem enviar total_copies
      cy.api({
        method: "PUT",
        url: `/api/books/${livroId}`,
        headers: { Authorization: tokenAdmin },
        body: { ...livro, category: "Testes" },
        failOnStatusCode: false,
      });
      // Passo 3: o total deveria continuar 5
      cy.api({ method: "GET", url: `/api/books/${livroId}` }).should(
        (consulta) => {
          expect(consulta.body.book.total_copies).to.equal(5);
        },
      );
    });
  });
});
