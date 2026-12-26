import { expect } from "@playwright/test";

export class LoginPage {
  constructor(page) {
    this.page = page;

    // elementos da tela
    this.email = page.locator("#email");
    this.password = page.locator("#password");
    this.botao = page.locator("#login-btn");
    this.botaoModal = page.locator(".modal-footer > .btn");
  }

  // ações do usuário
  async abrir() {
    await this.page.goto("login.html");
  }

  async entrar(email, password) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.botao.click();
    await this.botaoModal.click();
  }

  // comando completo: abre, entra e confirma
  async login(email, password) {
    await this.abrir();
    await this.entrar(email, password);
    await expect(this.page).toHaveURL(/dashboard/);
  }
}
