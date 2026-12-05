# HINTERSE — Cinematic Edition

Автомобильная фотостудия-концепт UNTITLED LAB. Сайт включает Unser Atelier в редакционной раскладке и локальную демонстрационную форму.

## Локальный запуск

```sh
npm ci
npm run dev
```

[Открыть локальную версию](http://127.0.0.1:3001/#atelier)

## GitHub Pages

Ветка `main` содержит исходники и оптимизированные WebP. Ветка `gh-pages` содержит статическую сборку. Для сборки под путь проекта:

```sh
NEXT_PUBLIC_BASE_PATH=/hinterse-cinematic HINTERSE_SITE_URL=https://isaturnalia.github.io/hinterse-cinematic/ npm run build:pages
touch out/.nojekyll
```
