describe('API - Livros', () => {
  it('deve listar os livros com sucesso', () => {
    cy.api({
      method: 'GET',
      url: '/api/books',
    }).then((response) => {
      expect(response.status).to.eq(200)
      expect(response.body).to.not.be.empty
    })
  })
})
