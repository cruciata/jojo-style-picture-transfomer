import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("counter.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS stats (
    id INTEGER PRIMARY KEY,
    count INTEGER DEFAULT 0
  );
  INSERT OR IGNORE INTO stats (id, count) VALUES (1, 0);
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get("/api/counter", (req, res) => {
    const row = db.prepare("SELECT count FROM stats WHERE id = 1").get() as { count: number };
    res.json({ count: row.count });
  });

  app.post("/api/counter/increment", (req, res) => {
    db.prepare("UPDATE stats SET count = count + 1 WHERE id = 1").run();
    const row = db.prepare("SELECT count FROM stats WHERE id = 1").get() as { count: number };
    res.json({ count: row.count });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
