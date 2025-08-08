# Gemini Code Generator – Teste GPT-5

Este projeto foi desenvolvido como **teste prático do GPT-5**, demonstrando que, em poucos prompts, foi possível criar uma aplicação **full stack completa e funcional**, com backend em **FastAPI** integrado à **API do Google Gemini** e frontend moderno em **React**.

O objetivo é simples: o usuário faz uma pergunta solicitando um código, opcionalmente indica a linguagem, e o sistema retorna **somente o código limpo**, pronto para uso.

---

## 🖥 Tecnologias utilizadas

**Backend**
- [FastAPI](https://fastapi.tiangolo.com/) – API Python moderna e de alta performance
- [Pydantic](https://docs.pydantic.dev/) – Validação de dados
- [google-generativeai](https://pypi.org/project/google-generativeai/) – Cliente oficial da API Gemini
- [Uvicorn](https://www.uvicorn.org/) – Servidor ASGI

**Frontend**
- [React 18](https://react.dev/) – Biblioteca JavaScript para interfaces
- [Vite](https://vitejs.dev/) – Bundler e dev server rápido
- CSS puro – Layout responsivo e moderno, sem dependências extras

---

## 📦 Instalação

### 1. Clonar o repositório
```bash
git clone https://github.com/seuusuario/gemini-codegen.git
cd gemini-codegen
```

### 2. Backend – FastAPI
Crie e ative o ambiente virtual:
```bash
python -m venv .venv
source .venv/bin/activate  # Linux/Mac
# .venv\Scripts\activate   # Windows
```

Instale as dependências:
```bash
pip install fastapi uvicorn python-dotenv pydantic google-generativeai
```

Crie o arquivo `.env` na pasta do backend:
```env
GEMINI_API_KEY=sua_chave_api_gemini
GEMINI_MODEL=gemini-1.5-flash
```

Inicie o backend:
```bash
uvicorn main:app --reload --port 8000
```

### 3. Frontend – React
Abra outro terminal:
```bash
cd gemini-codegen
npm install
```

Configure o proxy no `vite.config.js` (para evitar CORS):
```js
export default defineConfig({
  server: {
    proxy: {
      "/generate-code": {
        target: "http://localhost:8000",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});
```

Inicie o frontend:
```bash
npm run dev
```

---

## 🚀 Uso

1. Acesse o frontend no navegador (`http://localhost:5173`).
2. Digite sua pergunta no campo de entrada.
3. (Opcional) Escolha a linguagem de programação.
4. Clique em **Gerar código** ou use `Ctrl+Enter`.
5. O código aparecerá no painel lateral, com opções para **Copiar** ou **Baixar**.

---

## 🧠 Sobre o teste GPT-5

Este projeto foi construído **quase integralmente via prompts no GPT-5**, mostrando que:
- É possível criar um **backend robusto** com integração a APIs externas em minutos.
- Um **frontend moderno e estilizado** pode ser feito rapidamente.
- Pequenos ajustes de sintaxe e configuração foram suficientes para colocar o sistema no ar.

O resultado é uma aplicação **full stack completa**, que serve como prova de conceito e base para sistemas reais de geração de código.

---

## 📜 Licença
Este projeto é distribuído sob a licença MIT. Consulte o arquivo LICENSE para mais detalhes.
