// @ts-check
import { test, expect } from '@playwright/test';

test.describe('Funcionalidade: Catálogo de Livros', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/catalog.html');
  });

  test('Deve exibir o catálogo de livros', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Conheça Nosso Acervo' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Adicionar à Cesta' }).first()).toBeVisible();
  });

  test('Deve adicionar um livro à cesta', async ({ page }) => {
    await page.getByRole('button', { name: 'Adicionar à Cesta' }).first().click();

    await expect(page.locator('#cart-count')).toHaveText('1');
  });

  test('Deve adicionar vários livros à cesta', async ({ page }) => {
    const botoes = page.getByRole('button', { name: 'Adicionar à Cesta' });

    await botoes.nth(0).click();
    await botoes.nth(1).click();
    await botoes.nth(2).click();

    await expect(page.locator('#cart-count')).toHaveText('3');
  });

  test('Deve abrir os detalhes do primeiro livro', async ({ page }) => {
    await page.getByRole('button', { name: 'Ver Detalhes' }).first().click();

    await expect(page).toHaveURL(/book-details\.html\?id=\d+/);
  });

  test('Deve abrir os detalhes do último livro', async ({ page }) => {
    await page.getByRole('button', { name: 'Ver Detalhes' }).last().click();

    await expect(page).toHaveURL(/book-details\.html\?id=\d+/);
  });
});
