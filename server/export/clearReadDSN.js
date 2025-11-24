const path = require("path");
const { readFileSync, existsSync } = require("fs");
const imaps = require("imap-simple");

async function clearReadDSN() {
  try {
    const FILE = path.join(__dirname, "../config.json");
    const config = existsSync(FILE)
      ? JSON.parse(readFileSync(FILE, "utf8"))
      : {};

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

    // Ищем только прочитанные DSN (SEEN)
    const searchCriteria = [["FROM", "mailer-daemon"], "SEEN"];
    const fetchOptions = { bodies: [] };

    const messages = await connection.search(searchCriteria, fetchOptions);

    if (messages.length > 0) {
      const uids = messages.map((m) => m.attributes.uid);
      console.log("Удаляем DSN:", uids);

      await connection.addFlags(uids, "\\Deleted");
    } else {
      console.log("\x1b[33m%s\x1b[0m", "Нет прочитанных DSN для удаления");
    }

    await connection.end();
  } catch (err) {
    console.error("Ошибка очистки DSN:", err.message);
  }
}

module.exports = { clearReadDSN };
