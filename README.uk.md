# logpipe

[English](README.md) · [Українська](README.uk.md)

Переглядач логів у реальному часі з потоковою передачею через WebSocket і фільтрацією за рівнем.

## Швидкий старт

```bash
docker build -t logpipe .
docker run --rm -p 8000:8000 -v $(pwd)/logs:/logs logpipe
```

## Тести

```bash
pip install -r requirements.txt pytest httpx
pytest -q
```

## Ліцензія

[MIT](LICENSE)
