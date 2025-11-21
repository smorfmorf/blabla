const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

// Папка назначения
const OUT_DIR = path.join(process.cwd());

// Папка исходника (весь проект)
const SRC_DIR = __dirname;

// Исключения
const IGNORE = [""]; // не копируем node_modules и dist

// Рекурсивное копирование через fs
function copyRecursive(src, dest) {
  const stats = fs.statSync(src);

  if (stats.isDirectory()) {
    if (!fs.existsSync(dest)) fs.mkdirSync(dest, { recursive: true });

    for (const item of fs.readdirSync(src)) {
      if (IGNORE.includes(item)) continue;

      copyRecursive(path.join(src, item), path.join(dest, item));
    }
  } else {
    fs.copyFileSync(src, dest);
  }
}

async function buildProject() {
  return new Promise((resolve, reject) => {
    console.log("\n⚙ Перекомпиляция проекта...");
    const build = spawn(
      "npx",
      ["pkg", ".", "--targets", "node18-win-x64", "--output", "start.exe"],
      {
        stdio: "inherit",
        shell: true,
      }
    );

    build.on("close", (code) => {
      if (code === 0) {
        console.log("✅ Перекомпиляция завершена успешно!");
        resolve();
      } else {
        console.error("❌ Ошибка перекомпиляции, код:", code);
        reject(code);
      }
    });
  });
}

// Основная функция
async function restore() {
  try {
    // 1️⃣ Копируем весь проект
    copyRecursive(SRC_DIR, OUT_DIR);
    console.log("Весь проект скопирован в:", OUT_DIR);
  } catch (err) {
    console.error("Ошибка при копировании:", err);
  }

  // 2️⃣ Запускаем сервер.js **из dist**, чтобы видеть все скопированные файлы
  const serverPath = path.join(OUT_DIR, "server", "express_server.js");
  if (!fs.existsSync(serverPath)) {
    console.error("server.js не найден в dist! Проверь структуру проекта.");
    return;
  }

  console.log("Запуск сервера из dist:", serverPath);

  const server = spawn(process.execPath, [serverPath], { stdio: "inherit" });

  // 👉 Когда сервер завершается
  server.on("exit", async (code) => {
    console.log("\n🛑 Сервер завершил работу с кодом", code);
    // await buildProject(); // ← пересобираем проект при завершении
    process.exit(code);
  });

  // 3️⃣ Держим консоль открытой
  process.stdin.resume();
}

// Запуск
restore();
