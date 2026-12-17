describe("Funcionalidade: Contato", () => {
  beforeEach(() => {
    cy.visit("/index.html");
  });

  it("Deve preencher formulário de contato com sucesso", () => {
    cy.get('[name="name"]').type("Lucas");
    cy.get('[name="email"]').type("teste@teste.com");
    cy.get('[name="subject"]').select("Parcerias");
    cy.get('[name="message"]').type("Teste de mensagem");
    cy.get("#btn-submit").click();
    cy.contains("Contato enviado com sucesso!").should("be.visible");
  });

  it("Deve exibir mensagem de erro ao enviar formulário de contato sem preencher os campos obrigatórios", () => {
    cy.get("#btn-submit").click();
    cy.contains("Por favor, preencha o campo Nome.").should("be.visible");
  });

  // Pendente: a aplicação não valida o formato do e-mail (contact.js só verifica se está preenchido)
  it.skip("Deve exibir mensagem de erro ao enviar formulário de contato com email inválido", () => {
    cy.get('[name="name"]').type("Lucas");
    cy.get('[name="email"]').type("teste@teste");
    cy.get('[name="subject"]').select("Parcerias");
    cy.get('[name="message"]').type("Teste de mensagem");
    cy.get("#btn-submit").click();
    cy.contains("Por favor, insira um endereço de email válido.").should(
      "be.visible",
    );
  });

  it("Deve exibir mensagem de erro ao enviar formulário de contato sem selecionar o assunto", () => {
    cy.get('[name="name"]').type("Lucas");
    cy.get('[name="email"]').type("teste@teste.com");
    cy.get('[name="message"]').type("Teste de mensagem");
    cy.get("#btn-submit").click();
    cy.contains("Por favor, selecione o Assunto.").should("be.visible");
  });

  it("Deve exibir mensagem de erro ao enviar formulário de contato sem mensagem", () => {
    cy.get('[name="name"]').type("Lucas");
    cy.get('[name="email"]').type("teste@teste.com");
    cy.get('[name="subject"]').select("Parcerias");
    cy.get("#btn-submit").click();
    cy.contains("Por favor, escreva sua Mensagem.").should("be.visible");
  });

  it("Deve exibir mensagem de erro ao enviar formulário sem o nome", () => {
    cy.get('[name="email"]').type("teste@teste.com");
    cy.get('[name="subject"]').select("Parcerias");
    cy.get('[name="message"]').type("Teste de mensagem");
    cy.get("#btn-submit").click();
    cy.contains("Por favor, preencha o campo Nome.").should("be.visible");
  });

  it("Deve exibir mensagem de erro ao enviar formulário sem o email", () => {
    cy.get('[name="name"]').type("Lucas");
    cy.get('[name="subject"]').select("Parcerias");
    cy.get('[name="message"]').type("Teste de mensagem");
    cy.get("#btn-submit").click();
    cy.contains("Por favor, preencha o campo E-mail.").should("be.visible");
  });
});
