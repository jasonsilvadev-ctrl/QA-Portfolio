/// <reference types="cypress"/>
let token =
  "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiZW1haWwiOiJhZG1pbkBiaWJsaW90ZWNhLmNvbSIsImlzQWRtaW4iOnRydWUsImlhdCI6MTc5ODIyNTI3MCwiZXhwIjoxNzk4MjU0MDcwfQ.QDL0BcU0Y_n1HghGpzCwNbmQ1Uh9w8d_FbaZdF8DcK4";
describe("Teste de API - Gestão de usuários", () => {
  it("Deve listar usuários com sucesso", () => {
    cy.api({
      method: "GET",
      url: "/api/users",
      headers: {
        Authorization: token,
      },
    }).should((response) => {
      (expect(response.status).to.equal(200),
        expect(response.body.users).to.be.an("array"));
    });
  });
  it("Deve validar  propriedade de um usuário", () => {
    cy.api({
      method: "GET",
      url: "/api/users",
      headers: { Authorization: token },
    }).should((response) => {
      expect(response.status).to.be.equal(200);
      expect(response.body.users[0]).to.have.property("id");
      expect(response.body.users[0]).to.have.property("name");
      expect(response.body.users[0]).to.have.property("email");
    });
  });
  it("Deve listar um usuário com sucesso buscando por ID", () => {
    cy.api({
      method: "GET",
      url: "/api/users/2",
      headers: { Authorization: token },
    }).should((response) => {
      expect(response.status).to.equal(200);
      expect(response.body).to.have.property("id", 2);
      expect(response.body).to.have.property("name");
      expect(response.body).to.have.property("email");
    });
  });
  it('Deve listar usuário usando parametros', () => {
    cy.api({
        method:"GET",
        url:"/api/users/2",
        headers: { Authorization: token },
        qs:{
            page:1,
            limit:20,
            search:"Usuário"
        }
    }).should(response =>{
        expect(response.status).to.equal(200);
    })
  });
});
