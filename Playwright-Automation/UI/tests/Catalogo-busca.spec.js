import { test, expect } from "@playwright/test";
import livros from '../fixtures/livros.json' with { type: 'json' };

test.describe("Funcionalidade: Catálogo de Livros busca", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/catalog.html");
  });

  for (const livro of livros) {
    test(`Deve buscar o livro ${livro}`, async ({ page }) => {
      await page.locator('#search-input').fill(livro);
      await expect(page.locator('.card-title', { hasText: livro }).first()).toBeVisible();
    });
  }
});
