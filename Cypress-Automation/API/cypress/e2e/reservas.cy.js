/// <reference types="cypress"/>
// Testes de /api/reservations: criar, listar, editar e cancelar reservas de livros.
// Também verificam o efeito das reservas no estoque e o limite de 5 por usuário.
//
// A API não permite apagar um usuário que já teve reservas, então cada execução
// deste arquivo deixa um usuário "cypress.*@teste.com" com reservas canceladas.
describe("Teste de API - Reservas", () => {
  // Variáveis compartilhadas pelos testes, preenchidas no before
  let usuario;
  let livros;

  // Roda uma vez: cria um usuário só para este arquivo e busca 6 livros
  // disponíveis (5 para atingir o limite de reservas e 1 para ultrapassá-lo)
  before(() => {
    cy.criarUsuario().then((novoUsuario) => {
      usuario = novoUsuario;
    });
    cy.request({
      method: "GET",
      url: "/api/books",
      qs: { available: true, limit: 6 },
    }).then((response) => {
      livros = response.body.books;
      expect(livros, "livros disponíveis para o teste").to.have.length(6);
    });
  });

  // Cancela as reservas ativas para devolver os exemplares ao acervo
  afterEach(() => {
    cy.request({
      method: "GET",
      url: "/api/reservations",
      headers: { Authorization: usuario.token },
      qs: { status: "active" },
    }).then((response) => {
      response.body.reservations.forEach((reserva) => {
        cy.request({
          method: "DELETE",
          url: `/api/reservations/${reserva.id}`,
          headers: { Authorization: usuario.token },
        });
      });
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

  // Atalho para a ação mais repetida: reservar um livro (observação opcional)
  const reservar = (bookId, notes) =>
    chamar("POST", "/api/reservations", { bookId, notes });

  // Verifica a reserva e o efeito colateral dela: um exemplar disponível a menos
  it("Deve criar uma reserva e baixar um exemplar do estoque", () => {
    reservar(livros[0].id, "Reserva via Cypress").should((response) => {
      expect(response.status).to.equal(201);
      expect(response.body.reservation).to.include({
        bookId: livros[0].id,
        status: "active",
        notes: "Reserva via Cypress",
      });
    });
    cy.api({ method: "GET", url: `/api/books/${livros[0].id}` }).should(
      (response) => {
        expect(response.body.book.available_copies).to.equal(
          livros[0].available_copies - 1,
        );
      },
    );
  });

  // O caminho inverso: depois do cancelamento, o estoque volta ao valor original
  it("Deve cancelar uma reserva e devolver o exemplar ao estoque", () => {
    reservar(livros[0].id).then((response) => {
      chamar(
        "DELETE",
        `/api/reservations/${response.body.reservation.id}`,
      ).should((cancelamento) => {
        expect(cancelamento.status).to.equal(200);
        expect(cancelamento.body.message).to.equal(
          "Reserva cancelada com sucesso.",
        );
      });
    });
    cy.api({ method: "GET", url: `/api/books/${livros[0].id}` }).should(
      (response) => {
        expect(response.body.book.available_copies).to.equal(
          livros[0].available_copies,
        );
      },
    );
  });

  // O segundo cancelamento deve falhar; senão o estoque aumentaria indevidamente
  it("Não deve cancelar a mesma reserva duas vezes", () => {
    reservar(livros[0].id).then((response) => {
      const url = `/api/reservations/${response.body.reservation.id}`;
      chamar("DELETE", url);
      chamar("DELETE", url).should((cancelamento) => {
        expect(cancelamento.status).to.equal(400);
        expect(cancelamento.body.currentStatus).to.equal("cancelled");
      });
    });
  });

  // As canceladas nos testes anteriores não podem aparecer com o filtro "active"
  it("Deve listar somente as reservas ativas", () => {
    reservar(livros[0].id);
    cy.api({
      method: "GET",
      url: "/api/reservations",
      headers: { Authorization: usuario.token },
      qs: { status: "active" },
    }).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.reservations).to.have.length(1);
      expect(response.body.reservations[0]).to.include({
        title: livros[0].title,
        status: "active",
      });
    });
  });

  // O PUT recebe uma "action" que define o que será alterado na reserva
  it("Deve atualizar as observações da reserva", () => {
    reservar(livros[0].id, "Antes").then((response) => {
      chamar("PUT", `/api/reservations/${response.body.reservation.id}`, {
        action: "update_notes",
        notes: "Depois",
      }).should((atualizacao) => {
        expect(atualizacao.status).to.equal(200);
        expect(atualizacao.body.reservation).to.include({
          previousNotes: "Antes",
          newNotes: "Depois",
        });
      });
    });
  });

  // A primeira reserva prepara o cenário; a segunda é a que está sendo testada
  it("Não deve reservar o mesmo livro duas vezes", () => {
    reservar(livros[0].id);
    reservar(livros[0].id).should((response) => {
      expect(response.status).to.equal(400);
      expect(response.body.message).to.equal(
        "Você já possui uma reserva ativa para este livro.",
      );
    });
  });

  // Teste de limite: as 5 primeiras são aceitas e a 6ª é recusada
  it("Não deve permitir mais de 5 reservas simultâneas", () => {
    livros.slice(0, 5).forEach((livro) => {
      reservar(livro.id).should((response) => {
        expect(response.status).to.equal(201);
      });
    });
    reservar(livros[5].id).should((response) => {
      expect(response.status).to.equal(400);
      expect(response.body).to.include({ currentActive: 5, maxAllowed: 5 });
    });
  });

  // 999999 é um ID que não existe no acervo
  it("Não deve reservar livro inexistente", () => {
    reservar(999999).should((response) => {
      expect(response.status).to.equal(404);
      expect(response.body.message).to.equal("Livro não encontrado.");
    });
  });

  // Sem argumentos, bookId vai como undefined e não é enviado no body
  it("Não deve criar reserva sem informar o livro", () => {
    reservar().should((response) => {
      expect(response.status).to.equal(400);
      expect(response.body.field).to.equal("bookId");
    });
  });

  // Usa cy.api direto porque a função chamar() sempre envia o token
  it("Não deve criar reserva sem token", () => {
    cy.api({
      method: "POST",
      url: "/api/reservations",
      body: { bookId: livros[0].id },
      failOnStatusCode: false,
    }).should((response) => {
      expect(response.status).to.equal(401);
      expect(response.body.error).to.equal("MISSING_TOKEN");
    });
  });

  // Um usuário reserva e outro tenta cancelar. A API responde 404 em vez de 403,
  // sem revelar que a reserva existe
  it("Não deve cancelar reserva de outro usuário", () => {
    reservar(livros[0].id).then((response) => {
      const reservaId = response.body.reservation.id;
      cy.loginComo("comum").then((outroToken) => {
        cy.api({
          method: "DELETE",
          url: `/api/reservations/${reservaId}`,
          headers: { Authorization: outroToken },
          failOnStatusCode: false,
        }).should((cancelamento) => {
          expect(cancelamento.status).to.equal(404);
        });
      });
    });
  });

  // Fluxo completo: carrinho com 2 livros vira 2 reservas, e o carrinho é esvaziado
  it("Deve criar reservas a partir do carrinho e esvaziá-lo", () => {
    [livros[0], livros[1]].forEach((livro) => {
      chamar("POST", "/api/basket", { userId: usuario.id, bookId: livro.id });
    });
    chamar("POST", "/api/reservations/from-basket", {}).should((response) => {
      expect(response.status).to.equal(201);
      expect(response.body.reservationsCreated).to.have.length(2);
      expect(response.body.basketCleared).to.equal(true);
    });
    chamar("GET", `/api/basket/${usuario.id}`).should((response) => {
      expect(response.body.total).to.equal(0);
    });
  });

  // Sem itens no carrinho não há o que reservar
  it("Não deve criar reservas com o carrinho vazio", () => {
    chamar("POST", "/api/reservations/from-basket", {}).should((response) => {
      expect(response.status).to.equal(400);
      expect(response.body.basketInfo.totalItems).to.equal(0);
    });
  });
});
