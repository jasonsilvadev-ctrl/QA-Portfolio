import { expect } from '@playwright/test';

export async function login(page, email, senha) {
    await page.goto('login.html');
    await page.locator('#email').fill(email);
    await page.locator('#password').fill(senha);
    await page.locator('#login-btn').click();
    await page.locator('.modal-footer > .btn').click();
    await expect(page).toHaveURL(/dashboard/);
}
