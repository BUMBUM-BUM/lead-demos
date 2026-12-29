# lead-demos

> **Дисклеймер:** все страницы в `/demos/` являются демонстрационными версиями, не являются официальными сайтами компаний. Данные собраны из открытых источников и могут быть неточными.

## Структура
- `/templates/` — 5 базовых статических шаблонов (`premium`, `services`, `food`, `apparel`, `utility`)
- `/demos/{slug}/` — собранный демо-сайт, `assets/`, `manifest.json`
- `/mockups/{slug}/` — скриншоты `desktop.png` (1440×900) и `mobile.png` (390×844)
- `/outreach/{slug}/` — черновики `email.html`, `social.txt`, `message_variants.json`
- `/data/` — `leads.json`, `leads.csv`, `stats.csv`, `errors.log`
- `/worker/` — опциональный бесплатный Cloudflare Worker прокси для отправки текстовых заявок в Telegram без хранения токена на фронтенде

## GitHub Pages
URL: https://bumbum-bum.github.io/lead-demos/
