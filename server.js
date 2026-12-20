import express from "express";
import { createProxyMiddleware } from "http-proxy-middleware";
import path from "node:path";
import { fileURLToPath } from "node:url";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const apiTarget = process.env.QUIZ_API_TARGET;

if (!apiTarget) {
  throw new Error(
    "Set QUIZ_API_TARGET to a local or staging PHP API URL before starting the dev server.",
  );
}

app.use(
  "/api",
  createProxyMiddleware({
    target: apiTarget,
    changeOrigin: true,
    secure: true,
    pathRewrite: { "^/api": "" }, // /api/get_questions.php → get_questions.php
  }),
);

const sendIndex = (_req, res) => res.sendFile(path.join(__dirname, "index.html"));

app.get("/", sendIndex);
app.get("/index.html", sendIndex);
app.use("/assets", express.static(path.join(__dirname, "assets")));

app.listen(3000, () => {
  console.log("Dev server running at http://localhost:3000");
});
