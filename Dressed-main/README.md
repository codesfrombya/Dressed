# DRESSED — Projeto Integrado

Aplicação web para organização de roupas, montagem de looks e sugestões de combinações, com processamento de imagens e integração com inteligência artificial.

O projeto integra **Frontend, Backend, banco de dados PostgreSQL, processamento de imagens com Python e integração com Gemini AI**.

---

## 1. Sobre o projeto

O Dressed permite que o usuário organize seu guarda-roupa digital, cadastre peças de roupa, remova fundos de imagens, monte combinações e salve seus looks favoritos.

### Tecnologias utilizadas

| Área | Tecnologia |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Backend | Node.js, Express, TypeScript |
| Banco de dados | PostgreSQL |
| Banco local | Docker |
| Processamento de imagens | Python + Rembg |
| Inteligência Artificial | Gemini API |
| Estilização | CSS |

---

## 2. Estrutura do projeto

```text
DRESSED/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── src/
│   ├── storage/
│   ├── python-rembg/
│   │   ├── app.py
│   │   └── requirements.txt
│   ├── docker-compose.yml
│   ├── package.json
│   ├── .env.example
│   └── ...
│
└── README.md
```

### O que cada parte faz?

- **frontend:** interface visual e interação com o usuário.
- **backend:** autenticação, API, regras de negócio e comunicação com o banco.
- **storage:** armazenamento privado das imagens enviadas.
- **python-rembg:** serviço responsável pela remoção de fundos das imagens.
- **PostgreSQL:** armazenamento dos usuários, roupas, looks e configurações.

---

## 3. Requisitos para executar

Antes de iniciar, instale os seguintes programas:

### 3.1 Node.js

Responsável por executar o frontend e backend.

Recomendado: **Node.js 22 LTS**.

Download: https://nodejs.org/

Após instalar, abra o terminal e verifique:

```bash
node -v
npm -v
```

---

### 3.2 Docker Desktop

Responsável por executar o banco de dados PostgreSQL localmente.

Download: https://www.docker.com/products/docker-desktop/

Após instalar, abra o Docker Desktop e aguarde ele inicializar completamente.

Verifique no terminal:

```bash
docker --version
docker compose version
```

Certifique-se de que o Docker está utilizando Linux containers.

---

### 3.3 Python

Utilizado pelo serviço de remoção de fundo de imagens.

Recomendado: Python 3.12 ou 3.13.

Download: https://www.python.org/downloads/

Durante a instalação no Windows, marque a opção de adicionar Python ao PATH, se disponível.

Verifique:

```bash
python --version
```

Ou:

```bash
py --version
```

---

### 3.4 Visual Studio Code (recomendado)

Editor utilizado para visualizar e editar os arquivos do projeto.

Download: https://code.visualstudio.com/

**Não é necessário instalar extensões adicionais para executar o projeto.**

O frontend já possui seu próprio servidor de desenvolvimento através do Vite.

---

# 4. Baixando e preparando o projeto

1. Baixe ou extraia o arquivo ZIP do projeto.
2. Coloque a pasta em um local de fácil acesso.
3. Abra a pasta `DRESSED` no Visual Studio Code.
4. Abra o terminal integrado:

`Terminal > New Terminal`

Os comandos abaixo devem ser executados nos diretórios indicados.

---

# 5. Configurando o Backend

O backend é responsável pela API, autenticação, banco de dados, gerenciamento das imagens e comunicação com os serviços externos.

## 5.1 Configurando as variáveis de ambiente

Dentro da pasta `backend`, existe um arquivo `.env.example`.

Crie uma cópia dele com o nome:

```text
.env
```

No Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Abra o arquivo `.env` e preencha as configurações necessárias.

**Não compartilhe seu arquivo `.env` publicamente. Ele pode conter senhas, chaves de API e informações privadas.**

---

## 5.2 Instalando as dependências

No terminal, entre na pasta backend:

```bash
cd backend
```

Instale as dependências:

```bash
npm install
```

---

## 5.3 Inicializando o banco de dados

