
# AI PDF to Markdown Converter

A high-performance web app that uses Gemini, OpenAI, or Docling to turn PDFs into structured Markdown.

## ✨ Features

- **Multiple AI providers**: Gemini, OpenAI, or Docling (local server).
- **Page-by-page vision OCR** for Gemini/OpenAI, and **full-document structure extraction** for Docling.
- **Progress + cancel** for long conversions.
- **Local document library** stored in `IndexedDB`.
- **Markdown viewer** with Raw / Split / Preview modes.
- **AI cleanup (“Keep Important”)** with provider/model selection.
- **No‑LLM cleanup** via a local cleaning service.
- **Side‑by‑side diff** view with added/removed line highlights.
- **One-click copy/download** of the generated Markdown.
- **Dark mode** toggle.

## 🚀 Getting Started (Local Dev)

### 1. Web Application
The web app runs entirely in your browser. Gemini is the default provider. To use Gemini or OpenAI, enter your API keys in Settings.

```bash
npm install
npm run dev
```

### 2. Docling Provider (Python Backend)
To use the **Docling** extraction engine (best for complex tables and scientific papers), run the local Python server included in this repository.

```bash
pip install -r requirements.txt
python docling_server.py
```

The server listens on `http://localhost:8000`. In the app, open Settings (gear icon), select **Docling**, and confirm the endpoint is `http://localhost:8000/convert`.

### 3. No‑LLM Cleaning Service (Optional)
To enable cleanup without LLMs, run the local cleaning service:

```bash
pip install -r requirements.txt
python clean_server.py
```

The server listens on `http://localhost:8001`. In the app, open Settings and set the **No‑LLM Clean Endpoint** to `http://localhost:8001/clean`.

## 🧑‍💻 Deployment

### Deploy the Web App
This is a static Vite build that can be deployed to any static host.

```bash
npm install
npm run build
```

Deploy the generated `dist/` directory to your host (Netlify, Vercel, S3, Nginx, etc.). For a quick local check:

```bash
npm run preview
```

### Deploy the Docling Server
The Docling server is a FastAPI app. You can run it locally or on a VM/container and point the frontend to its `/convert` endpoint.

```bash
pip install -r requirements.txt
uvicorn docling_server:app --host 0.0.0.0 --port 8000
```

Notes:
- Set the frontend **Docling endpoint** to `http://<server-host>:8000/convert`.
- The server is CPU/GPU intensive depending on your environment; allocate resources accordingly.

### Deploy the No‑LLM Clean Server (Optional)
The no‑LLM cleaning server is a FastAPI app. You can run it locally or on a VM/container and point the frontend to its `/clean` endpoint.

```bash
pip install -r requirements.txt
uvicorn clean_server:app --host 0.0.0.0 --port 8001
```

Notes:
- Set the frontend **No‑LLM Clean Endpoint** to `http://<server-host>:8001/clean`.

## 🤖 Supported Engines

- **Gemini 3**: Multi-modal vision analysis (page-by-page).
- **OpenAI GPT-4o/5**: High-accuracy vision OCR (page-by-page).
- **Docling**: Structured document extraction (whole document).
- **No‑LLM Clean**: Deterministic Markdown cleanup via local service.

## 🛡️ Privacy
Files are processed locally or sent directly to the AI provider APIs. No data is stored on external servers other than the ones you configure. PDF data is stored in your browser’s local `IndexedDB`.
