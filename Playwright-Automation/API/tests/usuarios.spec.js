// @ts-check
// test: cria os testes. expect: faz as validações.
import { test, expect } from "@playwright/test";

// Token de acesso, preenchido no beforeAll e usado em todos os testes.
let token = "";

// PREPARAÇÃO: roda antes dos testes e faz login para obter o token.
// O endereço base (http://localhost:3000/api/) vem do playwright.config.js.
test.beforeAll(async ({ request }) => {
  const response = await request.post("login", {
    // Credenciais lidas do arquivo .env, para não expor a senha no código.
    data: {
      email: process.env.API_USER,
      password: process.env.API_PASSWORD,
    },
  });

  // Se o login falhar, para aqui: sem token, nenhum teste funcionaria.
  expect(response.status()).toBe(200);
  token = (await response.json()).token; // já vem com "Bearer "
});

// ID do usuário criado durante um teste. O afterEach usa para apagá-lo.
/** @type {number | undefined} */
let idCriado;

// limpeza: remove o usuário criado, mesmo se o teste falhar
test.afterEach(async ({ request }) => {
  // Se o teste não criou usuário, não há nada para apagar.
  if (!idCriado) return;

  // Guarda o ID e zera a variável, para não afetar o próximo teste.
  const id = idCriado;
  idCriado = undefined;
  const remocao = await request.delete(`users/${id}`, {
    headers: { Authorization: token },
  });
  expect(remocao.status()).toBe(200);
});

// GRUPO 1: consultas (GET)
test.describe("Funcionalidade: Gestão de usuário", () => {
  // Cenário: o administrador lista todos os usuários.
  test("Deve listar usuários com sucesso", async ({ request }) => {
    // Envia o GET com o token no cabeçalho. Sem ele, a API responde 401.
    const response = await request.get("users", {
      headers: { Authorization: token },
    });

    // 200 = requisição atendida com sucesso.
    expect(response.status()).toBe(200);

    // Converte a resposta de JSON para objeto JavaScript.
    const body = await response.json();
    // Valida que veio uma lista com pelo menos um usuário.
    expect(Array.isArray(body.users)).toBe(true);
    expect(body.users.length).toBeGreaterThan(0);
    // Valida o primeiro usuário: tem email e não expõe a senha.
    expect(body.users[0]).toHaveProperty("email");
    expect(body.users[0]).not.toHaveProperty("password");
  });

  // Cenário: buscar um único usuário pelo ID.
  test("Deve listar usuário pelo ID", async ({ request }) => {
    // cria um usuário só para este teste
    const novoUsuario = {
      name: "teste api",
      // Date.now() gera um email diferente a cada execução.
      email: `buscar${Date.now()}@teste.com`,
      password: "pwd123",
    };
    const cadastro = await request.post("users", {
      headers: { Authorization: token },
      data: novoUsuario,
    });
    const criado = await cadastro.json();
    // Guarda o ID antes de validar: se algo falhar, o afterEach ainda limpa.
    // O "?." evita erro caso a resposta não traga "user".
    idCriado = criado.user?.id;
    // 201 = criado com sucesso.
    expect(cadastro.status()).toBe(201);

    // Busca o usuário que acabou de ser criado.
    const response = await request.get(`users/${idCriado}`, {
      headers: { Authorization: token },
    });
    expect(response.status()).toBe(200);

    const body = await response.json();
    // Aqui o usuário vem direto no body, e não em body.users.
    // Valida que a API devolveu exatamente o usuário cadastrado.
    expect(body.id).toBe(idCriado);
    expect(body.name).toBe(novoUsuario.name);
    expect(body.email).toBe(novoUsuario.email);
    expect(body).not.toHaveProperty("password");
  });

  // Cenário negativo: buscar um ID que não existe.
  test("Deve retornar 404 para usuário inexistente", async ({ request }) => {
    const response = await request.get("users/999999", {
      headers: { Authorization: token },
    });

    // 404 = não encontrado.
    expect(response.status()).toBe(404);

    const body = await response.json();
    // Deve vir uma mensagem de erro, sem dados de usuário.
    expect(body).toHaveProperty("message");
    expect(body).not.toHaveProperty("email");
  });

  // Cenário: usar parâmetros para paginar a lista.
  test("Deve listar usuários com parâmetros", async ({ request }) => {
    const response = await request.get("users", {
      headers: { Authorization: token },
      // Vira users?page=1&limit=1 (primeira página, um usuário por página).
      params: { page: 1, limit: 1 },
    });
    expect(response.status()).toBe(200);

    const body = await response.json();
    // Valida que a API respeitou o limite e a página pedidos.
    expect(body.users).toHaveLength(1);
    expect(body.pagination.currentPage).toBe(1);
    expect(body.pagination.limit).toBe(1);
  });
});