Certifique-se de que o Docker Desktop está aberto.

Execute:

```bash
docker compose up -d
```

Esse comando inicializa o PostgreSQL em segundo plano.

---

## 5.4 Executando as migrations

As migrations são responsáveis por criar e atualizar a estrutura do banco de dados.

Execute:

```bash
npm run db:migrate
```

---

## 5.5 Iniciando o servidor

Execute:

```bash
npm run dev
```

O backend deverá estar disponível em:

```text
http://localhost:3001
```

Para verificar se está funcionando, acesse:

http://localhost:3001/api/health

O resultado esperado é um status indicando:

- API funcionando;
- Banco de dados conectado (`online`).

**Não feche esse terminal enquanto estiver utilizando o sistema.**

---

# 6. Configurando a inteligência artificial (Gemini)

O Dressed utiliza a API do Gemini para funcionalidades de inteligência artificial.

Cada usuário que for executar o projeto deverá configurar sua própria chave de API, caso utilize essas funcionalidades.

## 6.1 Obtendo a chave

Acesse a plataforma oficial do Google AI Studio:

https://aistudio.google.com/

Gere uma chave de API de acordo com as condições e disponibilidade da plataforma.

## 6.2 Configurando a chave

Abra o arquivo:

```text
backend/.env
```

Localize a variável:

```env
GEMINI_API_KEY=
```

Adicione sua chave:

```env
GEMINI_API_KEY=sua_chave_aqui
```

Salve o arquivo.

Se o servidor backend já estiver rodando, reinicie-o para carregar as alterações.

> Nunca coloque sua chave de API no frontend ou em arquivos públicos do GitHub.

---

# 7. Configurando o Rembg

O Rembg é utilizado para remover o fundo das imagens de roupas, facilitando a organização visual do guarda-roupa.

O serviço funciona separadamente do backend.

## 7.1 Abrindo um novo terminal

Mantenha o backend funcionando.

Abra outro terminal no VS Code e entre na pasta:

```bash
cd backend/python-rembg
```

## 7.2 Criando o ambiente virtual

No Windows:

```bash
py -3.13 -m venv .venv
```

Caso não tenha Python 3.13, utilize uma versão compatível instalada, como 3.12.

## 7.3 Ativando o ambiente virtual

No PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

Se ocorrer um bloqueio de política de execução, você pode utilizar diretamente o executável do ambiente virtual nos comandos seguintes, sem precisar ativá-lo.

## 7.4 Instalando as dependências

Com o ambiente virtual ativado:

```bash
pip install -r requirements.txt
```

## 7.5 Iniciando o serviço

Execute:

```bash
python -m uvicorn app:app --host 127.0.0.1 --port 7000
```

O serviço estará disponível em:

```text
http://127.0.0.1:7000
```

Para verificar:

http://127.0.0.1:7000/health

Na primeira execução, o modelo de processamento de imagens poderá ser baixado automaticamente. Isso exige internet e pode levar algum tempo.

**Mantenha esse terminal aberto durante a utilização do sistema.**

---

# 8. Configurando o Frontend

O frontend é a interface que o usuário acessa pelo navegador.

Abra um terceiro terminal no VS Code.

Entre na pasta:

```bash
cd frontend
```

Instale as dependências:

```bash
npm install
```

Inicie o servidor:

```bash
npm run dev
```

A aplicação estará disponível em:

http://localhost:5173/

O Vite utiliza essa porta para permitir a comunicação com o backend através do proxy configurado.

**Mantenha esse terminal aberto enquanto utiliza o Dressed.**

---

# 9. Ordem correta para iniciar o sistema

Sempre que for utilizar o projeto, inicie os serviços nesta ordem:

| Ordem | Serviço | Comando |
|---|---|---|
| 1 | Banco de dados | `docker compose up -d` |
| 2 | Backend | `npm run dev` |
| 3 | Rembg | `python -m uvicorn app:app --host 127.0.0.1 --port 7000` |
| 4 | Frontend | `npm run dev` |

O banco de dados pode ser iniciado a partir da pasta `backend`.

