# logpipe

[English](README.md) · [Українська](README.uk.md)

[![CI](https://github.com/txltedxgod/logpipe/actions/workflows/ci.yml/badge.svg)](https://github.com/txltedxgod/logpipe/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/License-MIT-3DA639.svg)

Follow several log files in one browser window. The watcher starts at the end of each file and sends new lines over `/ws/logs`.

## Highlights

- **Focused Python codebase** — structured around `.pytest_cache/ (CACHEDIR.TAG, README.md, v)`.
- **Automated verification** — includes local checks and GitHub Actions CI.
- **HTTP API** — exposes `3` documented route(s) including `GET /`.

---

## Architecture

```mermaid
flowchart LR
    CLI[Client / HTTP] --> API[FastAPI / App Entrypoint]
    API --> SVC[Core Logic & Storage]
```

## Project layout

```text
.pytest_cache/ (CACHEDIR.TAG, README.md, v)
.ruff_cache/ (0.17.5, CACHEDIR.TAG)
Dockerfile
config.example.yml
config.py
pyproject.toml
requirements.txt
server.py
static/ (app.js, index.html, style.css)
tests/ (test_logpipe.py)
watcher.py
```

## Quick start

```bash
pip install -r requirements.txt
uvicorn server:app --host 0.0.0.0 --port 8000
```

### Docker

```bash
docker build -t logpipe .
```

## API endpoints

- `GET /`
- `GET /health`
- `GET /api/sources`

## Testing

```bash
ruff check .
pytest -v tests/
```

## License

[MIT](LICENSE)
