# AI Code Review Assistant

An AI-assisted code review workspace built with **FastAPI**, **React**, and **Google Gemini**. Submit a code snippet, choose its language, and receive a structured review covering correctness, bugs, security, performance, and maintainability.

> This is an educational developer tool, not a substitute for human review, testing, or a security audit. Treat AI findings as suggestions and verify them before applying changes.

## Features

- Review pasted code with an explicit language selection.
- Structured findings with severity, category, line reference when available, and recommended fix.
- Overall summary and suggested next steps.
- FastAPI validation and bounded request sizes.
- API key stored only on the backend in an environment variable.
- React interface with loading and error states.
- Health endpoint and automated backend tests.

## Architecture

```text
ai-code-review-assistant/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── schemas.py
│   │   └── reviewer.py
│   ├── tests/
│   │   └── test_api.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   └── package.json
├── .gitignore
└── README.md
```

## Requirements

- Python 3.10+
- Node.js 20+
- A Google Gemini API key for live AI reviews

## Run locally

### 1. Backend

From the repository root:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
cp backend/.env.example backend/.env
```

Add your Gemini key to `backend/.env`:

```env
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-2.5-flash
FRONTEND_ORIGINS=http://localhost:5173
```

Start the API:

```bash
uvicorn app.main:app --app-dir backend --reload
```

API docs: http://127.0.0.1:8000/docs  
Health check: http://127.0.0.1:8000/health

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (normally http://localhost:5173).

The frontend sends requests to `http://127.0.0.1:8000` by default. Override it with a Vite environment variable named `VITE_API_URL` when needed.

## API

### `GET /health`

Returns service status and whether the AI provider is configured. It never returns the API key.

### `POST /api/review`

Request:

```json
{
  "code": "def divide(a, b):\\n    return a / b",
  "language": "python",
  "focus": "correctness, security, performance"
}
```

Response shape:

```json
{
  "summary": "The code divides two values.",
  "overall_assessment": "Add input validation for a zero divisor.",
  "findings": [
    {
      "title": "Division by zero is not handled",
      "severity": "medium",
      "category": "bug",
      "line": 2,
      "explanation": "The divisor may be zero.",
      "recommendation": "Check the divisor before dividing."
    }
  ],
  "strengths": [],
  "next_steps": []
}
```

The model may return a null line when it cannot confidently identify one. The API rejects empty code and code above the configured limit.

## Configuration

| Variable | Purpose |
| --- | --- |
| `GEMINI_API_KEY` | Gemini key; keep private |
| `GEMINI_MODEL` | Model identifier |
| `FRONTEND_ORIGINS` | Comma-separated allowed browser origins |
| `VITE_API_URL` | Frontend API base URL |

Without a Gemini key, the API starts, health checks still work, and review requests return a clear configuration error.

## Tests

```bash
cd backend
pytest -q
```

## Security notes

- Never commit `.env`, API keys, access tokens, or private source code.
- Code submitted for review is sent to the configured AI provider. Do not submit secrets or code you are not authorized to share.
- AI-generated findings can be incorrect or incomplete.
- Add authentication, rate limiting, usage limits, and a privacy policy before exposing this service publicly.

## Roadmap

- GitHub repository and pull-request integration.
- Inline diff comments and review history.
- Additional model providers.
- Authentication and team workspaces.
- CI checks and deployment guides.

## License

MIT
