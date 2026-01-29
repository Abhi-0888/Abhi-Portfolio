# Agent Backend

AI Agent backend with OpenAI and MongoDB integration.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create a `.env` file in the `backend` directory:
```
MONGODB_URI=mongodb://localhost:27017/agent_portfolio
OPENAI_API_KEY=your_openai_api_key_here
PORT=5000
```

3. Make sure MongoDB is running locally or update the MONGODB_URI.

4. Start the server:
```bash
node server.js
```

The server will run on `http://localhost:5000`

## Endpoints

- `POST /api/chat` - Send a message to the AI
- `GET /api/history` - Get chat history
- `GET /health` - Health check

