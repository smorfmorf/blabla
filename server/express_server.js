const path = require("path");
const fs = require("fs");
const { promises: fsp } = require("fs");
const express = require("express");
const sender = require(path.join(__dirname, "/export/ya_smtp.js"));
const getter = require(path.join(__dirname, "/import/ya_imap.js"));
const moment = require("moment");
const config = require(__dirname + "/config.json");
const { existsSync, readFileSync } = require("fs");
const imaps = require("imap-simple");
const { simpleParser } = require("mailparser");
const mainModule = require("./main.js");
const clearDSN_module = require("./export/clearReadDSN");

const { send_Station_info } = require("./export/ya_disk_export");

// запуск сразу при старте
mainModule.runDaily();
clearDSN_module.clearReadDSN();

// запуск каждые 24 часа
// setInterval(() => clearDSN_module.clearReadDSN(), 24 * 60 * 60 * 1000);

const app = express();
const awaitHandlerFactory = (middleware) => {
  return async (req, res, next) => {
    try {
      await middleware(req, res, next);
    } catch (err) {
      next(err);
    }
  };
};
app.use(express.json());
app.use(express.static(path.join(__dirname, "../Public")));

app.get("/", (req, res) => {
  res.sendFile(`${__dirname}/../Public/index.html`);
});

//! Проверка IMAP по DSN ID
async function checkDSNById(dsnId, stationId) {
  try {
    const FILE = path.join(__dirname, "./config.json");
    let config = {};
    if (existsSync(FILE)) {
      try {
        const fileContent = readFileSync(FILE, "utf8");
        config = JSON.parse(fileContent);
      } catch (error) {
        console.error("Ошибка чтения конфига:", error);
      }
    }
    // const EMAIL = "Azazelllo0011@yandex.ru" || "ugms27@yandex.ru";
    // const PASS = "glzofekdrmragswp" || "hhjzngsvcxbpcqqt";

    const configImap = {
      imap: {
        user: config.mail_login,
        password: config.mail_pass,
        host: "imap.yandex.ru",
        port: 993,
        tls: true,
        authTimeout: 10000,
      },
    };

    const connection = await imaps.connect(configImap);
    await connection.openBox("INBOX");

    // Ищем письма от mailer-daemon
    const searchCriteria = [["FROM", "mailer-daemon"], "UNSEEN"];
    const fetchOptions = { bodies: [""] };
    // markSeen: true

    const messages = await connection.search(searchCriteria, fetchOptions);

    let foundStatus = null;
    let foundUid = null;

    for (const item of messages) {
      // console.log(`uiiid:`, item.uiiid.attributes.uid);

      const all = item.parts.find((part) => part.which === "");
      const parsed = await simpleParser(all.body);

      const envelopeId = parsed.text.match(
        /Original-Envelope-Id:\s*(.+)/i
      )?.[1];
      const statusEmail = parsed.text.match(/Status:\s*(.+)/i)?.[1];

      if (envelopeId === dsnId) {
        // console.log("===>>>>", item.attributes.uid);
        foundStatus = statusEmail;
        foundUid = item.attributes.uid;
        console.log("Найден DSN для нашего письма!");
        console.log(`Статус: ${foundStatus} для stantion ${stationId}`);
      }
    }

    if (foundUid) {
      console.log("отчистка демона от яндекса");
      await connection.addFlags(foundUid, "\\Deleted");
    }
    await connection.end();

    return { foundStatus, stationId };
  } catch (err) {
    console.error("Ошибка IMAP, письмо ", err.message);
    return null;
  }
}

