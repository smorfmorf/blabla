const fs = require("fs").promises;
const nodemailer = require("nodemailer");
const moment = require("moment");
const path = require("path");
const { existsSync, readFileSync } = require("fs");

const FILE = path.join(__dirname, "../config.json");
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

async function sendMail(mail_body, station_code, type) {
  const uniqueId = `test-msg-${Date.now()}`; // dsn.id

  const transporter = nodemailer.createTransport({
    host: config.mail_host,
    port: config.smtpServerPort,
    secure: true, // использовать SSL
    auth: {
      user: config.mail_login,
      pass: config.mail_pass,
    },
  });
  let subject = type + " " + station_code;
  let ex_body = "";
  switch (type) {
    case "HYDRO":
      ex_body =
        "\x01" +
        "028 260001/=H000" +
        "\x02" +
        "\r\n" +
        "\x0e" +
        config.header_hydro +
        " " +
        moment().format("DD") +
        "2100" +
        "\r\n" +
        "HHZZ" +
        "\r\n" +
        mail_body +
        "\r\r\n" +
        "\x03";
      break;
    case "METEO":
      ex_body =
        "\x01" +
        "028 260001/=H000" +
        "\x02" +
        "\r\n" +
        "\x0e" +
        config.header_meteo +
        "\r\n" +
        mail_body +
        "\r\r\n" +
        "\x03";
      break;
    case "ALARM":
      ex_body =
        "\x01" +
        "028 260001/=H000" +
        "\x02" +
        "\r\n" +
        "\x0e" +
        config.header_alarm +
        "\r\n" +
        mail_body +
        "\r\r\n" +
        "\x03";
      break;
    case "INTERNAL":
      ex_body =
        "\x01" +
        "028 260001/=H000" +
        "\x02" +
        "\r\n" +
        "\x0e" +
        config.header_internal +
        "\r\n" +
        mail_body +
        "\r\r\n" +
        "\x03";
      break;
  }

  const mailOptions = {
    // from: EMAIL,
    // to: EMAIL,
    from: config.sender_mail,
    to: config.mail_unimas,
    subject: subject,
    text: ex_body,
    dsn: {
      id: uniqueId,
      return: "full",
      notify: ["success", "failure", "delay"],
      recipient: config.sender_mail,
      //   recipient: EMAIL,
    },
  };

  try {
    let response = await transporter.sendMail(mailOptions);

    return {
      message: "Письмо отправлено.",
      dsnId: uniqueId,
      stationId: station_code,
    };
  } catch (error) {
    return "Ошибка отправки: " + error;
  }
}

module.exports = {
  sendMail,
};
