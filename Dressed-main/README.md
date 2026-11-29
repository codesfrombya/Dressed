# DRESSED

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
2. Coloque a pasta em um
