
import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import {
  requireAuth,
  requireTeacher,
} from "../middleware/auth.js";

const router = Router();

// GET /api/schedule
// Отримуємо всі вільні часові слоти
router.get("/", async (_req, res) => {
  try {
    const schedule = await prisma.schedule.findMany({
      where: {
        status: "AVAILABLE",
      },
      orderBy: {
        startsAt: "asc",
      },
      select: {
        id: true,
        startsAt: true,
        endsAt: true,
        status: true,
        note: true,
      },
    });

    return res.status(200).json({
      success: true,
      schedule,
    });
  } catch (error) {
    console.error("Schedule error:", error);

    return res.status(500).json({
      success: false,
      error: "Не вдалося отримати розклад",
    });
  }
});

// POST /api/schedule
// Створюємо новий вільний часовий слот
router.post(
  "/",
  requireAuth,
  requireTeacher,
  async (req, res) => {
    try {
      const { startsAt, endsAt, note } = req.body;

      // Перевіряємо формат дат
      if (
        typeof startsAt !== "string" ||
        typeof endsAt !== "string"
      ) {
        return res.status(400).json({
          error: "Потрібно вказати дату початку та завершення",
        });
      }

      const startDate = new Date(startsAt);
      const endDate = new Date(endsAt);

      if (
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime()) ||
        endDate <= startDate ||
        startDate <= new Date()
      ) {
        return res.status(400).json({
          error: "Некоректний час заняття",
        });
      }

      if (
        note !== undefined &&
        note !== null &&
        (typeof note !== "string" || note.length > 500)
      ) {
        return res.status(400).json({
          error: "Примітка має містити не більше 500 символів",
        });
      }

      // Отримуємо ID авторизованого викладача
      const teacherId = res.locals.user.id;

      // Перевіряємо, чи немає перетину з іншим слотом
      const overlappingSlot = await prisma.schedule.findFirst({
        where: {
          teacherId,
          startsAt: {
            lt: endDate,
          },
          endsAt: {
            gt: startDate,
          },
          status: "AVAILABLE",
        },
      });

      if (overlappingSlot) {
        return res.status(409).json({
          error: "Цей час уже зайнятий у розкладі",
        });
      }

      // Зберігаємо новий слот у базі даних
      const newSlot = await prisma.schedule.create({
        data: {
          startsAt: startDate,
          endsAt: endDate,
          note: note?.trim() || null,
          teacherId,
        },
      });

      return res.status(201).json({
        success: true,
        message: "Часовий слот успішно створено",
        schedule: newSlot,
      });
    } catch (error) {
      console.error("Create schedule error:", error);

      return res.status(500).json({
        error: "Не вдалося створити часовий слот",
      });
    }
  }
);

export default router;
