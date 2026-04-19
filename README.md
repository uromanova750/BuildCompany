# БудРемонт — веб-сайт компанії

Сайт ремонтно-будівельної компанії: публічні сторінки, кабінет клієнта, адмін-панель. Стек: **React (Vite)**, **React Router** (`HashRouter`), **Tailwind CSS**, **Firebase** (Firestore, Auth). Збірка розрахована на публікацію на **GitHub Pages**.

## Структура репозиторію

```
BuildCompany/
├── config/                 # Конфігурація збірки та лінтера
│   ├── vite.config.js      # Vite: base `/` у dev, `/BuildCompany/` у production
│   ├── eslint.config.js
│   └── env.example         # Зразок змінних для .env (скопіюйте в корінь як .env)
├── docs/                   # За потреби — локальні нотатки (Markdown у git не комітяться)
├── firebase/               # Правила та індекси Firestore
│   ├── firestore.rules
│   └── firestore.indexes.json
├── firebase.json             # Конфіг Firebase CLI (залишається в корені)
├── src/                    # Код додатка
├── index.html
├── package.json
└── README.md
```

## Вимоги

- Node.js 18+ (рекомендовано LTS)
- npm

## Локальний запуск

```bash
git clone <url-репозиторію>
cd BuildCompany
npm install
```

Скопіюйте `config/env.example` у файл **`.env`** у корені проєкту й заповніть значення з Firebase Console → *Project settings* → *Your apps* → веб-додаток.

```bash
npm run dev
```

Відкрийте в браузері адресу, яку покаже Vite (зазвичай `http://localhost:5173/#/` — без префікса репозиторію у шляху).

## Скрипти

| Команда | Опис |
|--------|------|
| `npm run dev` | Режим розробки з HMR |
| `npm run build` | Продакшн-збірка в `dist/` |
| `npm run preview` | Перегляд зібраного `dist` локально |
| `npm run lint` | ESLint |
| `npm run deploy` | Збірка + публікація `dist` на гілку `gh-pages` (потрібен `gh-pages`) |
| `npm run deploy:firestore` | Деплой лише правил Firestore |

## Firebase

1. Увімкніть **Authentication** → методи **Email/Password** та **Google** (за потреби).
2. Створіть базу **Firestore** (режим за правилами вашого проєкту).
3. Задеплойте правила: `npm run deploy:firestore` (залогіньтесь у CLI: `npx firebase-tools@latest login`, проєкт: `firebase use <PROJECT_ID>`).
4. **Адміністратор:** після першої реєстрації відкрийте Firestore → колекція `users` → документ з вашим `uid` → поле `role` змініть на `admin` (вручну).

**Storage** у проєкті не використовується; зображення — зовнішні URL у полях послуг і портфоліо.

## Деплой на GitHub Pages

1. У **`config/vite.config.js`** для продакшн-збірки задано **`base: '/BuildCompany/'`** (має збігатися з назвою репозиторію на GitHub).
2. У репозиторії: **Settings → Pages → Source: Deploy from a branch → branch `gh-pages` / `(root)`**.
3. У Firebase Console → **Authentication → Settings → Authorized domains** додайте домен `username.github.io`.

```bash
npm run deploy
```

Застосунок використовує **`HashRouter`**, тому URL мають вигляд  
`https://username.github.io/BuildCompany/#/services` — це нормально для GitHub Pages.

## Ліцензія та використання

У межах навчального курсу; копірайт у футері сайту: **© 2026 БудРемонт**.
