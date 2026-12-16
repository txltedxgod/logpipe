# logpipe

[English](README.md) · [Українська](README.uk.md)

Стежте за кількома журналами в одному вікні браузера. Програма починає читання з кінця кожного файлу й передає нові рядки через `/ws/logs`.

## Перегляд локального журналу

Виконайте команди з кореня проєкту в оболонці POSIX. Якщо вже маєте `config.yml`, пропустіть копіювання прикладу.

```bash
cp config.example.yml config.yml
mkdir -p logs
touch logs/app.log logs/nginx.log
pip install -r requirements.txt
uvicorn server:app --reload
```

Відкрийте [Logpipe](http://localhost:8000). В іншому терміналі виконайте `echo 'INFO reader connected' >> logs/app.log`. Відфільтруйте рядки за джерелом або рівнем повідомлення. Якщо список порожній, перевірте [/api/sources](http://localhost:8000/api/sources) і додайте ще один рядок після запуску спостерігача.

## Запуск у Docker

Використайте той самий файл налаштувань і каталог журналів. Шляхи в прикладі вказано відносно `/app` усередині контейнера.

```bash
docker build -t logpipe .
docker run --rm -p 127.0.0.1:8000:8000 -v "$PWD/logs:/app/logs:ro" -v "$PWD/config.yml:/app/config.yml:ro" logpipe
```

Після встановлення основних залежностей додайте `pip install pytest httpx` і запустіть тести командою `python -m pytest -q`.

[MIT](LICENSE)
