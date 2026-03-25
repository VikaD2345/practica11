const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const { nanoid } = require("nanoid");

const app = express();
app.use(express.json());
app.use(cors());

const PORT = 3001;

// ─── Токены ────────────────────────────────────────────────────────────────
const ACCESS_SECRET  = "laptop_rbac_access_2025";
const REFRESH_SECRET = "laptop_rbac_refresh_2025";
const ACCESS_EXPIRES_IN  = "15m";
const REFRESH_EXPIRES_IN = "7d";

// ─── Хранилища ─────────────────────────────────────────────────────────────
// { id, email, first_name, last_name, passwordHash, role, isBlocked }
let users = [];

// { id, title, category, description, price, image }
let products = [
  {
    id: nanoid(), title: "Apple MacBook Air M2", category: "Apple",
    description: "13.6\", чип M2, 8 ГБ RAM, 256 ГБ SSD. Лёгкий и быстрый.",
    price: 119990,
    image: "https://images.unsplash.com/photo-1611186871525-5efa0d6766d6?w=600&q=80"
  },
  {
    id: nanoid(), title: "ASUS ROG Strix G15", category: "Игровые",
    description: "15.6\" 144Hz, Ryzen 9, RTX 3070, 16 ГБ RAM.",
    price: 139990,
    image: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=600&q=80"
  },
  {
    id: nanoid(), title: "Lenovo ThinkPad X1 Carbon", category: "Бизнес",
    description: "14\" IPS, Intel i7, 16 ГБ RAM, 512 ГБ SSD.",
    price: 124990,
    image: "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?w=600&q=80"
  },
  {
    id: nanoid(), title: "Dell XPS 15", category: "Мультимедиа",
    description: "15.6\" OLED 3.5K, Intel i9, 32 ГБ RAM, 1 ТБ SSD.",
    price: 179990,
    image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600&q=80"
  },
  {
    id: nanoid(), title: "Acer Aspire 5", category: "Бюджетные",
    description: "15.6\" FHD, Ryzen 5, 8 ГБ RAM, 512 ГБ SSD.",
    price: 54990,
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80"
  },
  {
    id: nanoid(), title: "HP Spectre x360", category: "Мультимедиа",
    description: "13.5\" OLED, Intel i7, 16 ГБ RAM, 512 ГБ SSD. Трансформер 2-в-1.",
    price: 134990,
    image: "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?w=600&q=80"
  },
];

const refreshTokens = new Set();

// ─── Генерация токенов ──────────────────────────────────────────────────────
function generateAccessToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, first_name: user.first_name, role: user.role },
    ACCESS_SECRET,
    { expiresIn: ACCESS_EXPIRES_IN }
  );
}

function generateRefreshToken(user) {
  return jwt.sign(
    { sub: user.id, email: user.email, first_name: user.first_name, role: user.role },
    REFRESH_SECRET,
    { expiresIn: REFRESH_EXPIRES_IN }
  );
}

// ─── Middleware: проверка JWT ───────────────────────────────────────────────
function authMiddleware(req, res, next) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Missing or invalid Authorization header" });
  }
  try {
    req.user = jwt.verify(token, ACCESS_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
}

// ─── Middleware: проверка роли ──────────────────────────────────────────────
// Роли: user < seller < admin
// Передаём массив разрешённых ролей
function roleMiddleware(allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: "Forbidden: недостаточно прав" });
    }
    next();
  };
}

// ─── AUTH ───────────────────────────────────────────────────────────────────

// POST /api/auth/register — Гость
app.post("/api/auth/register", async (req, res) => {
  console.log("[register] body:", req.body); // отладка
  const { email, first_name, last_name, password, role } = req.body;
  if (!email || !first_name || !last_name || !password) {
    return res.status(400).json({ error: "email, first_name, last_name и password обязательны" });
  }
  if (users.some((u) => u.email === email)) {
    return res.status(409).json({ error: "Пользователь с таким email уже существует" });
  }
  const validRoles = ["user", "seller", "admin"];
  const userRole = validRoles.includes(role) ? role : "user";
  const passwordHash = await bcrypt.hash(password, 10);
  const user = { id: nanoid(), email, first_name, last_name, passwordHash, role: userRole, isBlocked: false };
  users.push(user);
  console.log("[register] создан пользователь с ролью:", userRole);
  res.status(201).json({ id: user.id, email, first_name, last_name, role: user.role });
});

// POST /api/auth/login — Гость
app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "email и password обязательны" });
  }
  const user = users.find((u) => u.email === email);
  if (!user) return res.status(401).json({ error: "Неверные учётные данные" });

  if (user.isBlocked) return res.status(403).json({ error: "Аккаунт заблокирован" });

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) return res.status(401).json({ error: "Неверные учётные данные" });

  const accessToken  = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);
  refreshTokens.add(refreshToken);
  res.json({ accessToken, refreshToken });
});

