#  Rota Escolar Inteligente

Sistema de gestão do transporte escolar. Disciplina de Programação para Internet – IFRN Campus Pau dos Ferros.
Trilha: Eletricidade Instrumental e Programação para Internet.

## Integrantes
- Lucas Emanuel da Silva Costa
- Keyte Bel de Souza Nascimento
- João Bosco de Oliveira Neto
- Ysabell Vaneires Ferreira Souza

## Problema
Hoje a combinação do transporte escolar é feita por grupos de WhatsApp, o que gera falta de confirmação organizada
dos passageiros, falta de controle de quem realmente embarcou e informações desencontradas. O sistema centraliza
tudo: o aluno confirma a viagem e o responsável acompanha a lista de passageiros e registra os embarques.

## Links do sistema online
- Frontend (Vercel): https://rota-escolar-inteligente.vercel.app/
- API (Render):(https://rota-escolar-inteligente.onrender.com)
- Documentação da API: http://127.0.0.1:8000/docs

## Prints das telas
![Tela de login](./prototipo/login.png)

![Tela de listagem](./prototipo/lista.png)

## Entidades (banco de dados)
- **Onibus** (placa, motorista, capacidade)
- **Viagem** (data, horário, sentido, status) → pertence a um Ônibus
- **Confirmacao** (ponto de embarque, status) → liga um Usuário a uma Viagem
- **Usuario** (nome, e-mail, senha com hash, perfil) → usado no cadastro e login

## Extras do grupo
- Busca e filtro de viagens (por sentido e data)
- Painel com totais (viagens, ônibus, confirmações, embarques)

## Como usamos IA
Usamos o Lovable para gerar o protótipo inicial das telas (prompt e detalhes na Entrega 1) e o Claude como apoio
para estruturar o código da API FastAPI e do React. As decisões de funcionalidades, o modelo de dados e os testes
foram feitos pelos integrantes do grupo.

## Como rodar o projeto

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate        # Windows  (Linux/Mac: source venv/bin/activate)
pip install -r requirements.txt
uvicorn main:app --reload
```
Acesse http://localhost:8000/docs

### Frontend
```bash
cd frontend
npm install
cp .env.example .env         # aponta para a API
npm run dev
```
Acesse http://localhost:5173

## Deploy
**Render (API):** Web Service → Root Directory `backend` → Build `pip install -r requirements.txt`
→ Start `uvicorn main:app --host 0.0.0.0 --port $PORT` → variável `SECRET_KEY` com um texto qualquer.

**Vercel (React):** Root Directory `frontend` → variável `VITE_API_URL` com o link da API no Render.
