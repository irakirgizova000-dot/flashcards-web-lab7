# Карточки для запоминания — веб-интерфейс (ЛР №7)

Клиент для сервера из лабораторной работы №6.

## Docker-образ сервера (ЛР №6)

```
ghcr.io/irakirigozova000-dot/flashcards-lab6:latest
```

```bash
docker pull ghcr.io/irakirigozova000-dot/flashcards-lab6:latest
docker run --rm -p 8000:8000 ghcr.io/irakirigozova000-dot/flashcards-lab6:latest
```

После запуска сервера откройте сайт этого репозитория (или `npm run dev`),
введите `localhost:8000` и нажмите «Подключить и сохранить».
Адрес сохранится в localStorage.

## Команды

```bash
npm install
npm run dev
npm run lint
npm run test
npm run build
```

## CI/CD

- Pull Request: lint, test, build
- main: публикация на GitHub Pages
