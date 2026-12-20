const express = require("express");
const { createProxyMiddleware } = require("http-proxy-middleware");
const path = require("path");

const app = express();

// Proxy dla wszystkich wywołań /api/... na produkcyjny backend
app.use(
  "/api",
  createProxyMiddleware({
    target: "https://www.a-biotech.pl/quiz/api",
    changeOrigin: true,
    secure: true,
    pathRewrite: { "^/api": "" }, // /api/get_questions.php → get_questions.php
  }),
);

// Serwowanie statycznych plików frontendu
app.use(express.static(path.join(__dirname, "public")));

// Uruchom serwer na porcie 3000
app.listen(3000, () => {
  console.log("Dev server running at http://localhost:3000");
});
