import "dotenv/config";
import express from "express";
import { prisma } from "./lib/prisma.js";
import usersRouter from "./routes/users.js";
import scheduleRouter from "./routes/schedule.js";
import lessonsRouter from "./routes/lessons.js";

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

app.use("/api/users", usersRouter);

app.use("/api/schedule", scheduleRouter);

app.use("/api/lessons", lessonsRouter);

app.get("/api/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.json({
      status: "ok",
      database: "connected",
      time: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Database connection error:", error);

    res.status(500).json({
      status: "error",
      database: "disconnected",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
