/// <reference types="cypress" />

// Cenários escolhidos no experimento de testes com IA.
// Código escrito por IA (Claude), para revisão de Jason Alves da Silva.

const codigoUnico = () => `${Date.now()}${Cypress._.random(1000, 9999)}`;

const loginPelaApi = (email, password) =>
  cy.request("POST", "/api/login", { email, password }).its("body");

const criarUsuario = () => {
  const usuario = {
    name: "Leitor de Teste",
    email: `leitor${codigoUnico()}@teste.com`,
    password: "Teste@123",
  };
  cy.request("POST", "/api/users", usuario);
  return loginPelaApi(usuario.email, usuario.password);
};

const criarLivro = (exemplares) =>
  cy.fixture("usuarios").then(({ admin }) =>
    loginPelaApi(admin.email, admin.senha).then(({ token }) =>
      cy
        .request({
          method: "POST",
          url: "/api/books",
          headers: { Authorization: token },
          body: {
            title: `Livro de teste ${codigoUnico()}`,
            author: "Autor de teste",
            total_copies: exemplares,
          },
        })
        .its("body.book"),
    ),
  );

const reservarPelaApi = (usuario, livro) =>
  cy.request({
    method: "POST",
    url: "/api/reservations",
    headers: { Authorization: usuario.token },
    body: { bookId: livro.id },
  });

const conferirReservasAtivas = (usuario, livro, quantidade) =>
  cy
    .request({
      url: "/api/reservations?status=active",
      headers: { Authorization: usuario.token },
    })
    .then(({ body }) => {
      const doLivro = body.reservations.filter((r) => r.title === livro.title);
      expect(doLivro, "reservas ativas do livro").to.have.length(quantidade);
    });

const colocarNaCesta = (usuario, livro) => {
  cy.visit(`/book-details.html?id=${livro.id}`, {
    onBeforeLoad(win) {
      win.localStorage.setItem("authToken", usuario.token);
      win.localStorage.setItem("userId", usuario.id);
      win.localStorage.setItem("userName", usuario.name);
      win.localStorage.setItem("isAdmin", "false");
    },
  });
  cy.get("#book-title").should("have.text", livro.title);
  cy.get("#add-to-cart-btn").click();
  cy.get("#cart-count").should("have.text", "1");
};

const confirmarReserva = (livro, statusEsperado) => {
  cy.intercept("POST", "/api/reservations").as("reserva");
  cy.visit("/checkout.html");
  cy.get("#books-confirmation").should("contain.text", livro.title);
  cy.get("#terms-agreement").check();
  cy.get("#confirm-reservations-btn").click();
  cy.wait("@reserva")
    .its("response.statusCode")
    .should("eq", statusEsperado);
};

// A mesma caixa mostra outros avisos; por isso o texto precisa falar da reserva.
const conferirAvisoDeRecusa = () => {
  cy.get("#alert-container")
    .should("be.visible")
    .invoke("text")
    .should("match", /reserva/i);
  cy.get("#success-confirmation").should("not.be.visible");
};

describe("Funcionalidade: Reserva de Livros", () => {
  it("IA-01: Deve reservar um livro disponível", () => {
    criarUsuario().then((usuario) => {
      criarLivro(1).then((livro) => {
        colocarNaCesta(usuario, livro);
        confirmarReserva(livro, 201);

        cy.contains("Reservas Confirmadas!").should("be.visible");
        conferirReservasAtivas(usuario, livro, 1);
      });
    });
  });

  it("H-04: Deve avisar quando o livro fica indisponível", () => {
    criarUsuario().then((usuario) => {
      criarUsuario().then((outroUsuario) => {
        criarLivro(1).then((livro) => {
          colocarNaCesta(usuario, livro);
          // Outra pessoa reserva o último exemplar antes da confirmação.
          reservarPelaApi(outroUsuario, livro);
          confirmarReserva(livro, 400);

          conferirReservasAtivas(usuario, livro, 0);
          conferirAvisoDeRecusa();
        });
      });
    });
  });

  it("IA-04: Deve avisar quando o livro já foi reservado", () => {
    criarUsuario().then((usuario) => {
      criarLivro(2).then((livro) => {
        reservarPelaApi(usuario, livro);
        colocarNaCesta(usuario, livro);
        confirmarReserva(livro, 400);

        conferirReservasAtivas(usuario, livro, 1);
        conferirAvisoDeRecusa();
      });
    });
  });
});
