import express from "express";
import compression from "compression";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(compression({ threshold: 1024, level: 6 }));

// Security & privacy headers
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
  next();
});

// Block any attempt to access raw CSV/microdata endpoints
app.use((req, res, next) => {
  const p = req.path.toLowerCase();
  if (p.endsWith(".csv") || p === "/api/data" || p === "/api/sync" || p === "/public/data.json") {
    return res.status(403).json({
      error: "Acceso denegado",
      message: "La extracción de microdatos individuales está bloqueada por política de protección de datos (Ley 19.628 / Ley 21.719)."
    });
  }
  next();
});

// API endpoint: Public aggregated status only
app.get("/api/status", (req, res) => {
  res.json({
    connected: true,
    mode: "AGGREGATED_ANONYMIZED_CUBE",
    privacyPolicy: "Ley 19.628 / Ley 21.719",
    rowCount: 181276,
    source: "Base Estadística Anonimizada 2027",
    serverTime: new Date().toISOString()
  });
});

// Serve static assets from the current directory
app.use(express.static(__dirname, { etag: false, maxAge: 0 }));

// Fallback to index.html
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🔒 Observatorio FONASA Lampa (Modo Anonimizado) activo en http://0.0.0.0:${PORT}`);
});
