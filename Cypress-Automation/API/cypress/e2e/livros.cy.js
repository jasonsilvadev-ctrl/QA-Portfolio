/// <reference types="cypress"/>
// Testes de /api/books, divididos em dois blocos:
// 1. Catálogo: consultas públicas, que não exigem token
// 2. Gestão: cadastro, edição e exclusão, permitidos só para administradores
//
// Bloco 1: consultas públicas
describe("Teste de API - Catálogo de livros", () => {
  // Pede a página 2 com 3 itens: a API deve pular os 3 primeiros (offset 3)
  it("Deve paginar a listagem de livros", () => {
    cy.api({
      method: "GET",
      url: "/api/books",
      qs: { page: 2, limit: 3 },
    }).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.books).to.have.length(3);
      expect(response.body.pagination).to.include({
        currentPage: 2,
        limit: 3,
        offset: 3,
        hasPrev: true,
      });
    });
  });

  // Verifica que há resultados e que TODOS são do autor pedido
  it("Deve buscar livros por autor", () => {
    cy.api({
      method: "GET",
      url: "/api/books",
      qs: { author: "George Orwell" },
    }).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.books).to.not.be.empty;
      response.body.books.forEach((livro) => {
        expect(livro.author).to.equal("George Orwell");
      });
    });
  });

  // Mesma ideia: nenhum livro de outra categoria pode aparecer
  it("Deve filtrar livros por categoria", () => {
    cy.api({
      method: "GET",
      url: "/api/books",
      qs: { category: "Ficção" },
    }).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.books).to.not.be.empty;
      response.body.books.forEach((livro) => {
        expect(livro.category).to.equal("Ficção");
      });
    });
  });

  // Compara a ordem recebida com uma cópia da lista ordenada pelo próprio teste
  it("Deve ordenar livros por número de páginas decrescente", () => {
    cy.api({
      method: "GET",
      url: "/api/books",
      qs: { orderBy: "pages", order: "desc", limit: 100 },
    }).should((response) => {
      expect(response.status).to.equal(200);
      const paginas = response.body.books.map((livro) => livro.pages);
      expect(paginas).to.deep.equal([...paginas].sort((a, b) => b - a));
    });
  });

  // Busca sem resultado não é erro: a resposta é 200 com lista vazia
  it("Deve retornar lista vazia quando a busca não encontra livros", () => {
    cy.api({
      method: "GET",
      url: "/api/books",
      qs: { search: "livro-que-nao-existe-xyz" },
    }).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.books).to.be.an("array").that.is.empty;
      expect(response.body.pagination.total).to.equal(0);
    });
  });

  // Confere o total e a estrutura (nomes dos campos) de uma categoria
  it("Deve listar as categorias", () => {
    cy.api({ method: "GET", url: "/api/books/categories" }).should(
      (response) => {
        expect(response.status).to.equal(200);
        expect(response.body.categories).to.not.be.empty;
        expect(response.body.total).to.equal(response.body.categories.length);
        expect(response.body.categories[0]).to.have.all.keys(
          "name",
          "bookCount",
          "availableBooks",
        );
      },
    );
  });

  // O campo total deve bater com a quantidade de autores retornada
  it("Deve listar os autores", () => {
    cy.api({ method: "GET", url: "/api/books/authors" }).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.authors).to.not.be.empty;
      expect(response.body.total).to.equal(response.body.authors.length);
    });
  });

  // 404 = o ID é válido, mas não existe livro com ele
  it("Deve retornar 404 para livro inexistente", () => {
    cy.api({
      method: "GET",
      url: "/api/books/999999",
      failOnStatusCode: false,
    }).should((response) => {
      expect(response.status).to.equal(404);
      expect(response.body.message).to.equal("Livro não encontrado.");
    });
  });

  // 400 = o ID nem é um número
  it("Deve retornar 400 para ID de livro inválido", () => {
    cy.api({
      method: "GET",
      url: "/api/books/abc",
      failOnStatusCode: false,
    }).should((response) => {
      expect(response.status).to.equal(400);
      expect(response.body.message).to.equal("ID do livro inválido.");
    });
  });
});

