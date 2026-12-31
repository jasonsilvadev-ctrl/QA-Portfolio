# Comparação: cenários humanos e da IA

A coluna "O que o código indica" veio da leitura do Hub (commit `5b69f92`). Só os 3 cenários aceitos foram executados.
A coluna "Decisão" mostra o que foi automatizado, por sugestão da IA aceita por Jason.

| Nº | Cenário | Quem pensou | O que o código indica | Decisão |
|---|---|---|---|---|
| H-01 / IA-02 | Reservar exige cadastro e login | Os dois | A página pede login; a API exige token | Não automatizado |
| H-02 | Dados necessários preenchidos | Só humano | O script da página só exige o aceite dos termos; telefone e retirada são enviados, mas a API não os salva | Não automatizado |
| H-03 | Finalizar com pagamento | Só humano | A página não tem pagamento | Não automatizado |
| H-04 / IA-03 | Não reservar livro indisponível | Os dois | A API recusa, mas a tela pode mostrar sucesso | Aceito para automatizar |
| IA-01 | Reservar livro disponível | Os dois (faz parte da resposta 1) | Previsto | Aceito para automatizar |
| IA-04 | Não reservar o mesmo livro duas vezes | Só IA | A API recusa na reserva individual; na rota da cesta (`/from-basket`) não há essa verificação | Aceito para automatizar |
| IA-05 | Limite de reservas ativas | Só IA | O limite é 5 | Não automatizado |
| IA-06 | Cancelar devolve o exemplar | Só IA | Previsto | Não automatizado |
| IA-07 | Cesta com vários livros | Só IA | A tela cria uma reserva por livro | Não automatizado |
| IA-08 | Cesta vazia | Só IA | A API recusa na rota da cesta; a tela não foi verificada | Não automatizado |
| IA-09 | Disputa pelo último exemplar | Só IA | A checagem e a gravação são separadas; pode haver falha | Não automatizado |
| IA-10 | Cancelar reserva de outra pessoa | Só IA | A API responde 404 | Não automatizado |

## Possível defeito principal

Em `public/checkout.html`, linha 469, a tela só considera falha a resposta **sem** `message`. As recusas da API também trazem `message`. Pela leitura, uma reserva recusada aparece como "Reservas Confirmadas!" e a cesta é esvaziada.

Situação: a falta do aviso foi confirmada em 31/12/2026 pelos testes H-04 e IA-04. A API recusou (400), nenhuma reserva indevida foi gravada, e a tela não avisou o usuário. A mensagem de sucesso indevida vem da leitura do código; os testes param antes de conferi-la.

Execução: https://github.com/jasonsilvadev-ctrl/QA-Portfolio/actions/runs/53031486109