app.get("/report", async (req, res) => {
  //!1  читаем dsnId и stationId из файла которые получили при отправке
  const FILE_DSN = path.join(__dirname, "./dsnId_AND_stationId.json");
  let allDsnIdAndStationId = [];

  if (fs.existsSync(FILE_DSN)) {
    try {
      const fileContent = fs.readFileSync(FILE_DSN, "utf8");
      allDsnIdAndStationId = JSON.parse(fileContent);

      //TODO НУЖНО ЛИ ЭТО ДЕЛАТЬ?
      fs.unlinkSync(FILE_DSN);
    } catch (error) {
      console.error("Ошибка чтения конфига:", error);
    }
  }

  const lastTime = allDsnIdAndStationId[allDsnIdAndStationId.length - 1]?.date;

  //!2  получаем статусы по DSN ID из Яндекса и сохраняем в файл
  let allReports = [];
  const FILE = path.join(
    __dirname,
    `../Public/assets/jsons/data/allReports.json`
  );

  let timeDiff = 0;
  if (lastTime) {
    timeDiff = Date.now() - lastTime;
    console.log("timeDiff сек:", (timeDiff / 1000).toFixed(1));
  }

  if (allDsnIdAndStationId.length > 0) {
    if (timeDiff < 50_000) {
      const time = 50_000 - timeDiff;
      // меньше 45 секунд — не обрабатывать
      console.log(`Ещё рано — прошло меньше 50 секунд, делаю задержку ${time}`);
      //! Задержка 40 сек чтобы дождаться DSN
      await new Promise((resolve) => setTimeout(resolve, time));
    }

    for (const obj of allDsnIdAndStationId) {
      const data = await checkDSNById(obj.dsnId, obj.stationId);

      const foundStatus = data?.foundStatus;
      const stationId = data?.stationId;

      console.log("obj: ", obj);
      console.log("foundStatus: ", foundStatus, "stationId: ", stationId);

      if (fs.existsSync(FILE)) {
        try {
          const fileContent = fs.readFileSync(FILE, "utf8");
          allReports = JSON.parse(fileContent);
          console.log("allReports:", allReports);
        } catch (error) {
          console.error("Ошибка чтения allReport.json:", error);
        }

        if (
          foundStatus === "2.0.0" ||
          foundStatus === "5.1.1" ||
          foundStatus === "5.0.0"
        ) {
          // Ищем существующую запись
          const existingIndex = allReports.findIndex(
            (report) => report.stationId === stationId
          );

          console.log("existingIndex: ", existingIndex);

          const newReport = {
            stationId,
            status: foundStatus,
            lastDateUpdate: new Date().toLocaleString("ru-RU", {
              year: "numeric",
              month: "2-digit",
              day: "2-digit",
              hour: "2-digit",
              minute: "2-digit",
            }),
          };

          // Обновляем или добавляем
          if (existingIndex !== -1) {
            allReports[existingIndex] = newReport;
          } else {
            allReports.push(newReport);
          }

          fs.writeFileSync(FILE, JSON.stringify(allReports, null, 2), "utf8");
          console.log(`✅ Записано ${allReports.length} отчетов в файл`);
        }
      }
    }
  } else {
    console.log("Нету новых DSN для обработки");
    if (fs.existsSync(FILE)) {
      try {
        const fileContent = fs.readFileSync(FILE, "utf8");
        allReports = JSON.parse(fileContent);
        console.log("allReports:", allReports);
      } catch (error) {
        console.error("Ошибка чтения allReport.json:", error);
      }
    }
  }

  // //TODO не забыть раскоментить
  // await send_Station_info("report", JSON.stringify(allReports), false, true);
  res.json({ message: "report ok" });
});

