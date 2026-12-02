# Escola Nota10 — site de prática de Teste de Software

Site-alvo das aulas de **Teste de Software** (SENAI · Desenvolvimento de Sistemas). Os alunos testam este site com o projeto de **Teste de Software do DEV CODE** (estilo Selenium IDE).

**Os bugs são propositais.** Cada pasta é uma versão do mesmo sistema:

| Pasta | Uso |
|---|---|
| `v1/` | Versão estável: linha de base |
| `v2/` | Nova regra de recuperação (Aula 04 · regressão) |
| `v3/` | Regra de recuperação corrigida (Aula 04) |
| `bugado/` | Exploração da Aula 01: encontre os bugs |
| `antigo/` e `novo/` | Teste paralelo de sistemas (Aula 04) |
| `lento/` e `muitolento/` | Performance e timeout (Aula 05) |
| `sobrecarga/` | Estresse: fica lento e quebra com volume (Aula 05) |
| `instavel/` | Recuperação: falhas e queda simulada (Aula 05) |
| `inseguro/` e `seguro/` | Segurança: falhas propositais × corrigidas (Aula 06). **Teste só aqui, nunca em sites de terceiros.** |

Em cada versão: `index.html` (login), `alunos.html` (cadastro e lista) e `componente-media.html` (calculadora isolada).

**Login de teste:** usuário `professor` · senha `nota10`

**Localizadores:** `id=usuario` `id=senha` `id=entrar` `id=msg-login` · `id=nome` `id=n1` `id=n2` `id=n3` `id=salvar` `id=msg` · `css=#lista .aluno` `id=total` · `id=calcular` `id=resultado` `id=situacao` · Aula 05: `id=tempo` `id=gerar10` `id=queda` `id=conexao` `id=carregando`
