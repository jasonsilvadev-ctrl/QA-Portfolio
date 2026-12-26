// @ts-check
import { test, expect } from '@playwright/test';
import { fakerPT_BR as faker } from '@faker-js/faker';
import { cadastro } from '../support/cadastro.js';
import usuarios from '../fixtures/usuarios.json' with { type: 'json' };
test.describe('Funcionalidade: Cadastro no Hub de Leitura', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/register.html');
  });

  test('Deve fazer o cadastro com sucesso', async ({ page }) => {
    const nome = faker.person.fullName();
    const email = faker.internet.email().toLowerCase();
    const telefone = `11${faker.string.numeric(9)}`;
    const senha = `@${faker.internet.password({ length: 8 })}1a`;

    await page.locator('#name').fill(nome);
    await page.locator('#email').fill(email);
    await page.locator('#phone').fill(telefone);
    await page.locator('#password').fill(senha);
    await page.locator('#confirm-password').fill(senha);
    await page.locator('#terms-agreement').check();

    await page.locator('#register-btn').click();

    await expect(page).toHaveURL(/dashboard\.html/);
    await expect(page.locator('#user-name')).toContainText(nome);
  });
  test('Deve fazer o cadastro com fixture', async ({ page }) => {
    const { nome, email, telefone, senha } = usuarios.cadastro;
    // e-mail único a cada execução, para não falhar por usuário já cadastrado
    const emailUnico = email.replace('@', `+${Date.now()}@`);

    await cadastro(page, nome, emailUnico, telefone, senha);
  });
});
