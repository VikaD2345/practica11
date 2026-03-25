# 💻 LaptopShop RBAC — Практическое занятие 11

Магазин ноутбуков с системой ролей (RBAC) — Role-Based Access Control.

---

## 🗂 Структура проекта

```
laptop-shop-rbac/
├── backend/
│   ├── index.js          ← Express сервер, все маршруты + RBAC middleware
│   └── package.json
├── frontend/
│   ├── public/index.html
│   └── src/
│       ├── api/index.js              ← Axios + interceptors (автообновление токена)
│       ├── context/AuthContext.js    ← user, isUser, isSeller, isAdmin
│       ├── components/Navbar.js      ← навигация с бейджем роли
│       └── pages/
│           ├── CatalogPage.js        ← список ноутбуков
│           ├── ProductPage.js        ← детальная страница
│           ├── LoginPage.js
│           ├── RegisterPage.js       ← выбор роли при регистрации
│           ├── ProfilePage.js
│           └── AdminUsersPage.js     ← управление пользователями (admin)
└── README.md
```

---

## 🚀 Запуск

### 1. Установить зависимости

```bash
# Терминал 1
cd backend
npm install

# Терминал 2
cd frontend
npm install
```

### 2. Запустить

```bash
# Терминал 1 — бэкенд (порт 3001)
cd backend
node index.js

# Терминал 2 — фронтенд (порт 3000)
cd frontend
npm start
```

Открой: [http://localhost:3000](http://localhost:3000)

---

## 👥 Роли и права

| Роль | Описание |
|---|---|
| `user` | Просмотр каталога и детальных страниц товаров |
| `seller` | user + создание и редактирование товаров |
| `admin` | seller + удаление товаров + управление пользователями |

**Как получить нужную роль:** при регистрации выбери роль в выпадающем списке (учебный режим).

---

## 📡 API маршруты

| Маршрут | Метод | Доступ | Описание |
|---|---|---|---|
| `/api/auth/register` | POST | Гость | Регистрация |
| `/api/auth/login` | POST | Гость | Вход |
| `/api/auth/refresh` | POST | Гость | Обновление токенов |
| `/api/auth/me` | GET | 🔒 Любая роль | Текущий пользователь |
| `/api/users` | GET | 🔒 admin | Список пользователей |
| `/api/users/:id` | GET | 🔒 admin | Пользователь по id |
| `/api/users/:id` | PUT | 🔒 admin | Обновить пользователя |
| `/api/users/:id` | DELETE | 🔒 admin | Заблокировать пользователя |
| `/api/products` | GET | 🔒 user/seller/admin | Список товаров |
| `/api/products/:id` | GET | 🔒 user/seller/admin | Товар по id |
| `/api/products` | POST | 🔒 seller/admin | Создать товар |
| `/api/products/:id` | PUT | 🔒 seller/admin | Обновить товар |
| `/api/products/:id` | DELETE | 🔒 admin | Удалить товар |

---

## 🔐 Реализованные концепции

- **Практика 7** — bcrypt хеширование паролей
- **Практика 8** — JWT access-токен, защищённые маршруты
- **Практика 9** — refresh-токены с ротацией
- **Практика 10** — React фронтенд, Axios interceptors
- **Практика 11** — RBAC: `authMiddleware` + `roleMiddleware(["role1","role2"])`
