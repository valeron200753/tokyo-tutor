
import {
  createHmac,
  timingSafeEqual,
} from "node:crypto";

interface TelegramUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  language_code?: string;
}

interface TelegramInitData {
  user: TelegramUser;
  auth_date: number;
}

export function verifyTelegramInitData(
  initData: string
): TelegramInitData | null {
  const botToken = process.env.BOT_TOKEN;

  if (!botToken || !initData) {
    return null;
  }

  try {
    const params = new URLSearchParams(initData);
    const receivedHash = params.get("hash");

    if (!receivedHash || !/^[a-f0-9]{64}$/i.test(receivedHash)) {
      return null;
    }

    params.delete("hash");

    const dataCheckString = Array.from(params.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, value]) => `${key}=${value}`)
      .join("\n");

    const secretKey = createHmac(
      "sha256",
      "WebAppData"
    )
      .update(botToken)
      .digest();

    const calculatedHash = createHmac(
      "sha256",
      secretKey
    )
      .update(dataCheckString)
      .digest();

    const receivedHashBuffer = Buffer.from(receivedHash, "hex");

    if (
      receivedHashBuffer.length !== calculatedHash.length ||
      !timingSafeEqual(receivedHashBuffer, calculatedHash)
    ) {
      return null;
    }

    const authDate = Number(params.get("auth_date"));

    if (!Number.isFinite(authDate)) {
      return null;
    }

    const currentTime = Math.floor(Date.now() / 1000);

    // Не приймаємо дані старші за 24 години
    if (
      authDate > currentTime + 60 ||
      currentTime - authDate > 86400
    ) {
      return null;
    }

    const userData = params.get("user");

    if (!userData) {
      return null;
    }

    const user = JSON.parse(userData) as TelegramUser;

    if (
      !Number.isSafeInteger(user.id) ||
      user.id <= 0 ||
      typeof user.first_name !== "string" ||
      !user.first_name.trim()
    ) {
      return null;
    }

    return {
      user,
      auth_date: authDate,
    };
  } catch {
    return null;
  }
}
