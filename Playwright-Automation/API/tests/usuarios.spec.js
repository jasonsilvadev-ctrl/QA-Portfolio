// @ts-check
import { test, expect } from "@playwright/test";

let token = "";

test.beforeAll(async ({ request }) => {
  const response = await request.post("login", {
    data: {
      email: process.env.API_USER,
      password: process.env.API_PASSWORD,
    },
  });

  expect(response.status()).toBe(200);
  token = (await response.json()).token; // já vem com "Bearer "
});

/** @type {number | undefined} */
let idCriado;

// limpeza: remove o usuário criado, mesmo se o teste falhar
test.afterEach(async ({ request }) => {
  if (!idCriado) return;

  const id = idCriado;
  idCriado = undefined;
  const remocao = await request.delete(`users/${id}`, {
    headers: { Authorization: token },
  });
  expect(remocao.status()).toBe(200);
});

test.describe("Funcionalidade: Gestão de usuário", () => {
  test("Deve listar usuários com sucesso", async ({ request }) => {
    const response = await request.get("users", {
      headers: { Authorization: token },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(Array.isArray(body.users)).toBe(true);
    expect(body.users.length).toBeGreaterThan(0);
    expect(body.users[0]).toHaveProperty("email");
    expect(body.users[0]).not.toHaveProperty("password");
  });

  test("Deve listar usuário pelo ID", async ({ request }) => {
    // cria um usuário só para este teste
    const novoUsuario = {
      name: "teste api",
      email: `buscar${Date.now()}@teste.com`,
      password: "pwd123",
    };
    const cadastro = await request.post("users", {
      headers: { Authorization: token },
      data: novoUsuario,
    });
    const criado = await cadastro.json();
    idCriado = criado.user?.id;
    expect(cadastro.status()).toBe(201);

    const response = await request.get(`users/${idCriado}`, {
      headers: { Authorization: token },
    });
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.id).toBe(idCriado);
    expect(body.name).toBe(novoUsuario.name);
    expect(body.email).toBe(novoUsuario.email);
    expect(body).not.toHaveProperty("password");
  });

  test("Deve retornar 404 para usuário inexistente", async ({ request }) => {
    const response = await request.get("users/999999", {
      headers: { Authorization: token },
    });

    expect(response.status()).toBe(404);

    const body = await response.json();
    expect(body).toHaveProperty("message");
    expect(body).not.toHaveProperty("email");
  });

  test("Deve listar usuários com parâmetros", async ({ request }) => {
    const response = await request.get("users", {
      headers: { Authorization: token },
      params: { page: 1, limit: 1 },
    });
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.users).toHaveLength(1);
    expect(body.pagination.currentPage).toBe(1);
    expect(body.pagination.limit).toBe(1);
  });
});

test.describe("POST, PUT e DELETE - Teste de API - Gestão de Usuários", () => {
  test("Deve cadastrar um usuário com sucesso", async ({ request }) => {
    const novoUsuario = {
      name: "teste api",
      email: `teste${Date.now()}@teste.com`,
      password: "pwd123",
    };

    const response = await request.post("users", {
      headers: { Authorization: token },
      data: novoUsuario,
    });
    const body = await response.json();
    idCriado = body.user?.id;

    expect(response.status()).toBe(201);
    expect(body.message).toBe("Usuário criado com sucesso.");
    expect(body.user.name).toBe(novoUsuario.name);
    expect(body.user.email).toBe(novoUsuario.email);
  });

  test("Não deve cadastrar usuário com email já existente", async ({ request }) => {
    const response = await request.post("users", {
      headers: { Authorization: token },
      data: {
        name: "teste api",
        email: process.env.API_USER, // email que já existe
        password: "pwd123",
      },
    });
    expect(response.status()).toBe(400);

    const body = await response.json();
    expect(body.message).toBe("Email já está sendo usado por outro usuário.");
    expect(body.conflictingEmail).toBe(process.env.API_USER);
  });

  test("Deve validar um usuário com email inválido", async ({ request }) => {
    const response = await request.post("users", {
      headers: { Authorization: token },
      data: {
        name: "teste api",
        email: "teste.com", // sem @
        password: "pwd123",
      },
    });
    const body = await response.json();
    idCriado = body.user?.id; // só existe se a API aceitar o email por engano

    expect(response.status()).toBe(400);
    expect(body.message).toBe("Formato de email inválido.");
  });

  test("Deve atualizar usuário com sucesso", async ({ request }) => {
    // cria um usuário só para este teste
    const cadastro = await request.post("users", {
      headers: { Authorization: token },
      data: {
        name: "teste api",
        email: `atualizar${Date.now()}@teste.com`,
        password: "pwd123",
      },
    });
    const criado = await cadastro.json();
    idCriado = criado.user?.id;
    expect(cadastro.status()).toBe(201);

    const response = await request.put(`users/${idCriado}`, {
      headers: { Authorization: token },
      data: { name: "teste api atualizado" },
    });
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.message).toBe("Usuário atualizado com sucesso.");
    expect(body.user.id).toBe(idCriado);
    expect(body.user.name).toBe("teste api atualizado");
  });

  test("Deve excluir usuário com sucesso", async ({ request }) => {
    // cria um usuário só para este teste
    const cadastro = await request.post("users", {
      headers: { Authorization: token },
      data: {
        name: "teste api",
        email: `excluir${Date.now()}@teste.com`,
        password: "pwd123",
      },
    });
    const criado = await cadastro.json();
    idCriado = criado.user?.id;
    expect(cadastro.status()).toBe(201);

    const id = idCriado;
    const response = await request.delete(`users/${id}`, {
      headers: { Authorization: token },
    });
    expect(response.status()).toBe(200);
    idCriado = undefined; // já foi excluído, o afterEach não precisa apagar

    const body = await response.json();
    expect(body.message).toBe("Usuário removido com sucesso.");
    expect(body.removedUser.id).toBe(id);

    // confirma que o usuário não existe mais
    const busca = await request.get(`users/${id}`, {
      headers: { Authorization: token },
    });
    expect(busca.status()).toBe(404);
  });
});
