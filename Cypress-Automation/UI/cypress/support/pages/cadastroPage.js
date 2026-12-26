class CadastroPage {
  // seletores
  campoNome() {
    return cy.get("#name");
  }
  campoEmail() {
    return cy.get("#email");
  }
  campoTelefone() {
    return cy.get("#phone");
  }
  campoSenha() {
    return cy.get("#password");
  }
  campoConfirmarSenha() {
    return cy.get("#confirm-password");
  }
  checkboxTermos() {
    return cy.get("#terms-agreement");
  }
  botaoCadastrar() {
    return cy.get("#register-btn");
  }

  // metodos
  visitarPaginaCadastro() {
    cy.visit("register.html");
  }
  preencherCadastro(nome, email, telefone, senha) {
    this.campoNome().type(nome);
    this.campoEmail().type(email);
    this.campoTelefone().type(telefone);
    this.campoSenha().type(senha);
    this.campoConfirmarSenha().type(senha);
    this.checkboxTermos().check();
    this.botaoCadastrar().click();
  }
}
export default new CadastroPage();
