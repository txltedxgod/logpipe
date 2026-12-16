# logpipe

[English](README.md) · [Українська](README.uk.md)

Follow several log files in one browser window. The watcher starts at the end of each file and sends new lines over `/ws/logs`.

## Watch a local file

Run these commands from the repository root in a POSIX shell. Keep your existing `config.yml` if you already have one.

```bash
cp config.example.yml config.yml
mkdir -p logs
touch logs/app.log logs/nginx.log
pip install -r requirements.txt
uvicorn server:app --reload
```

Open [Logpipe](http://localhost:8000). In another terminal run `echo 'INFO reader connected' >> logs/app.log`. Filter by source or severity. If the view stays empty, check [/api/sources](http://localhost:8000/api/sources) and append another line after the watcher starts.

## Run in Docker

Use the same configuration and log directory. The example uses paths relative to `/app` inside the container.

```bash
docker build -t logpipe .
docker run --rm -p 127.0.0.1:8000:8000 -v "$PWD/logs:/app/logs:ro" -v "$PWD/config.yml:/app/config.yml:ro" logpipe
```

For tests, install `pip install pytest httpx` after the runtime dependencies and run `python -m pytest -q`.

[MIT](LICENSE)
