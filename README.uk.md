# logpipe

[English](README.md) · [Українська](README.uk.md)

[![CI](https://github.com/txltedxgod/logpipe/actions/workflows/ci.yml/badge.svg)](https://github.com/txltedxgod/logpipe/actions/workflows/ci.yml)
![License: MIT](https://img.shields.io/badge/License-MIT-3DA639.svg)

Стежте за кількома журналами в одному вікні браузера. Програма починає читання з кінця кожного файлу й передає нові рядки через `/ws/logs`.

## Ключові особливості

- **Чітка структура на Python** — основні компоненти зосереджені в `.pytest_cache/ (CACHEDIR.TAG, README.md, v)`.
- **Автоматична перевірка** — локальні тести та GitHub Actions CI.
- **HTTP API** — надає `3` маршрутів, зокрема `GET /`.

---

## Архітектура

```mermaid
flowchart LR
    CLI[Клієнт / HTTP] --> API[FastAPI / Точка входу]
    API --> SVC[Основна логіка та сховище]
```

## Структура проєкту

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

## Швидкий старт

```bash
pip install -r requirements.txt
uvicorn server:app --host 0.0.0.0 --port 8000
```

### Docker

```bash
docker build -t logpipe .
```

## Ендпоїнти API

- `GET /`
- `GET /health`
- `GET /api/sources`

## Тестування

```bash
ruff check .
pytest -v tests/
```

## Ліцензія

[MIT](LICENSE)