// GRUPO 2: cadastro (POST), atualização (PUT) e exclusão (DELETE)
test.describe("POST, PUT e DELETE - Teste de API - Gestão de Usuários", () => {
  // Cenário: cadastrar um usuário com dados válidos.
  test("Deve cadastrar um usuário com sucesso", async ({ request }) => {
    const novoUsuario = {
      name: "teste api",
      // Date.now() gera um email diferente a cada execução.
      email: `teste${Date.now()}@teste.com`,
      password: "pwd123",
    };

    // Envia os dados do novo usuário no corpo da requisição (data).
    const response = await request.post("users", {
      headers: { Authorization: token },
      data: novoUsuario,
    });
    const body = await response.json();
    // Guarda o ID antes de validar, para o afterEach apagar o usuário.
    idCriado = body.user?.id;

    // 201 = criado. Valida também a mensagem e os dados devolvidos.
    expect(response.status()).toBe(201);
    expect(body.message).toBe("Usuário criado com sucesso.");
    expect(body.user.name).toBe(novoUsuario.name);
    expect(body.user.email).toBe(novoUsuario.email);
  });

  // Cenário negativo: cadastrar com um email que já está em uso.
  test("Não deve cadastrar usuário com email já existente", async ({ request }) => {
    const response = await request.post("users", {
      headers: { Authorization: token },
      data: {
        name: "teste api",
        email: process.env.API_USER, // email que já existe
        password: "pwd123",
      },
    });
    // 400 = a API recusou os dados enviados.
    expect(response.status()).toBe(400);

    const body = await response.json();
    // Valida o texto exato do erro e qual email causou o conflito.
    expect(body.message).toBe("Email já está sendo usado por outro usuário.");
    expect(body.conflictingEmail).toBe(process.env.API_USER);
  });

  // Cenário negativo: cadastrar com um email em formato inválido.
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

    // Valida que o cadastro foi recusado pelo motivo certo.
    expect(response.status()).toBe(400);
    expect(body.message).toBe("Formato de email inválido.");
  });

  // Cenário: alterar o nome de um usuário existente.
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

    // Envia só o campo que muda. Os outros são opcionais na atualização.
    const response = await request.put(`users/${idCriado}`, {
      headers: { Authorization: token },
      data: { name: "teste api atualizado" },
    });
    expect(response.status()).toBe(200);

    const body = await response.json();
    // Valida a mensagem, se é o mesmo usuário e se o nome mudou.
    expect(body.message).toBe("Usuário atualizado com sucesso.");
    expect(body.user.id).toBe(idCriado);
    expect(body.user.name).toBe("teste api atualizado");
  });

  // Cenário: excluir um usuário e confirmar que ele deixou de existir.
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

    // Copia o ID, porque idCriado será zerado depois da exclusão.
    const id = idCriado;
    const response = await request.delete(`users/${id}`, {
      headers: { Authorization: token },
    });
    expect(response.status()).toBe(200);
    idCriado = undefined; // já foi excluído, o afterEach não precisa apagar

    const body = await response.json();
    // Valida a mensagem e se o usuário removido foi o certo.
    expect(body.message).toBe("Usuário removido com sucesso.");
    expect(body.removedUser.id).toBe(id);

    // confirma que o usuário não existe mais
    const busca = await request.get(`users/${id}`, {
      headers: { Authorization: token },
    });
    expect(busca.status()).toBe(404);
  });
});
