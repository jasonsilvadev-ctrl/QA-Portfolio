# Cenários gerados por IA

Modelo: Claude Opus 5.6 (`claude-opus-5-6`), no Claude Code. Data: 31/12/2026.

## Prompt

> Você é analista de testes. O Hub de Leitura é um site de biblioteca em que o usuário escolhe livros no catálogo, coloca na cesta e confirma a reserva. Liste 10 cenários de teste para a reserva de livros pelo usuário, com ação e resultado esperado. Inclua casos de sucesso, de erro e de limite. Não consulte o código.

## Resposta

| Nº | Quando | O sistema deve |
|---|---|---|
| IA-01 | Um usuário logado reserva um livro disponível | Confirmar e mostrar a reserva na lista do usuário |
| IA-02 | Alguém sem login tenta reservar | Impedir e pedir o login |
| IA-03 | O usuário tenta reservar um livro sem exemplares | Impedir e avisar que está indisponível |
| IA-04 | O usuário reserva de novo um livro que já reservou | Impedir a reserva repetida |
| IA-05 | O usuário tenta passar do limite de reservas ativas | Impedir e informar o limite |
| IA-06 | O usuário cancela uma reserva | Mudar o status e devolver o exemplar ao estoque |
| IA-07 | O usuário confirma uma cesta com vários livros | Criar uma reserva para cada livro e esvaziar a cesta |
| IA-08 | O usuário tenta confirmar com a cesta vazia | Impedir a confirmação |
| IA-09 | Dois usuários disputam o último exemplar | Confirmar só uma das reservas |
| IA-10 | Um usuário tenta cancelar a reserva de outra pessoa | Negar o acesso |

## Limitação do experimento

A IA já tinha visto os nomes das rotas, os campos da página de finalização e as 4 respostas humanas antes de gerar esta lista. As regras de reserva no código ainda não tinham sido lidas. Por isso, a comparação não é totalmente independente.
