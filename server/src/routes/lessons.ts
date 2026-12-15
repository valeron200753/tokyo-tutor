
import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth, requireTeacher } from "../middleware/auth.js";


const router = Router();


// GET /api/lessons
// Отримуємо заняття поточного користувача
router.get("/", requireAuth, async (_req, res) => {
  try {
    const user = res.locals.user;

    // Формуємо фільтр залежно від ролі
    let where;

    if (user.role === "STUDENT") {
      where = {
        studentId: user.id,
      };
    } else if (user.role === "TEACHER") {
      where = {
        teacherId: user.id,
      };
    } else {
      return res.status(403).json({
        error: "Недостатньо прав для перегляду занять",
      });
    }

    // Отримуємо заняття з бази даних
    const lessons = await prisma.lesson.findMany({
      where,
      orderBy: {
        startsAt: "asc",
      },
      select: {
        id: true,
        title: true,
        startsAt: true,
        durationMinutes: true,
        price: true,
        status: true,

        teacher: {
          select: {
            id: true,
            name: true,
          },
        },

        student: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return res.status(200).json({
      success: true,
      lessons,
    });
  } catch (error) {
    console.error("Get lessons error:", error);

    return res.status(500).json({
      error: "Не вдалося отримати список занять",
    });
  }
});


// POST /api/lessons
// Учень бронює вільний часовий слот
router.post("/", requireAuth, async (req, res) => {
  try {
    // Отримуємо ID слота з запиту
    const { scheduleId } = req.body;

    // Перевіряємо правильність ID
    if (
      !Number.isInteger(scheduleId) ||
      scheduleId <= 0
    ) {
      return res.status(400).json({
        error: "Некоректний ID часового слота",
      });
    }

    // Отримуємо авторизованого користувача
    const student = res.locals.user;

    // Бронювати заняття можуть тільки учні
    if (student.role !== "STUDENT") {
      return res.status(403).json({
        error: "Тільки учень може бронювати заняття",
      });
    }

    // Виконуємо бронювання в транзакції
    const lesson = await prisma.$transaction(async (tx) => {
      // Атомарно намагаємося зайняти слот
      const updated = await tx.schedule.updateMany({
        where: {
          id: scheduleId,
          status: "AVAILABLE",
          startsAt: {
            gt: new Date(),
          },
        },
        data: {
          status: "BOOKED",
        },
      });

      // Якщо слот уже недоступний
      if (updated.count === 0) {
        return null;
      }

      // Отримуємо заброньований слот
      const schedule = await tx.schedule.findUnique({
        where: {
          id: scheduleId,
        },
      });

      if (!schedule) {
        throw new Error("Schedule slot not found");
      }

      // Розраховуємо тривалість заняття
      const durationMinutes = Math.round(
        (schedule.endsAt.getTime() -
          schedule.startsAt.getTime()) /
          60000
      );

      // Створюємо урок
      return tx.lesson.create({
        data: {
          title: "Індивідуальний урок",
          startsAt: schedule.startsAt,
          durationMinutes,
          status: "PENDING",

          teacherId: schedule.teacherId,
          studentId: student.id,
          scheduleId: schedule.id,
        },
      });
    });

    // Якщо слот уже зайнятий
    if (!lesson) {
      return res.status(409).json({
        error: "Цей час уже недоступний",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Заявку на заняття створено",
      lesson,
    });
  } catch (error) {
    console.error("Create lesson error:", error);

    return res.status(500).json({
      error: "Не вдалося створити заявку на заняття",
    });
  }
});

// PATCH /api/lessons/:id/status
// Викладач підтверджує або відхиляє заявку
router.patch("/:id/status", requireAuth, requireTeacher, async (req, res) => {
  try {
    // Отримуємо ID заняття з URL
    const lessonId = Number(req.params.id);

    // Отримуємо новий статус
    const { status } = req.body;

    // Перевіряємо ID
    if (!Number.isInteger(lessonId) || lessonId <= 0) {
      return res.status(400).json({
        error: "Некоректний ID заняття",
      });
    }

    // Дозволяємо тільки ці два статуси
    if (status !== "CONFIRMED" && status !== "REJECTED") {
      return res.status(400).json({
        error: "Некоректний статус заняття",
      });
    }

    // Отримуємо авторизованого викладача
    const teacher = res.locals.user;

    // Виконуємо зміну статусу в транзакції
    const lesson = await prisma.$transaction(async (tx) => {
      // Шукаємо заняття, яке належить цьому викладачу
      const existingLesson = await tx.lesson.findFirst({
        where: {
          id: lessonId,
          teacherId: teacher.id,
        },
      });

      // Якщо заняття не знайдено
      if (!existingLesson) {
        return null;
      }

      // Змінювати можна тільки очікувані заявки
      if (existingLesson.status !== "PENDING") {
        throw new Error("LESSON_ALREADY_PROCESSED");
      }

      // Змінюємо статус заняття
      const updatedLesson = await tx.lesson.update({
        where: {
          id: lessonId,
        },
        data: {
          status,
        },
      });

      // Якщо викладач відхилив заявку — звільняємо слот
      if (status === "REJECTED") {
        await tx.schedule.update({
          where: {
            id: existingLesson.scheduleId,
          },
          data: {
            status: "AVAILABLE",
          },
        });
      }

      return updatedLesson;
    });

    // Заняття не знайдено або воно не належить викладачу
    if (!lesson) {
      return res.status(404).json({
        error: "Заняття не знайдено",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        status === "CONFIRMED"
          ? "Заняття підтверджено"
          : "Заявку відхилено",
      lesson,
    });
  } catch (error) {
    // Окремо обробляємо повторну обробку заявки
    if (
      error instanceof Error &&
      error.message === "LESSON_ALREADY_PROCESSED"
    ) {
      return res.status(409).json({
        error: "Цю заявку вже оброблено",
      });
    }

    console.error("Update lesson status error:", error);

    return res.status(500).json({
      error: "Не вдалося змінити статус заняття",
    });
  }
});

export default router;
