import { expect } from "@playwright/test";

export async function cadastro(page, name, email, phone, password, confirmPassword = password) {
    await page.goto('/register.html');
    await page.locator('#name').fill(name);
    await page.locator('#email').fill(email);
    await page.locator('#phone').fill(phone);
    await page.locator('#password').fill(password);
    await page.locator('#confirm-password').fill(confirmPassword);
    await page.locator('#terms-agreement').check();
    await page.locator('#register-btn').click();
    await expect(page).toHaveURL(/dashboard\.html/);
    await expect(page.locator('#user-name')).toContainText(name);
}
