import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { createServer } from "http";
import axios from "axios";

async function startServer() {
  const app = express();
  const httpServer = createServer(app);

  const PORT = process.env.PORT || 3000;

  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  app.get("/api/health", (req, res) => res.json({ status: "ok" }));

  // Asaas API Proxies
  const ASAAS_API_KEY = process.env.VITE_ASAAS_API_KEY || "$aact_prod_000MzkwODA2MWY2OGM3MWRlMDU2NWM3MzJlNzZmNGZhZGY6OmMwYzk5YWJjLWMwOWUtNGE4My1hYjMzLTI5NjI5M2QyMzFjMDo6JGFhY2hfYTQ1NmNkMjQtYjM1ZS00ZjA5LWIwZTYtMjU0OWJiMTk1ZTg4";
  const ASAAS_API_URL = "https://www.asaas.com/api/v3";

  app.get("/api/asaas/customers", async (req, res) => {
    try {
      const { email, cpfCnpj } = req.query;
      const response = await axios.get(`${ASAAS_API_URL}/customers`, {
        params: { email, cpfCnpj },
        headers: { access_token: ASAAS_API_KEY }
      });
      res.json(response.data);
    } catch (error: any) {
      console.error("Asaas Customer Error:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json(error.response?.data || { message: error.message });
    }
  });

  app.post("/api/asaas/customers", async (req, res) => {
    try {
      const response = await axios.post(`${ASAAS_API_URL}/customers`, req.body, {
        headers: { access_token: ASAAS_API_KEY }
      });
      res.json(response.data);
    } catch (error: any) {
      console.error("Asaas Create Customer Error:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json(error.response?.data || { message: error.message });
    }
  });

  app.post("/api/asaas/payments", async (req, res) => {
    try {
      const response = await axios.post(`${ASAAS_API_URL}/payments`, req.body, {
        headers: { access_token: ASAAS_API_KEY }
      });
      res.json(response.data);
    } catch (error: any) {
      console.error("Asaas Create Payment Error:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json(error.response?.data || { message: error.message });
    }
  });

  app.get("/api/asaas/payments/:id/identificationField", async (req, res) => {
    try {
      const response = await axios.get(`${ASAAS_API_URL}/payments/${req.params.id}/identificationField`, {
        headers: { access_token: ASAAS_API_KEY }
      });
      res.json(response.data);
    } catch (error: any) {
      console.error("Asaas Identification Error:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json(error.response?.data || { message: error.message });
    }
  });

  app.delete("/api/asaas/payments/:id", async (req, res) => {
    try {
      const response = await axios.delete(`${ASAAS_API_URL}/payments/${req.params.id}`, {
        headers: { access_token: ASAAS_API_KEY }
      });
      res.json(response.data);
    } catch (error: any) {
      console.error("Asaas Delete Payment Error:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json(error.response?.data || { message: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(Number(PORT), "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
