
import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { verifyTelegramInitData } from "../utils/telegram.js";

const router = Router();

// POST /api/users
router.post("/", async (req, res) => {
  try {
    const { initData } = req.body;

    if (typeof initData !== "string" || !initData) {
      return res.status(400).json({
        error: "Telegram initData is required",
      });
    }

    // Перевіряємо справжність даних Telegram
    const telegramData = verifyTelegramInitData(initData);

    if (!telegramData) {
      return res.status(401).json({
        error: "Invalid Telegram authentication",
      });
    }

    const telegramUser = telegramData.user;

    const telegramId = String(telegramUser.id);

    const name = [
      telegramUser.first_name,
      telegramUser.last_name,
    ]
      .filter(Boolean)
      .join(" ");

    // Шукаємо користувача або створюємо нового
    const user = await prisma.user.upsert({
      where: {
        telegramId,
      },
      update: {
        name,
      },
      create: {
        telegramId,
        name,
        role: "STUDENT",
      },
      select: {
        id: true,
        telegramId: true,
        name: true,
        role: true,
        createdAt: true,
      },
    });

    return res.status(200).json({
      message: "User authenticated successfully",
      user,
    });
  } catch (error) {
    console.error("User authentication error:", error);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
});

export default router;
