//  const express = require("express");
//  const cors = require("cors");
//  const helmet = require("helmet");
//  const morgan = require("morgan");
//  const rateLimit = require("express-rate-limit");

//  const { notFound, errorHandler } = require("./middleware/error");
//  const authRoutes = require("./routes/auth.routes");
//  const watchRoutes = require("./routes/watch.routes");
//  const orderRoutes = require("./routes/order.routes");
//  const statsRoutes = require("./routes/stats.routes");

//  const app = express();

//  app.use(helmet());
//  app.use(express.json({ limit: "1mb" }));

//  const origin = process.env.CLIENT_ORIGIN || "*";
//  app.use(cors({ origin, credentials: true }));

//  app.use(morgan("dev"));

//  app.use(rateLimit({
//    windowMs: 10 * 60 * 1000,
//    limit: 200,
//    standardHeaders: true,
//    legacyHeaders: false
//  }));


// const express = require("express");
// const cors = require("cors");
// const helmet = require("helmet");
// const morgan = require("morgan");
// const rateLimit = require("express-rate-limit");
// const path = require("path");

// const { notFound, errorHandler } = require("./middleware/error");
// const authRoutes = require("./routes/auth.routes");
// const watchRoutes = require("./routes/watch.routes");
// const orderRoutes = require("./routes/order.routes");
// const statsRoutes = require("./routes/stats.routes");

// const app = express();

// // ====== MIDDLEWARE ======
// app.use(helmet());
// app.use(express.json({ limit: "1mb" }));
// app.use(cors({ origin: "*", credentials: true }));
// app.use(morgan("dev"));

// app.use(
//   rateLimit({
//     windowMs: 10 * 60 * 1000,
//     limit: 200,
//   })
// );

// ====== FRONTEND ======
// const clientPath = path.join(__dirname, "../../client");

// app.use(express.static(clientPath));

// // главная страница
// app.get("/", (req, res) => {
//   res.sendFile(path.join(clientPath, "pages", "index.html"));
// });

// ====== FRONTEND ======
// const clientPath = path.join(__dirname, "../../client");

// // раздаём ВСЮ статику: css, js, images
// app.use(express.static(clientPath));

// // главная страница
// app.get("/", (req, res) => {
//   res.sendFile(path.join(clientPath, "pages", "index.html"));
// });



// // ====== API ======
// app.get("/api/health", (req, res) =>
//   res.json({ ok: true, ts: new Date().toISOString() })
// );

// app.use("/api/auth", authRoutes);
// app.use("/api/watches", watchRoutes);
// app.use("/api/orders", orderRoutes);
// app.use("/api/stats", statsRoutes);

// // ====== ERRORS ======
// app.use(notFound);
// app.use(errorHandler);

// module.exports = app;


const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const path = require("path");

const { notFound, errorHandler } = require("./middleware/error");
const authRoutes = require("./routes/auth.routes");
const watchRoutes = require("./routes/watch.routes");
const orderRoutes = require("./routes/order.routes");
const statsRoutes = require("./routes/stats.routes");

const app = express();

// ===== middleware =====
app.use(helmet());
app.use(express.json({ limit: "1mb" }));
app.use(cors({ origin: "*", credentials: true }));
app.use(morgan("dev"));

app.use(rateLimit({
  windowMs: 10 * 60 * 1000,
  limit: 200
}));

// ===== FRONTEND =====
const clientPath = path.join(__dirname, "../../client");
const pagesPath = path.join(clientPath, "pages");

// CSS / JS / картинки
app.use(express.static(clientPath));

// HTML страницы
app.get("/", (req, res) => {
  res.sendFile(path.join(pagesPath, "index.html"));
});

app.get("/index.html", (req, res) => {
  res.sendFile(path.join(pagesPath, "index.html"));
});


app.get("/orders.html", (req, res) => {
  res.sendFile(path.join(pagesPath, "orders.html"));
});

app.get("/cart.html", (req, res) => {
  res.sendFile(path.join(pagesPath, "cart.html"));
});

app.get("/login.html", (req, res) => {
  res.sendFile(path.join(pagesPath, "login.html"));
});

app.get("/product.html", (req, res) => {
  res.sendFile(path.join(pagesPath, "product.html"));
});

// ===== API =====
app.get("/api/health", (req, res) => {
  res.json({ ok: true });
});

app.use("/api/auth", authRoutes);
app.use("/api/watches", watchRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/stats", statsRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;





