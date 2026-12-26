/// <reference types="cypress"/>
// Testes de /api/basket: o carrinho onde o usuário separa livros para reservar.
// Regra principal: cada usuário só acessa o próprio carrinho.
//
describe("Teste de API - Carrinho", () => {
  // Variáveis compartilhadas pelos testes, preenchidas nos hooks abaixo
  let usuario;
  let tokenAdmin;
  let livros;

  // Roda uma vez: obtém o token de admin (usado na limpeza) e dois livros disponíveis
  before(() => {
    cy.loginComo("admin").then((token) => {
      tokenAdmin = token;
    });
    cy.request({
      method: "GET",
      url: "/api/books",
      qs: { available: true, limit: 2 },
    }).then((response) => {
      livros = response.body.books;
    });
  });

  // Cada teste usa um usuário próprio, com o carrinho vazio
  beforeEach(() => {
    cy.criarUsuario().then((novoUsuario) => {
      usuario = novoUsuario;
    });
  });

  // Limpeza: apagar o usuário remove também o carrinho dele
  afterEach(() => {
    cy.request({
      method: "DELETE",
      url: `/api/users/${usuario.id}`,
      headers: { Authorization: tokenAdmin },
    });
  });

  // Função auxiliar: faz qualquer requisição já com o token do usuário do teste
  const chamar = (method, url, body) =>
    cy.api({
      method,
      url,
      headers: { Authorization: usuario.token },
      body,
      failOnStatusCode: false,
    });

  // Atalho para a ação mais repetida: colocar um livro no carrinho
  const adicionar = (bookId) =>
    chamar("POST", "/api/basket", { userId: usuario.id, bookId });

  // Estado inicial: usuário recém-criado não tem itens
  it("Deve começar com o carrinho vazio", () => {
    chamar("GET", `/api/basket/${usuario.id}`).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.items).to.be.an("array").that.is.empty;
      expect(response.body.total).to.equal(0);
    });
  });

  // Adiciona e depois consulta, para confirmar que o item foi salvo
  it("Deve adicionar um livro ao carrinho", () => {
    adicionar(livros[0].id).should((response) => {
      expect(response.status).to.equal(201);
      expect(response.body.bookTitle).to.equal(livros[0].title);
    });
    chamar("GET", `/api/basket/${usuario.id}`).should((response) => {
      expect(response.body.total).to.equal(1);
      expect(response.body.items[0].book_id).to.equal(livros[0].id);
    });
  });

  // A primeira chamada prepara o cenário; a segunda é a que está sendo testada
  it("Não deve adicionar o mesmo livro duas vezes", () => {
    adicionar(livros[0].id);
    adicionar(livros[0].id).should((response) => {
      expect(response.status).to.equal(400);
      expect(response.body.message).to.equal("Livro já está no carrinho.");
    });
  });

  // 999999 é um ID que não existe no acervo
  it("Não deve adicionar livro inexistente", () => {
    adicionar(999999).should((response) => {
      expect(response.status).to.equal(404);
      expect(response.body.message).to.equal("Livro não encontrado.");
    });
  });

  // Regra de negócio: só um exemplar de cada livro por usuário
  it("Não deve aceitar quantidade maior que 1", () => {
    chamar("POST", "/api/basket", {
      userId: usuario.id,
      bookId: livros[0].id,
      quantity: 2,
    }).should((response) => {
      expect(response.status).to.equal(400);
      expect(response.body.message).to.equal(
        "Quantidade deve ser 1 para livros.",
      );
    });
  });

  // Campo obrigatório ausente: falta o bookId
  it("Não deve adicionar sem informar o livro", () => {
    chamar("POST", "/api/basket", { userId: usuario.id }).should((response) => {
      expect(response.status).to.equal(400);
      expect(response.body.message).to.equal(
        "userId e bookId são obrigatórios.",
      );
    });
  });

  // Usa o token deste usuário para pedir o carrinho do usuário 1 (administrador)
  it("Não deve acessar o carrinho de outro usuário", () => {
    chamar("GET", "/api/basket/1").should((response) => {
      expect(response.status).to.equal(403);
    });
  });

  // Usa cy.api direto porque a função chamar() sempre envia o token
  it("Não deve acessar o carrinho sem token", () => {
    cy.api({
      method: "GET",
      url: `/api/basket/${usuario.id}`,
      failOnStatusCode: false,
    }).should((response) => {
      expect(response.status).to.equal(401);
      expect(response.body.error).to.equal("MISSING_TOKEN");
    });
  });

  // Endpoint que informa se todos os itens do carrinho podem ser reservados
  it("Deve verificar a disponibilidade dos itens", () => {
    adicionar(livros[0].id);
    chamar("GET", `/api/basket/${usuario.id}/check-availability`).should(
      (response) => {
        expect(response.status).to.equal(200);
        expect(response.body).to.include({
          total: 1,
          available: 1,
          unavailable: 0,
          canProceedToReservation: true,
        });
      },
    );
  });

  // Com dois livros no carrinho, remove um e confirma que o outro permaneceu
  it("Deve remover apenas o livro escolhido", () => {
    adicionar(livros[0].id);
    adicionar(livros[1].id);
    chamar("DELETE", `/api/basket/${usuario.id}/${livros[0].id}`).should(
      (response) => {
        expect(response.status).to.equal(200);
        expect(response.body.removedItem.bookId).to.equal(livros[0].id);
      },
    );
    chamar("GET", `/api/basket/${usuario.id}`).should((response) => {
      const ids = response.body.items.map((item) => item.book_id);
      expect(ids).to.deep.equal([livros[1].id]);
    });
  });

  // O livro existe no acervo, mas não foi adicionado ao carrinho
  it("Deve retornar 404 ao remover livro que não está no carrinho", () => {
    chamar("DELETE", `/api/basket/${usuario.id}/${livros[0].id}`).should(
      (response) => {
        expect(response.status).to.equal(404);
      },
    );
  });

  // Remove todos os itens de uma vez e confirma que o carrinho ficou vazio
  it("Deve limpar o carrinho", () => {
    adicionar(livros[0].id);
    adicionar(livros[1].id);
    chamar("DELETE", `/api/basket/${usuario.id}`).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.itemsRemoved).to.equal(2);
    });
    chamar("GET", `/api/basket/${usuario.id}`).should((response) => {
      expect(response.body.total).to.equal(0);
    });
  });
});