O backend, Rembg e frontend devem permanecer executando em terminais separados.

---

# 10. Testando a aplicação

Após iniciar os serviços, acesse:

http://localhost:5173/

Execute o seguinte roteiro para verificar se as principais funcionalidades estão funcionando.

### Teste 1 — Criar conta

- Acesse a tela de autenticação.
- Crie uma conta utilizando um nome, email de teste e senha.
- A senha deve atender ao requisito mínimo de 10 caracteres.

### Teste 2 — Guarda-roupa

- Após o login, acesse o guarda-roupa.
- Verifique se a conta inicia sem peças cadastradas.

### Teste 3 — Adicionar uma peça

- Acesse a página de adicionar roupa.
- Selecione uma imagem PNG, JPG ou WEBP.
- Respeite o limite de 4 MB.
- Solicite a remoção do fundo.

### Teste 4 — Processamento de imagem

- Aguarde o processamento.
- Compare a imagem original com a imagem sem fundo.
- Escolha a imagem que deseja salvar.

### Teste 5 — Gerenciamento das peças

- Verifique se a peça aparece no guarda-roupa.
- Teste a edição.
- Teste a funcionalidade de favoritar.
- Atualize a página e verifique se os dados permanecem salvos.

### Teste 6 — Montagem de looks

- Cadastre outras peças.
- Acesse o montador de looks.
- Crie uma combinação.
- Salve o look.
- Verifique se ele continua salvo após atualizar a página.

### Teste 7 — Configurações

- Acesse as configurações.
- Altere o nome do guarda-roupa ou a cor.
- Faça logout.
- Faça login novamente.
- Verifique se as configurações foram preservadas.

### Teste 8 — Isolamento entre contas

- Crie ou utilize uma segunda conta.
- Faça login nela.
- Verifique se o guarda-roupa está vazio.
- Confirme que as roupas e os looks da primeira conta não aparecem.

Esse teste é importante para validar o isolamento dos dados de cada usuário.

---

# 11. Funcionalidades implementadas

| Funcionalidade | Status |
|---|---|
| Cadastro de usuário | Implementado |
| Login e logout | Implementado |
| Persistência de sessão | Implementado |
| Guarda-roupa digital | Implementado |
| Cadastro de peças | Implementado |
| Edição e exclusão de peças | Implementado |
| Favoritar roupas | Implementado |
| Upload de imagens | Implementado |
| Remoção de fundo com Rembg | Implementado |
| Montagem de looks | Implementado |
| Salvamento de looks | Implementado |
| Favoritar looks | Implementado |
| Perfil e preferências | Implementado |
| Banco de dados PostgreSQL | Implementado |
| Sugestões de combinações | Implementado |
| Interface responsiva | Implementado |
| Tema visual Y2K rosa/lilás | Implementado |

---

# 12. Funcionalidades não implementadas

As seguintes funcionalidades não fazem parte da implementação atual:

- Recuperação de senha por email.
- Hospedagem pública e configuração de email.
- Limpeza automática de imagens órfãs.
- Importação automática de roupas da versão antiga que utilizava localStorage.

O sistema foi desenvolvido para execução local e avaliação. Não está configurado para produção pública.

---

# 13. Como o sistema funciona internamente

## Frontend

O frontend utiliza React e TypeScript para construir a interface.

As principais páginas incluem:

- Home;
- Closet;
- Add Item;
- Builder;
- Saved;
- Suggestions;
- Settings;
- AuthPage.

Os contextos principais incluem:

- AuthContext;
- ClosetContext.

A comunicação com o backend é realizada através de requisições HTTP utilizando `fetch`.

## Backend

O backend utiliza Node.js, Express e TypeScript para disponibilizar a API REST.

Ele é responsável por:

- Autenticação;
- Gerenciamento de usuários;
- Gerenciamento de roupas;
- Gerenciamento de looks;
- Preferências;
- Upload de imagens;
- Comunicação com o Rembg;
- Acesso ao banco de dados.

## Banco de dados