app.get(
  "/send_mail",
  awaitHandlerFactory(async (req, res) => {
    let params = req.query;
    const result = await sender.sendMail(
      params.telegram,
      params.station_code,
      params.type
    );
    console.log(
      "dsnID нужен для поиска письма в IMAP: ",
      result.dsnId,
      "\n",
      `stationId:${result.stationId}`
    );

    if (result.stationId == undefined) {
      res.send(result.message);
      return;
    }
    // result.dsnId
    // result.stationId

    //!1  сохраняем dsnId и stationId в файл
    const FILE = path.join(__dirname, "./dsnId_AND_stationId.json");
    let allDsnIdAndStationId = [];
    if (fs.existsSync(FILE)) {
      try {
        const fileContent = fs.readFileSync(FILE, "utf8");
        allDsnIdAndStationId = JSON.parse(fileContent);
      } catch (error) {
        console.error("Ошибка чтения конфига:", error);
      }
    }
    // Ищем существующую запись
    const existingIndex = allDsnIdAndStationId.findIndex(
      (obj) => obj.stationId === result.stationId
    );

    const newReport = {
      dsnId: result.dsnId,
      stationId: result.stationId,
      date: Date.now(),
    };

    // Обновляем или добавляем
    if (existingIndex !== -1) {
      allDsnIdAndStationId[existingIndex] = newReport;
    } else {
      allDsnIdAndStationId.push(newReport);
    }

    fs.writeFileSync(
      FILE,
      JSON.stringify(allDsnIdAndStationId, null, 2),
      "utf8"
    );

    res.send(result.message);
  })
);

// function waitForDSN(dsnId) {
//   return new Promise((resolve) => {
//     const start = Date.now();
//     let working = false;

//     const timer = setInterval(async () => {
//       if (working) return; // защищаем от параллельного запуска
//       working = true;

//       console.log("Ждем DSN-письмо... ");
//       const status = await checkDSNById(dsnId);

//       // Если статус найден — возвращаем его и останавливаем таймер
//       if (status) {
//         clearInterval(timer);
//         resolve(status);
//       }

//       // Если прошло больше 60 сек — прекращаем ожидание
//       if (Date.now() - start > 5_000) {
//         clearInterval(timer);
//         resolve(false); // Нет ответа за минуту
//       }

//       working = false;
//     }, 5000);
//   });
// }
app.get("/get_mail", async (req, res) => {
  const result = await getter.getEmails();
  res.send(result);
});
app.get("/get_hydro_graph", async (req, res) => {
  let params = req.query;
  let result = null;
  try {
    result = JSON.parse(
      fs.readFileSync(
        path.join(
          __dirname,
          "/../Public/assets/jsons/graph_hydro/" + params.station_code + ".json"
        ),
        "utf8"
      )
    );
  } catch (error) {}
  res.json(result);
});
app.get("/config.json", (req, res) => {
  try {
    const file = path.join(__dirname, "config.json");
    const raw = fs.readFileSync(file, "utf8");
    res.type("application/json").send(raw);
  } catch (e) {
    console.error("config.json error:", e);
    res.status(500).json({ error: "Cannot load config.json" });
  }
});
const CONFIG_PATH = path.join(__dirname, "config.json");
const ALLOWED = [
  "mail_login",
  "mail_pass",
  "vk_login",
  "vk_pass",
  "header_hydro",
  "header_meteo",
  "mail_unimas",
];

app.put("/config.json", async (req, res) => {
  try {
    if (!req.body || typeof req.body !== "object") {
      return res.status(400).json({ error: "Invalid JSON body" });
    }

    const current = JSON.parse(await fsp.readFile(CONFIG_PATH, "utf8"));

    for (const k of ALLOWED) {
      if (Object.prototype.hasOwnProperty.call(req.body, k)) {
        current[k] = req.body[k];
      }
    }
    const tmp = CONFIG_PATH + ".tmp";
    await fsp.writeFile(tmp, JSON.stringify(current, null, 2), "utf8");
    await fsp.rename(tmp, CONFIG_PATH);

    res.json({ ok: true, config: current });
  } catch (e) {
    console.error("write config error:", e);
    res.status(500).json({ error: "Cannot update config.json" });
  }
});

// app.listen(config.webserver_port, () => {
//   console.log(
//     `Веб приложение гидрологии запущено на порту ${config.webserver_port}
//      http://localhost:${config.webserver_port}
//     `
//   );
// });

app.listen(3333, "0.0.0.0", () => {
  console.log("Server running on http://localhost:3333");
  console.log("Other devices can access via: http://YOUR-IP:3333");
});
