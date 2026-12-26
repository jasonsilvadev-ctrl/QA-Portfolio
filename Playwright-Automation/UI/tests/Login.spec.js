import { test, expect } from '@playwright/test';
import { login } from '../support/login.js';
import { LoginPage } from '../pages/loginPage.js';

test('Deve fazer o login', async ({ page }) => {
    await login(page, 'admin@biblioteca.com', 'admin123');
    await expect(page.getByRole('heading', { name: 'Painel Administrativo' })).toBeVisible();
});

test('Deve fazer login com Page Object', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.abrir();
    await loginPage.entrar('admin@biblioteca.com', 'admin123');
    await expect(page).toHaveURL(/dashboard/);
    await expect(page.getByRole('heading', { name: 'Painel Administrativo' })).toBeVisible();
});
