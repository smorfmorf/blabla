import crypto from "crypto";
import { createInterface } from "readline";
import fs from "fs";
import { writeFile, readFile, access } from "fs/promises";

class VKOAuth {
  static token = null;

  constructor(client_id) {
    this.client_id = client_id;
  }

  getToken() {
    return VKOAuth.token;
  }

  // Генерация code_verifier
  generateCodeVerifier() {
    const chars =
      "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-";
    let verifier = "";
    for (let i = 0; i < 64; i++) {
      verifier += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return verifier;
  }

  // Получение токенов
  async getTokens() {
    try {
      const code_verifier = this.generateCodeVerifier();
      // console.log(chalk.red("code_verifier: ", code_verifier));
      console.log("code_verifier: ", code_verifier);

      const state = "state_" + Date.now();

      // Создаем code_challenge
      const hash = crypto
        .createHash("sha256")
        .update(code_verifier)
        .digest("base64");

      // console.log(chalk.blue("hash: ", hash));
      console.log("hash: ", hash);

      const code_challenge = hash
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");

      //! END HASH TO URL

      // console.log(chalk.green("code_challenge: ", code_challenge));
      console.log("code_challenge: ", code_challenge);

      // Ссылка для авторизации
      const authorize_url = `https://id.vk.com/authorize?response_type=code&client_id=${this.client_id}&redirect_uri=https://oauth.vk.com/blank.html&state=${state}&code_challenge=${code_challenge}&code_challenge_method=S256&scope=wall groups photos`;

      console.log("Откройте ссылку в браузере:");
      console.log(authorize_url);

      // Ждем ввод URL редиректа
      const readline = createInterface({
        input: process.stdin,
        output: process.stdout,
      });

      //! END Create Authorize URL
      const redirectUrl = await new Promise((resolve) => {
        readline.question("Вставьте URL редиректа: ", (url) => {
          readline.close();
          resolve(url);
        });
      });

      //Шаг Separate Парсим параметры code и deviceId
      const urlObj = new URL(redirectUrl);
      const code = urlObj.searchParams.get("code");
      const device_id = urlObj.searchParams.get("device_id");

      if (!code || !device_id) {
        throw new Error("Не удалось извлечь code или device_id");
      }

      // Получаем токены последний шаг Exchange Code for Tokens
      const params = new URLSearchParams();
      params.append("grant_type", "authorization_code");
      params.append("code", code);
      params.append("code_verifier", code_verifier);
      params.append("client_id", this.client_id);
      params.append("redirect_uri", "https://oauth.vk.com/blank.html");
      params.append("device_id", device_id);
      params.append("state", state);

      const response = await fetch("https://id.vk.com/oauth2/auth", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params,
      });

      if (!response.ok) {
        throw new Error(`Ошибка HTTP: ${response.status}`);
      }

      const tokens = await response.json();

      // Сохраняем в файл
      await writeFile(
        "../tokens.json",
        JSON.stringify(
          {
            ...tokens,
            device_id,
            state,
            last_updated: new Date().toISOString(),
          },
          null,
          2
        )
      );

      VKOAuth.token = tokens.access_token;

      console.log("✅ Токены получены и сохранены");
      return tokens;
    } catch (error) {
      console.error("❌ Ошибка при получении токенов:", error.message);
      throw error;
    }
  }

  // Обновление токенов
  async refreshTokens() {
    try {
      const tokensData = await readFile("../tokens.json", "utf8");
      const tokens = JSON.parse(tokensData);

      const params = new URLSearchParams();
      params.append("grant_type", "refresh_token");
      params.append("refresh_token", tokens.refresh_token);
      params.append("client_id", this.client_id);
      params.append("device_id", tokens.device_id);
      params.append("state", tokens.state);

      const response = await fetch("https://id.vk.com/oauth2/auth", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params,
      });

      if (!response.ok) {
        throw new Error(`Ошибка HTTP: ${response.status}`);
      }

      const newTokens = await response.json();

      // Сохраняем новые токены
      await writeFile(
        "../tokens.json",
        JSON.stringify(
          {
            ...newTokens,
            device_id: tokens.device_id,
            state: tokens.state,
            last_updated: new Date().toISOString(),
          },
          null,
          2
        )
      );

      VKOAuth.token = newTokens.access_token;

      console.log("✅ Токены обновлены");
      return newTokens;
    } catch (error) {
      console.error("❌ Ошибка при обновлении токенов:", error.message);
      throw error;
    }
  }

  // Получение валидных токенов, если не получился рефреш => делаем запрос за новыми.
  async getValidTokens() {
    try {
      // Пробуем обновить существующие токены
      return await this.refreshTokens();
    } catch (error) {
      // Если не получилось - получаем новые
      console.log("🔄 Получаем новые токены...");
      return await this.getTokens();
    }
  }
}

// Cоздание экземпляра токена (обновление каждые 50 мин)
async function startAutoRefresh(APP_ID) {
  //! ВАЖНО НЕ ЗАБЫТЬ ИЗМЕНИТЬ: Конструктор принимает ID приложения
  const vk = new VKOAuth(APP_ID);
  console.log("🚀 Запуск автоматического обновления токенов каждые 50м ...");

  // Смотрим есть ли файл с токеном, если нет сразу делаем запрос за токенами и пишем их в файл
  try {
    await access("../tokens.json");
    console.log("📁 Файл tokens.json найден");
  } catch (error) {
    console.log("📁 Файл tokens.json не найден, получаем токены...");
    await vk.getTokens();
  }

  // Запускаем обновление каждую минуту работает в рантайме
  setInterval(async () => {
    try {
      console.log(
        `\n🔄 Попытка обновления токенов: ${new Date().toLocaleTimeString()}`
      );
      await vk.getValidTokens();
      console.log("✅ Успешно");
    } catch (error) {
      console.log("❌ Ошибка, но продолжаем работу...");
    }
  }, 60 * 1000 * 50); // 1 минута

  //! Первое обновление сразу при старте (для теста делал)
  await new Promise((resolve, reject) =>
    setTimeout(async () => {
      try {
        console.log("\n🔄 Первая попытка обновления...");
        await vk.getValidTokens();
        resolve("ok");
      } catch (error) {
        console.log("❌ Первое обновление не удалось, продолжаем...");
        reject(error);
      }
    }, 5000)
  );

  return vk;
}

const FILE = "../config.json";
let configData = {};

if (fs.existsSync(FILE)) {
  try {
    const fileContent = fs.readFileSync(FILE, "utf8");
    configData = JSON.parse(fileContent);
  } catch (error) {
    console.error("Ошибка чтения конфига:", error);
  }
}

const appVKOauth = await startAutoRefresh(configData.APP_ID).catch((err) =>
  console.error("Ошибка:", err)
);

export default appVKOauth;
