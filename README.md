# API - Encurtador de Links para Devs 🔗⚡

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Git](https://img.shields.io/badge/Git-F05032?style=for-the-badge&logo=git&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google%20Gemini%20Pro-8E75B2?style=for-the-badge&logo=googlegemini&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

<p align="center">
  <a href="#-sobre-o-projeto">Sobre o Projeto</a> ·
  <a href="#️-funcionalidades">Funcionalidades</a> ·
  <a href="#-fluxo-da-arquitetura">Fluxo de Arquitetura</a> ·
  <a href="#-endpoints-da-api-rest">Endpoints</a> ·
  <a href="#-como-executar-o-projeto-localmente">Como Executar o projeto localmente?</a> ·
  <a href="#️-tecnologias-utilizadas">Tecnologias</a> ·
  <a href="#-estrutura-de-arquivos">Estrutura de Arquivos</a> ·
  <a href="#-licença">Licença do projeto</a>
</p>

> Uma API REST de encurtador de links focada em desenvolvedores, construída com **Node.js** e **Express.js**, com validação por *whitelist* de domínios (`GitHub`, `Vercel`, `Netlify`, `Render` e `Railway`), suporte a apelido personalizado (`alias`), contador de cliques, persistência local em JSON (`dados.json`) e um script CLI (`cli.js`) para testes rápidos no terminal.

---

## 💻 Sobre o Projeto

O projeto **Encurtador de Links para Devs** (`encurtador-links`) foi desenvolvido para praticar construção de APIs RESTful no back-end, validação de URLs, redirecionamento HTTP, manipulação de arquivos com o módulo nativo `fs` e criação de utilitários de linha de comando (CLI) em Node.js sem depender de bancos de dados externos.

A API permite encurtar links de repositórios e projetos hospedados nas principais plataformas para desenvolvedores, tanto via `POST` (JSON) quanto via `GET` (direto pela barra do navegador), além de contabilizar cliques e listar ou remover links salvos em disco (`dados.json`).

---

## ⚙️ Funcionalidades

- **Whitelist de Domínios para Devs (`DOMINIOS_PERMITIDOS`):** Aceita exclusivamente URLs válidas (`http://` ou `https://`) de plataformas de código e hospedagem (`github.com`, `github.io`, `vercel.app`, `netlify.app`, `onrender.com` e `railway.app`), incluindo subdomínios.
- **Apelido Personalizado (`alias`) ou Código Aleatório:** Permite escolher um nome amigável para o link curto (ex.: `/nexsteam`) ou gerar automaticamente um código de 5 caracteres.
- **Prevenção de Duplicidade:** Valida se o `alias` ou código gerado já está em uso, retornando HTTP `409 Conflict` caso exista.
- **Encurtamento via `POST` e `GET`:** Funciona no padrão REST tradicional (`POST /encurtar` com JSON) e também via query params (`GET /encurtar?url=...`) para testes rápidos direto no navegador.
- **Redirecionamento & Contador de Cliques:** Ao acessar `GET /:codigo`, o servidor incrementa o contador de cliques, salva no `dados.json` e redireciona o usuário para a URL original.
- **Rota Inicial Autodocumentada (`GET /`):** Exibe um resumo em JSON com versão, exemplos de uso e domínios permitidos para quem acessa a raiz da API pela primeira vez.
- **Persistência em Disco (`dados.json`):** Leitura e escrita síncrona em arquivo JSON por meio do módulo nativo `fs` do Node.js.
- **Utilitário CLI (`cli.js`):** Script interativo para terminal que permite colar apenas a URL do projeto e receber o link encurtado sem precisar montar comandos `curl` manualmente.

---

## 🏗️ Arquitetura

O projeto é dividido em duas peças principais:

- **API REST (`server.js`):** responsável por expor os endpoints Express, validar URLs e domínios permitidos, gerenciar apelidos, redirecionar acessos, contabilizar cliques e persistir os registros em `dados.json`.
- **Cliente de Terminal (`cli.js`):** script auxiliar utilizando o módulo nativo `readline` e `fetch` para enviar links diretamente para a rota `GET /encurtar` de forma interativa no terminal.

---

## 🧠 Fluxo da Arquitetura

```mermaid
flowchart LR
    A[👨‍💻 Usuário / Navegador] -->|GET /encurtar?url=...| C[⚙️ Servidor Express]
    B[💻 Terminal / cli.js ou curl] -->|POST / GET / DELETE| C
    C -->|Valida URL & Whitelist| D{✅ Domínio Permitido?}
    D -->|Não| E[❌ HTTP 400 Bad Request]
    D -->|Sim| F[🔑 Gera código ou usa alias]
    F <-->|Leitura / Escrita fs| G[(💾 dados.json)]
    A -->|GET /:codigo| C
    C -->|Incrementa cliques + Redirect| H[🌐 GitHub / Vercel / Deploy]
```

---

## 🔌 Endpoints da API REST

O servidor Express expõe as seguintes rotas na porta `3500`:

| Método | Rota | Descrição | Entrada (Body / Query / Param) | Status & Retorno |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | Exibe informações da API, exemplos de uso e a lista de domínios permitidos. | — | `200 OK` (JSON guia) |
| `GET` | `/links` | Lista todos os links encurtados salvos em `dados.json`, incluindo plataforma e cliques. | — | `200 OK` (Array JSON) |
| `POST` | `/encurtar` | Cria um novo link curto via JSON (com `alias` opcional). | **Body:** `{ "url": "...", "alias": "..." }` | `201 Created` / `400` / `409` |
| `GET` | `/encurtar` | Cria um novo link curto via *query params* (atalho para navegador e CLI). | **Query:** `?url=...&alias=...` | `201 Created` / `400` / `409` |
| `GET` | `/:codigo` | Incrementa o contador de cliques no `dados.json` e redireciona para a URL original. | **Param:** `codigo` | `302 Redirect` / `404` |
| `DELETE` | `/links/:codigo` | Remove um link salvo pelo seu `codigo` e atualiza o `dados.json`. | **Param:** `codigo` | `200 OK` / `404` |

> **Nota de design:** A rota `GET /encurtar` foi adicionada propositalmente como um atalho de usabilidade para facilitar testes rápidos direto na barra do navegador e no `cli.js`, mantendo o `POST /encurtar` como padrão REST principal.

<details>
<summary><b>📄 Ver exemplos de respostas JSON (Sucesso e Erros)</b></summary>

**Sucesso ao encurtar (`201 Created`):**
```json
{
  "mensagem": "Link encurtado com sucesso!",
  "codigo": "nexsteam",
  "linkCurto": "http://localhost:3500/nexsteam",
  "urlOriginal": "https://github.com"
}
```

**Erro de domínio não permitido (`400 Bad Request`):**
```json
{
  "erro": "Domínio não permitido. Use links do GitHub, Vercel, Netlify, Render ou Railway."
}
```

**Erro de apelido já existente (`409 Conflict`):**
```json
{
  "erro": "Este código ou apelido já está em uso."
}
```

</details>

---

## 🚀 Como Executar o Projeto Localmente

Caso queira clonar o projeto e rodar o código diretamente na sua máquina, siga os passos abaixo:

### Pré-requisitos
- [Node.js](https://nodejs.org/) instalado (versão 18.x ou superior recomendada, por conta do `fetch` nativo no `cli.js`).
- [Git](https://git-scm.com) instalado na máquina.
- Um editor de código como o [VS Code](https://code.visualstudio.com/).

### ☕ Passo a Passo

1. **Clone este repositório:**
   ```bash
   git clone https://github.com/AliceSilva2012/encurtador-links.git
   ```

2. **Acesse a pasta do projeto:**
   ```bash
   cd encurtador-links
   ```

3. **Instale as dependências (Express):**
   ```bash
   npm install
   ```

4. **Execute o servidor (Back-end):**
   ```bash
   node server.js
   ```

5. **Acesse no navegador:**
   ```text
   http://localhost:3500
   ```

---

### 💻 Como Usar com o `cli.js` (No terminal do seu editor de código)

Com o servidor `node server.js` rodando em uma aba do terminal, abra outra aba na pasta do projeto e execute:

```bash
node cli.js
```

Quando aparecer o prompt `Cole o link do GitHub/deploy:`, basta colar **apenas o link** (ex.: `https://um-link-gigantesco-gigante-mesmo.vercel.app/`) e pressionar **Enter**.

---

### 🧪 Como Testar os Endpoints (`curl` e Navegador)

Com o servidor rodando localmente (`node server.js`), você também pode testar as rotas diretamente pelo terminal ou navegador: (Os links nos comandos são um exemplo de um outro projeto meu, o [NexSteam](https://github.com/AliceSilva2012/nexsteam))

<details>
<summary><b>⚡️ Ver comandos <code>curl</code> para testar a API</b></summary>

```bash
# 1. Ver instruções e domínios permitidos
curl http://localhost:3500/

# 2. Encurtar um link via POST com apelido personalizado (alias)
curl -X POST http://localhost:3500/encurtar \
  -H "Content-Type: application/json" \
  -d '{"url": "https://github.com/AliceSilva2012/nexsteam", "alias": "nexsteam"}'

# 3. Encurtar um link via GET (também funciona direto no navegador)
curl "http://localhost:3500/encurtar?url=https://github.com/AliceSilva2012/nexsteam"

# 4. Testar bloqueio de domínio não permitido (retorna erro 400)
curl "http://localhost:3500/encurtar?url=https://google.com"
```

</details>

---

## 🛠️ Tecnologias Utilizadas

- **Node.js & Express.js:** Servidor HTTP, criação de rotas REST (`GET`, `POST`, `DELETE`), middleware `express.json()` e módulos nativos (`fs`, `path` e `readline`).
- **JavaScript (ES6+):**
  - Validação e parsing de URLs com o objeto nativo `new URL()`.
  - Consumo HTTP assíncrono no `cli.js` com `fetch` e `async/await`.
  - Manipulação de arrays (`find`, `findIndex`, `some`, `push`, `splice`) para CRUD em memória sincronizado com JSON.
- **Git & GitHub:** Versionamento de código e organização do repositório.

---

## 🤝 Desenvolvimento & Mentoria com IA

Este projeto foi desenvolvido com o auxílio do **Google Gemini Pro**, atuando como tutor técnico e *pair programmer* durante a construção da API REST, validação de domínios, criação do utilitário CLI e depuração no terminal.

---

## 📁 Estrutura de Arquivos

```text
encurtador-links/
├── cli.js           # Script interativo para encurtar links direto pelo terminal
├── dados.json       # Gerado automaticamente ao salvar o primeiro link (ignorado no Git)
├── package.json
├── package-lock.json
├── README.md
├── server.js        # Servidor Express e rotas da API
├── LICENSE
└── .gitignore
```

---

## 📝 Licença

Este projeto está sob a licença **MIT**. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

---

<div align="center">
  <p>Gostou? Deixa uma estrela no repositório! ⭐️</p>
</div>