// Bloco 2: operações que alteram o catálogo
describe("Teste de API - Gestão de livros", () => {
  // Variáveis compartilhadas pelos testes deste bloco, preenchidas nos hooks abaixo
  let tokenAdmin;
  let tokenComum;
  let livro;
  let livroId;

  // Roda uma vez: obtém um token de cada perfil para testar as permissões
  before(() => {
    cy.loginComo("admin").then((token) => {
      tokenAdmin = token;
    });
    cy.loginComo("comum").then((token) => {
      tokenComum = token;
    });
  });

  // Cada teste recebe um livro próprio, apagado no final
  beforeEach(() => {
    livro = {
      // Date.now() deixa o título único, evitando conflito entre execuções
      title: `Livro Cypress ${Date.now()}`,
      author: "Autor Cypress",
      category: "Testes",
      pages: 150,
      total_copies: 3,
    };
    cy.request({
      method: "POST",
      url: "/api/books",
      headers: { Authorization: tokenAdmin },
      body: livro,
    }).then((response) => {
      livroId = response.body.book.id;
    });
  });

  // Limpeza após cada teste. failOnStatusCode: false porque o teste de
  // exclusão já apagou o livro, e aqui a resposta será 404.
  afterEach(() => {
    cy.request({
      method: "DELETE",
      url: `/api/books/${livroId}`,
      headers: { Authorization: tokenAdmin },
      failOnStatusCode: false,
    });
  });

  // Função auxiliar: recebe os headers para testar com e sem token
  const cadastrarLivro = (body, headers) =>
    cy.api({
      method: "POST",
      url: "/api/books",
      headers,
      body,
      failOnStatusCode: false,
    });

  // Cadastra, consulta para provar que foi salvo e apaga o livro extra no final
  it("Deve cadastrar um livro e encontrá-lo por ID", () => {
    const novoLivro = { ...livro, title: `${livro.title} - novo` };
    cadastrarLivro(novoLivro, { Authorization: tokenAdmin }).then(
      (response) => {
        expect(response.status).to.equal(201);
        expect(response.body.message).to.equal("Livro criado com sucesso.");
        const novoId = response.body.book.id;

        cy.api({ method: "GET", url: `/api/books/${novoId}` }).should(
          (consulta) => {
            expect(consulta.status).to.equal(200);
            expect(consulta.body.book).to.include(novoLivro);
            expect(consulta.body.availability.available_copies).to.equal(3);
          },
        );
        cy.request({
          method: "DELETE",
          url: `/api/books/${novoId}`,
          headers: { Authorization: tokenAdmin },
        });
      },
    );
  });

  // O livro já foi criado no beforeEach, então este cadastro é uma duplicata
  it("Não deve cadastrar livro com título e autor repetidos", () => {
    cadastrarLivro(livro, { Authorization: tokenAdmin }).should((response) => {
      expect(response.status).to.equal(400);
      expect(response.body.message).to.equal(
        "Já existe um livro com este título e autor.",
      );
      expect(response.body.existingBook.id).to.equal(livroId);
    });
  });

  // O campo "field" da resposta indica qual campo causou o erro
  it("Não deve cadastrar livro sem título", () => {
    cadastrarLivro(
      { author: "Autor Cypress" },
      { Authorization: tokenAdmin },
    ).should((response) => {
      expect(response.status).to.equal(400);
      expect(response.body.field).to.equal("title");
    });
  });

  // Formatos aceitos pela API: Físico, Digital e Audiobook
  it("Não deve cadastrar livro com formato inválido", () => {
    cadastrarLivro(
      { ...livro, title: `${livro.title} - formato`, format: "Pergaminho" },
      { Authorization: tokenAdmin },
    ).should((response) => {
      expect(response.status).to.equal(400);
      expect(response.body.field).to.equal("format");
    });
  });

  // 401 = a API não sabe quem está chamando (sem autenticação)
  it("Não deve cadastrar livro sem token", () => {
    cadastrarLivro(livro).should((response) => {
      expect(response.status).to.equal(401);
      expect(response.body.error).to.equal("MISSING_TOKEN");
    });
  });

  // 403 = a API sabe quem é, mas o perfil não tem permissão
  it("Não deve cadastrar livro como usuário comum", () => {
    cadastrarLivro(livro, { Authorization: tokenComum }).should((response) => {
      expect(response.status).to.equal(403);
      expect(response.body.error).to.equal("ADMIN_REQUIRED");
    });
  });

  // Atualiza e depois consulta, para confirmar que a mudança foi gravada
  it("Deve atualizar um livro", () => {
    cy.api({
      method: "PUT",
      url: `/api/books/${livroId}`,
      headers: { Authorization: tokenAdmin },
      body: { ...livro, pages: 321, category: "Testes atualizados" },
    }).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.message).to.equal("Livro atualizado com sucesso.");
    });
    cy.api({ method: "GET", url: `/api/books/${livroId}` }).should(
      (response) => {
        expect(response.body.book.pages).to.equal(321);
        expect(response.body.book.category).to.equal("Testes atualizados");
      },
    );
  });

  // Exclui e depois consulta: o livro não pode mais ser encontrado (404)
  it("Deve excluir um livro", () => {
    cy.api({
      method: "DELETE",
      url: `/api/books/${livroId}`,
      headers: { Authorization: tokenAdmin },
    }).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body.deletedBook.title).to.equal(livro.title);
    });
    cy.api({
      method: "GET",
      url: `/api/books/${livroId}`,
      failOnStatusCode: false,
    }).should((response) => {
      expect(response.status).to.equal(404);
    });
  });

  // Além do 403, confirma que o livro continua existindo
  it("Não deve excluir livro como usuário comum", () => {
    cy.api({
      method: "DELETE",
      url: `/api/books/${livroId}`,
      headers: { Authorization: tokenComum },
      failOnStatusCode: false,
    }).should((response) => {
      expect(response.status).to.equal(403);
    });
    cy.api({ method: "GET", url: `/api/books/${livroId}` }).should(
      (response) => {
        expect(response.status).to.equal(200);
      },
    );
  });
});
