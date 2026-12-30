# ChatBotIF

Projeto acadêmico de TCC do curso de Análise e Desenvolvimento de Sistemas no IF Sudeste MG. O ChatBotIF é um chatbot de atendimento acadêmico via WhatsApp que orienta usuários sobre campi, cursos, modalidades e serviços.

## Tecnologias
- Node.js
- WPPConnect
- MySQL (mysql2)

## Estrutura
- `app.js`: inicialização do bot e recebimento de mensagens.
- `controllers/`: controle do fluxo de atendimento.
- `handlers/`: tratamento das etapas de conversa.
- `models/`: consultas ao banco de dados.
- `utils/`: funções auxiliares.
- `config/database.js`: conexão com MySQL via variáveis de ambiente.

## Execução local
1. Instale Node.js e MySQL.
2. Execute `npm ci`.
3. Configure as variáveis de ambiente `DB_HOST`, `DB_USER`, `DB_PASSWORD` e `DB_NAME`. O banco deve conter as tabelas usadas pelos modelos: campus, cursos, modalidades, servicos e campusservicos.
4. Execute `node app.js` e vincule um WhatsApp de teste pelo QR code.

O esquema e os dados do banco não estão incluídos neste código. A execução completa exige uma base de teste compatível. Não utilize dados reais de alunos ou credenciais de produção.

## Segurança
Arquivos de autenticação, tokens e dependências locais não fazem parte do repositório. Use uma conta de teste e não publique arquivos de sessão ou senhas.
