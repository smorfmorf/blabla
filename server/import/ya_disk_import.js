const config = require(__dirname + "/../config.json");
const info = require("ya-disk");
const fs = require("fs");
const path = require("path");
const axios = require("axios");
const { writeFile, unlink } = require("fs/promises");
const { meta } = require("ya-disk");

const API_TOKEN = config.oauthToken;

//!Флаг чтобы всегда был первый запуск со скачиванием
let FLG = false;

async function ya_diskImport() {
  console.log("FLG: ", FLG);

  const FILE = path.join(__dirname, "../config.json");
  let configData = {};

  if (fs.existsSync(FILE)) {
    try {
      const fileContent = fs.readFileSync(FILE, "utf8");
      configData = JSON.parse(fileContent);
    } catch (error) {
      console.error("Ошибка чтения конфига:", error);
    }
  }

  const lastUpdateFile = path.join(__dirname, "lastUpdate.json");
  let lastUpdateData = {};

  // читаем прошлые обновления
  if (fs.existsSync(lastUpdateFile)) {
    try {
      lastUpdateData = JSON.parse(fs.readFileSync(lastUpdateFile, "utf8"));
    } catch (err) {
      console.error("Ошибка чтения lastUpdate.json:", err);
    }
  }

  try {
    for (let station of configData.listPosts) {
      let metaData = null;
      try {
        const metaGet = await meta.get(
          API_TOKEN,
          `/HYDRO/graph_hydro/${station}.json`,
          {
            fields: "name,path,modified,created ",
          }
        );

        metaData = metaGet;
        console.log("metaData: ", metaData);

        console.log(`${metaGet.name} (${metaGet.path})`);
      } catch (error) {
        console.error("Ошибка чтения метаданных:", error);
      }

      if (
        FLG &&
        lastUpdateData[station] &&
        lastUpdateData[station] === metaData.modified
      ) {
        console.log("🤯 station: Skip данные не изменились", station);
        continue;
      }

      console.log("station: Start", station);
      const href = await info.download.link(
        API_TOKEN,
        `disk:/HYDRO/graph_hydro/${station}.json`
      );
      //   console.log("href: ", href);
      const { data } = await axios.get(href.href);

      await writeFile(
        path.join(
          __dirname,
          `../../Public/assets/jsons/graph_hydro/${station}.json`
        ),
        JSON.stringify(data, null, 2)
      );
      console.log("\x1b[1m\x1b[34m%s\x1b[0m", "☑️ Запись новых данных: ");

      //! обновляем только если реально скачали новые данные
      lastUpdateData[station] = metaData.modified;
    }

    //! сохраняем все обновления
    await writeFile(lastUpdateFile, JSON.stringify(lastUpdateData, null, 2));

    const href = await info.download.link(
      API_TOKEN,
      `disk:/HYDRO/bulletin/bulletin.json`
    );

    const { data } = await axios.get(href.href);
    console.log("Data: axios ", data);

    await writeFile(
      path.join(__dirname, `../../Public/assets/jsons/bulletin.json`),
      JSON.stringify(data, null, 2)
    );

    // //TODO не забыть раскоментить
    // if (!FLG) {
    //   console.log(
    //     "\x1b[33m%s\x1b[0m",
    //     "Скачиваю все отчеты (allReport) при первом запуске"
    //   );
    //   const href = await info.download.link(
    //     API_TOKEN,
    //     `disk:/HYDRO/report/report.json`
    //   );

    //   const { data } = await axios.get(href.href);
    //   console.log("Data: axios ", data);

    //   await writeFile(
    //     path.join(__dirname, `../../Public/assets/jsons/data/allReports.json`),
    //     JSON.stringify(data, null, 2)
    //   );
    // }

    FLG = true;
  } catch (err) {
    console.error("Скачка с яндекса не доступна");
  }
}

module.exports = { ya_diskImport };