// POST /api/auth/refresh — Гость
app.post("/api/auth/refresh", (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) return res.status(400).json({ error: "refreshToken обязателен" });
  if (!refreshTokens.has(refreshToken)) return res.status(401).json({ error: "Недействительный refresh token" });

  try {
    const payload = jwt.verify(refreshToken, REFRESH_SECRET);
    const user = users.find((u) => u.id === payload.sub);
    if (!user) return res.status(401).json({ error: "Пользователь не найден" });

    refreshTokens.delete(refreshToken);
    const newAccess  = generateAccessToken(user);
    const newRefresh = generateRefreshToken(user);
    refreshTokens.add(newRefresh);
    res.json({ accessToken: newAccess, refreshToken: newRefresh });
  } catch {
    return res.status(401).json({ error: "Недействительный или просроченный refresh token" });
  }
});

// GET /api/auth/me — Пользователь (любая роль)
app.get("/api/auth/me", authMiddleware, (req, res) => {
  const user = users.find((u) => u.id === req.user.sub);
  if (!user) return res.status(404).json({ error: "Пользователь не найден" });
  res.json({ id: user.id, email: user.email, first_name: user.first_name, last_name: user.last_name, role: user.role, isBlocked: user.isBlocked });
});

// ─── USERS (только admin) ───────────────────────────────────────────────────

// GET /api/users
app.get("/api/users", authMiddleware, roleMiddleware(["admin"]), (req, res) => {
  res.json(users.map(({ passwordHash, ...u }) => u));
});

// GET /api/users/:id
app.get("/api/users/:id", authMiddleware, roleMiddleware(["admin"]), (req, res) => {
  const user = users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: "Пользователь не найден" });
  const { passwordHash, ...safe } = user;
  res.json(safe);
});

// PUT /api/users/:id — обновить данные
app.put("/api/users/:id", authMiddleware, roleMiddleware(["admin"]), async (req, res) => {
  const index = users.findIndex((u) => u.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Пользователь не найден" });

  const { first_name, last_name, email, role } = req.body;
  users[index] = {
    ...users[index],
    ...(first_name && { first_name }),
    ...(last_name  && { last_name }),
    ...(email      && { email }),
    ...(role       && { role }),
  };
  const { passwordHash, ...safe } = users[index];
  res.json(safe);
});

// DELETE /api/users/:id — заблокировать пользователя
app.delete("/api/users/:id", authMiddleware, roleMiddleware(["admin"]), (req, res) => {
  const index = users.findIndex((u) => u.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Пользователь не найден" });

  users[index].isBlocked = true;
  res.json({ message: "Пользователь заблокирован", id: req.params.id });
});

// ─── PRODUCTS ───────────────────────────────────────────────────────────────

// GET /api/products — user, seller, admin
app.get("/api/products", authMiddleware, roleMiddleware(["user", "seller", "admin"]), (req, res) => {
  res.json(products);
});

// GET /api/products/:id — user, seller, admin
app.get("/api/products/:id", authMiddleware, roleMiddleware(["user", "seller", "admin"]), (req, res) => {
  const product = products.find((p) => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: "Товар не найден" });
  res.json(product);
});

// POST /api/products — seller, admin
app.post("/api/products", authMiddleware, roleMiddleware(["seller", "admin"]), (req, res) => {
  const { title, category, description, price, image } = req.body;
  if (!title || !category || !description || price === undefined) {
    return res.status(400).json({ error: "title, category, description и price обязательны" });
  }
  const product = {
    id: nanoid(), title, category, description, price: Number(price),
    image: image || "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&q=80",
  };
  products.push(product);
  res.status(201).json(product);
});

// PUT /api/products/:id — seller, admin
app.put("/api/products/:id", authMiddleware, roleMiddleware(["seller", "admin"]), (req, res) => {
  const index = products.findIndex((p) => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Товар не найден" });
  const { title, category, description, price, image } = req.body;
  products[index] = {
    ...products[index],
    ...(title       && { title }),
    ...(category    && { category }),
    ...(description && { description }),
    ...(price !== undefined && { price: Number(price) }),
    ...(image       && { image }),
  };
  res.json(products[index]);
});

// DELETE /api/products/:id — только admin
app.delete("/api/products/:id", authMiddleware, roleMiddleware(["admin"]), (req, res) => {
  const index = products.findIndex((p) => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Товар не найден" });
  products.splice(index, 1);
  res.status(204).send();
});

// ─── Запуск ─────────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  Сервер: http://localhost:${PORT}`);
  console.log(`\n📋 Права доступа:`);
  console.log(`   user   — просмотр товаров, /api/auth/me`);
  console.log(`   seller — user + создание/редактирование товаров`);
  console.log(`   admin  — seller + удаление товаров + управление пользователями`);
  console.log(`\n🔑 Чтобы создать admin: зарегистрируйся и в коде поменяй role вручную,`);
  console.log(`   или используй POST /api/auth/register с полем "role":"admin"`);
});
