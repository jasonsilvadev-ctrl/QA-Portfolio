// @ts-check
import { test, expect } from '@playwright/test';
import { fakerPT_BR as faker } from '@faker-js/faker';

test('Deve solicitar contato com sucesso', async ({ page }) => {
  const dados = {
    nome: faker.person.fullName(),
    email: faker.internet.email().toLowerCase(),
    mensagem: faker.lorem.sentence(),
  };

  await page.goto('/index.html');

  await page.getByRole('heading', { name: 'Entre em Contato' }).scrollIntoViewIfNeeded();

  const nome = page.getByRole('textbox', { name: 'Seu nome completo' });
  await nome.fill(dados.nome);
  await expect(nome).toHaveValue(dados.nome);

  const email = page.getByRole('textbox', { name: 'Seu e-mail' });
  await email.fill(dados.email);
  await expect(email).toHaveValue(dados.email);

  const assunto = page.locator('#subject');
  await assunto.selectOption('Dúvidas Gerais');
  await expect(assunto).toHaveValue('Dúvidas Gerais');

  const mensagem = page.getByRole('textbox', { name: 'Escreva sua mensagem...' });
  await mensagem.fill(dados.mensagem);
  await expect(mensagem).toHaveValue(dados.mensagem);

  await page.getByRole('button', { name: 'Enviar Mensagem' }).click();

  await expect(page.locator('#alert-container')).toContainText('Contato enviado com sucesso!', { timeout: 10_000 });
});
