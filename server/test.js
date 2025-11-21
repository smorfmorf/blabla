// const path = require("path");
// const fs = require("fs");
// const { promises: fsp } = require("fs");
// const express = require("express");
// const sender = require(path.join(__dirname, "/export/ya_smtp.js"));
// const getter = require(path.join(__dirname, "/import/ya_imap.js"));
// const moment = require("moment");
// const config = require(__dirname + "/config.json");
// const { existsSync, readFileSync } = require("fs");
// const imaps = require("imap-simple");
// const { simpleParser } = require("mailparser");
// const mainModule = require("./main.js");

// const FILE = path.join(__dirname, `./data/allReports.json`);
// let lastReports = {};

// if (fs.existsSync(FILE)) {
//   try {
//     console.log("test1");
//     const fileContent = fs.readFileSync(FILE, "utf8");
//     console.log("fileContent: ", fileContent);

//     lastReports = JSON.parse(fileContent);
//   } catch (error) {
//     console.error("Ошибка чтения конфига:", error);
//   }
// }
try {
  //! поток не блокируем
  new Promise((resolve) => {
    console.log("Выполняется промис, который ждет DSN-письмо, 40 сек.");
    setTimeout(async () => {
      const { foundStatus, stationId } = await checkDSNById(
        result.dsnId,
        result.stationId
      );

      if (foundStatus === "2.0.0") {
        const FILE = path.join(
          __dirname,
          `../Public/assets/jsons/data/allReports.json`
        );
        let allReports = [];

        if (fs.existsSync(FILE)) {
          try {
            const fileContent = fs.readFileSync(FILE, "utf8");
            allReports = JSON.parse(fileContent);
          } catch (error) {
            console.error("Ошибка чтения конфига:", error);
          }
        }

        // Ищем существующую запись
        const existingIndex = allReports.findIndex(
          (report) => report.stationId === stationId
        );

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

        resolve("ok");
      } else {
        resolve("error");
      }
    }, 40000);
  });
} catch (err) {
  console.log("Promise ошибка моя)");
}
