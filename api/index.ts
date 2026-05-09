import express, { type Request, type Response, type NextFunction } from "express";
import { registerRoutes } from "../server/routes";
import { setupAuth } from "../server/auth";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

setupAuth(app);

// Lazy-initialize routes once per cold start
let initPromise: Promise<void> | null = null;

function init(): Promise<void> {
  if (!initPromise) {
    initPromise = registerRoutes(app).then(() => {
      app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
        const status = err.status || err.statusCode || 500;
        res.status(status).json({ message: err.message || "Internal Server Error" });
      });
    });
  }
  return initPromise;
}

export default async function handler(req: Request, res: Response) {
  await init();
  app(req, res);
}
