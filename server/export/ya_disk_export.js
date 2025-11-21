const config = require(__dirname + "/../config.json");
const fs = require("fs").promises;
const path = require("path");
const axios = require("axios");
const disk = require("ya-disk");
const { request } = require("https");
const { createReadStream } = require("fs");

const remote_path = config.remote_path;
const API_TOKEN = config.oauthToken;
let stations = config.listPosts;
const today = new Date();
const datetime = addMonth(today);

async function ya_diskExport() {
  console.log("start отправка данных:");

  for (let station of stations) {
    //TODO не забыть убрать вот это, почемуто нету доступа к нему.
    if (station === "05397") {
      continue;
    }

    let data = await get_station_info(station, datetime);
    // data: {"station_name":"Заречная Слобода","station_code":6
    // station: 05001

    if (data != "error") {
      await send_Station_info(station, data);
    } else {
      throw new Error("Ошибка сети, хабметео.");
    }
  }

  //! Обработка билютени
  const { data } = await axios.post(
    "https://meteo-dv.ru/hydro_dfo/api/water_bull_api.php",
    {
      api_key:
        "659e4e59bf285ce78dd0c91a5ab4eb6ed22513a76bb6aa941e6d63e7b147d046",
      datetime: datetime,
    }
  );

  if (data != "error") {
    await send_Station_info("bulletin", JSON.stringify(data), true);
  } else {
    throw new Error("Ошибка Сети нету доступа: к meteo-dv за bulletin.");
  }
  //! конец обработки билютени
}

async function get_station_info(station_code, datetime) {
  try {
    console.log(`запрос за файликом: ${station_code} с хабметео`);

    const { data } = await axios.get("https://khabmeteo.ru/cgi/get_hydra.php", {
      params: {
        station_code: station_code,
        datetime: datetime,
      },
    });
    console.log(`файл №${station_code} успешно скачан `);
    return JSON.stringify(data);
  } catch (err) {
    console.log(
      "\x1b[1m\x1b[31m%s\x1b[0m",
      `Error: запрос на khabmeteo файлик #${station_code} не смог скачаться `
    );
    return "error";
  }
}

//id станции, данные с сайта, флаг чтобы отправить на bulletin
async function send_Station_info(
  station,
  data_file,
  flag = false,
  report = false
) {
  try {
    // Создаю временный файл:
    const tmpPath = path.join(__dirname, `${station}.json`);
    await fs.writeFile(tmpPath, data_file, "utf8");

    let strLocation = `/HYDRO/graph_hydro/${station}.json`;

    if (flag) {
      strLocation = `/HYDRO/bulletin/${station}.json`;
    }

    if (report) {
      strLocation = `/HYDRO/report/report.json`;
    }

    const { href, method } = await disk.upload.link(
      API_TOKEN,
      //   remote_path,
      //   "\\HYDRO",
      strLocation,
      true
    );
    // стрим для записи
    const fileStream = createReadStream(tmpPath);
    console.log("href: ", href);
    console.log("method: ", method);

    const urlObj = new URL(href);

    const options = {
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: method,
    };
    const uploadStream = request(options);

    // const uploadStream2 = request({ ...parse(href), method });
    // console.log("uploadStream: ", uploadStream);
    // console.log("uploadStream2: ", uploadStream2);

    fileStream.pipe(uploadStream);
    fileStream.on("end", () => uploadStream.end());

    // Удаляю временный файл после загрузки
    uploadStream.on("close", async () => {
      await fs.unlink(tmpPath);
      console.log(`Uploaded ${station}.json`);
    });
  } catch (error) {
    console.error(error);
  }
}

function addMonth(date) {
  const newDate = new Date(date);
  newDate.setMonth(newDate.getMonth() - 1);

  const year = newDate.getFullYear();
  const month = String(newDate.getMonth() + 1).padStart(2, "0"); // Месяц от 1 до 12
  const day = String(newDate.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

module.exports = {
  ya_diskExport,
};
