// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add('login', (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add('drag', { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add('dismiss', { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite('visit', (originalFn, url, options) => { ... })

// Faz login e devolve o token já no formato "Bearer ..."
// .its() extrai só o token da resposta. Usa cy.request, e não cy.api, por ser
// apenas preparação: não precisa aparecer na tela do cypress-plugin-api.
// Uso: cy.login(email, senha).then((token) => { ... })
Cypress.Commands.add('login', (email, password) => {
  return cy
    .request({ method: 'POST', url: '/api/login', body: { email, password } })
    .its('body.token')
})

// Faz login com um dos perfis de cypress/fixtures/usuarios.json ("admin" ou "comum")
// Uso: cy.loginComo('admin').then((token) => { ... })
Cypress.Commands.add('loginComo', (perfil) => {
  return cy.fixture('usuarios').then((usuarios) => {
    return cy.login(usuarios[perfil].email, usuarios[perfil].password)
  })
})

// Cria um usuário comum com email único e devolve { id, name, email, password, token }
// Dá a cada teste um usuário próprio, para um teste não interferir no outro.
// Uso: cy.criarUsuario().then((usuario) => { ... })
Cypress.Commands.add('criarUsuario', () => {
  const usuario = {
    name: 'Usuário Cypress',
    // Data + número aleatório tornam o email único, pois a API recusa repetidos
    email: `cypress.${Date.now()}.${Math.floor(Math.random() * 10000)}@teste.com`,
    password: 'senha123',
  }
  return cy
    .request({ method: 'POST', url: '/api/users', body: usuario })
    .then((response) => {
      // O cadastro não devolve token, por isso faz login em seguida
      return cy.login(usuario.email, usuario.password).then((token) => {
        // Junta os dados enviados com o ID gerado pela API e o token
        return { ...usuario, id: response.body.user.id, token }
      })
    })
})