O PostgreSQL armazena os dados persistentes do sistema.

Os dados são organizados por usuário, garantindo que cada conta tenha acesso aos seus próprios registros.

## Processamento de imagens

O Rembg funciona como um serviço Python separado.

O backend envia a imagem para processamento e recebe o resultado da remoção do fundo.

As imagens são armazenadas em diretório privado, não diretamente expostas como arquivos públicos.

## Comunicação entre os serviços

O frontend realiza requisições para rotas `/api/...`.

Durante o desenvolvimento, o Vite encaminha essas requisições para o backend, que funciona localmente na porta 3001.

A autenticação utiliza cookies de sessão `HttpOnly`, sem armazenar senhas ou tokens de autenticação no `localStorage`.

---

# 14. Solução de problemas

## Backend não inicia

Verifique:

- Se o Node.js está instalado.
- Se as dependências foram instaladas.
- Se o arquivo `.env` existe.
- Se a porta 3001 está disponível.
- Se o banco de dados está funcionando.

---

## Erro de conexão com o banco

Verifique:

- Se o Docker Desktop está aberto.
- Se o container do PostgreSQL está funcionando.
- Se as configurações do banco no `.env` estão corretas.
- Se as migrations foram executadas.

Para verificar os containers:

```bash
docker compose ps
```

---

## Rembg não funciona

Verifique:

- Se o Python está instalado.
- Se o ambiente virtual foi criado.
- Se as dependências foram instaladas.
- Se o serviço está funcionando na porta 7000.
- Se o modelo foi baixado corretamente.

---

## Erro ao instalar dependências

Verifique:

- Se há conexão com a internet.
- Se a versão do Node.js é compatível.
- Se a versão do Python é compatível.
- Se os comandos estão sendo executados na pasta correta.

---

## Email já cadastrado

Utilize outro email de teste ou faça login na conta existente.

---

## Imagens não aparecem

Verifique:

- Se o backend está funcionando.
- Se a sessão do usuário está ativa.
- Se a imagem foi armazenada corretamente.
- Se o usuário possui autorização para acessar a imagem.

---

## Erro ao utilizar a inteligência artificial

Verifique:

- Se a chave `GEMINI_API_KEY` está configurada.
- Se a chave é válida.
- Se a API está disponível para sua conta.
- Se as configurações do modelo no projeto estão corretas.
- Se o backend foi reiniciado após a alteração do `.env`.

---

# 15. Encerrando o sistema

Para encerrar o projeto:

1. Pressione `Ctrl + C` no terminal do frontend.
2. Pressione `Ctrl + C` no terminal do Rembg.
3. Pressione `Ctrl + C` no terminal do backend.
4. Encerre o PostgreSQL:

```bash
docker compose down
```

Esse comando encerra os containers, preservando os dados armazenados nos volumes configurados.

Para iniciar novamente, basta repetir a ordem de inicialização.

---

# 16. Segurança e desenvolvimento

O projeto deve ser executado localmente durante o desenvolvimento e avaliação.

Não publique:

- Arquivos `.env`;
- Chaves de API;
- Senhas;
- Tokens;
- Imagens pessoais;
- Pasta `storage`;
- Dados do PostgreSQL;
- Ambientes virtuais;
- `node_modules`.

Para disponibilizar o sistema publicamente, será necessário configurar HTTPS, segurança de cookies, gerenciamento de segredos, política de armazenamento de arquivos, backups, configurações de CORS e outras medidas de segurança para produção.

---

# 17. Resumo rápido

Para executar o Dressed, são necessários:

- Node.js;
- Docker Desktop;
- Python;
- Dependências do frontend e backend;
- Chave Gemini, caso utilize funcionalidades que dependam dela;
- Conexão com internet durante a instalação e o primeiro processamento.

Após a configuração inicial:

1. Inicialize o PostgreSQL.
2. Inicie o backend.
3. Inicie o Rembg.
4. Inicie o frontend.
5. Acesse `http://localhost:5173/`.

**Pronto! O Dressed estará funcionando localmente.**
