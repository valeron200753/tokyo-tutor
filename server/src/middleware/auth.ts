
import type { RequestHandler } from "express";
import { prisma } from "../lib/prisma.js";
import { verifyTelegramInitData } from "../utils/telegram.js";

// Перевіряємо авторизацію користувача через Telegram
export const requireAuth: RequestHandler = async (
  req,
  res,
  next
) => {
  try {
    // Отримуємо initData із заголовка запиту
    const initData = req.get("X-Telegram-Init-Data");

    if (!initData) {
      return res.status(401).json({
        error: "Authentication required",
      });
    }

    // Перевіряємо справжність Telegram-даних
    const telegramData = verifyTelegramInitData(initData);

    if (!telegramData) {
      return res.status(401).json({
        error: "Invalid Telegram authentication",
      });
    }

    // Знаходимо користувача в базі даних
    const user = await prisma.user.findUnique({
      where: {
        telegramId: String(telegramData.user.id),
      },
      select: {
        id: true,
        telegramId: true,
        name: true,
        role: true,
      },
    });

    if (!user) {
      return res.status(401).json({
        error: "User not found",
      });
    }

    // Передаємо перевіреного користувача далі
    res.locals.user = user;

    next();
  } catch (error) {
    console.error("Authentication middleware error:", error);

    return res.status(500).json({
      error: "Internal server error",
    });
  }
};

// Дозволяємо доступ тільки викладачам
export const requireTeacher: RequestHandler = (
  _req,
  res,
  next
) => {
  const user = res.locals.user;

  if (!user || user.role !== "TEACHER") {
    return res.status(403).json({
      error: "Teacher access required",
    });
  }

  next();
};
