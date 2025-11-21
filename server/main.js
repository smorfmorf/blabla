const ya_diskImport = require("./import/ya_disk_import"); // скачка к себе
const ya_diskExport = require("./export/ya_disk_export");

async function main() {
  try {
    await ya_diskExport.ya_diskExport();
  } catch (err) {
    console.error(
      "не смог сделать запрос на хабметео, гружу с яндекса что там есть:",
      err
    );
  }

  await ya_diskImport.ya_diskImport();
}

async function runDaily() {
  // Запуск каждые 24 часа
  // const oneDay = Number(configData.timer_After_H) * 60 * 60 * 1000;
  const oneDay = 15 * 60 * 1000;
  console.log(`oneDay: ${oneDay}=> min ${oneDay / 1000 / 60}`);

  try {
    await main();
    console.log(
      "\x1b[1m\x1b[31m%s\x1b[0m",
      `Первый запуск скрипта, следующий через: ${oneDay / 1000 / 60} минут`,
      new Date().toLocaleString()
    );
  } catch (err) {
    console.error("Ошибка при первом запуске:", err);
  }

  setInterval(async () => {
    try {
      await main();
      console.log(
        "\x1b[1m\x1b[31m%s\x1b[0m",
        `Повторный запуск скрипта, следующий через: ${
          oneDay / 1000 / 60
        } минут`,
        new Date().toLocaleString()
      );
    } catch (err) {
      console.error("Ошибка при повторном запуске:", err);
    }
  }, oneDay);
}

module.exports = { runDaily };
