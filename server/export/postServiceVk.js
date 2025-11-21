import crypto from "crypto";
import { createInterface } from "readline";
import { writeFile, readFile, access } from "fs/promises";
import fs from "fs";
import appVKOauth from "../vkAuthService/VKAuth.js";

class PostServiceVk {
  constructor(club, owner_id) {
    this.club = club;
    this.owner_id = owner_id;
  }

  /**
   * Создаем новый пост (станцию)
   *
   * @async
   * @param {string} token - Токен доступа VK API
   * @param {string} message - Название поста
   * @param {string} [owner_id="-233612639"] - ID группы должен начинаться со знака -
   * @param {string} [v="5.199"] - Используемая версия VK API
   * @returns {Promise<{post_id: number}>} Объект с ID созданного поста
   *
   * @example
   * Базовое использование
   * const newPost = await createNewStation('token', 'Название станции');
   */
  async createNewStation(token, message, owner_id = "-233612639", v = "5.199") {
    token =
      "vk1.a.pVgSrT5R--xn5lZYOxXiILoAP0UEZsRymdkxa1EEpgXt0ugO4ODgU7X9FEIznGQtRiIi2fB8q6VbGrcpz_JjeRiidgp9JM53LSIZ8GVcfweLQeWuW7TyQKl-DbdvOS1Yo-CDwDRHrVRbPpH3PbB3DEGWwiC6rUwIkDoIE0nLrrUwvwq-5rnWZrV9tZSZ485tLBrx2EbdlHigYQ-JO_QXNA";

    console.log("owner_id: ", owner_id);
    const params = new URLSearchParams();
    params.append("access_token", token);
    params.append("message", message);
    params.append("owner_id", this.owner_id || owner_id);
    params.append("v", v);

    const url = `https://api.vk.com/method/wall.post`;

    const { response } = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded;charset=utf-8",
      },
      body: params,
    }).then((r) => r.json());

    console.log("Новая станция создана", response);

    return { post_id: response };
  }

  /**
   * Создает новый комментарий к указанному посту (станции)
   *
   * @async
   * @param {string} token - Токен доступа VK API
   * @param {number} post_id - ID поста, к которому добавляется комментарий
   * @param {string} message - Текст комментария
   * @param {string} [owner_id="-233612639"] - ID группы должен начинаться со знака -
   * @param {string} [v="5.199"] - Версия VK API
   * @returns {Promise<Object>} Объект ответа VK API с данными созданного комментария
   *
   * @example
   * const newComment = await createNewCommentByStationId('token', 123456, 'Новый комментарий');
   */
  async createNewCommentByStationId(
    token,
    post_id,
    message,
    owner_id = "-233612639",
    v = "5.199"
  ) {
    //TODO не забыть заменить НА ТОКЕН ПОЛЬЗОВАТЕЛЯ это Сервисный-токен (WEB-приложения)
    token =
      "vk1.a.pVgSrT5R--xn5lZYOxXiILoAP0UEZsRymdkxa1EEpgXt0ugO4ODgU7X9FEIznGQtRiIi2fB8q6VbGrcpz_JjeRiidgp9JM53LSIZ8GVcfweLQeWuW7TyQKl-DbdvOS1Yo-CDwDRHrVRbPpH3PbB3DEGWwiC6rUwIkDoIE0nLrrUwvwq-5rnWZrV9tZSZ485tLBrx2EbdlHigYQ-JO_QXNA";

    const params = new URLSearchParams();
    params.append("access_token", token);
    params.append("post_id", post_id);
    params.append("message", message);
    params.append("owner_id", this.owner_id || owner_id);
    params.append("v", v);

    const url = `https://api.vk.com/method/wall.createComment`;

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params,
    }).then((r) => r.json());

    console.log("отправлено", res);

    return res;
  }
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

const appGet = new PostServiceVk(configData.club, configData.owner_id);

//* Создаем ПОСТ(станцию) с нее нам важно получить ID станции
// appGet.createNewStation(undefined, "Новый стнация тест #3");

//* Функция для создания Коментов на определенный пост
appGet.createNewCommentByStationId(
  undefined,
  111,
  JSON.stringify({
    station_name: "\u0421\u0443\u0440\u0430\u0436\u0435\u0432\u043a\u0430",
    station_code: 6287,
    oy: 700,
    ny: 650,
    poima: 500,
    geoobject: "\u0417\u0435\u044f",
    period_levels: [
      [1759878000000, 174],
      [1759964400000, 173],
      [1760050800000, 171],
      [1760137200000, 167],
      [1760223600000, 159],
      [1760310000000, 150],
      [1760396400000, 142],
      [1760482800000, 127],
      [1760569200000, 112],
      [1760655600000, 101],
      [1760742000000, 102],
      [1760828400000, 113],
      [1760914800000, 118],
      [1761001200000, 116],
      [1761087600000, 113],
      [1761174000000, 110],
      [1761260400000, 108],
      [1761346800000, 101],
      [1761433200000, 97],
      [1761519600000, 101],
      [1761606000000, 99],
      [1761692400000, 98],
      [1761778800000, 95],
      [1761865200000, 96],
      [1761951600000, 96],
      [1762038000000, 94],
      [1762124400000, 91],
      [1762210800000, 86],
      [1762297200000, 82],
      [1762383600000, 81],
      [1762470000000, 76],
    ],
    period_falls: [],
    level_last: 76,
    level_last_date: "2025-11-06 23:00:00",
    norms: [
      [1759878000000, 112.1],
      [1759964400000, 108.4],
      [1760050800000, 104.69999999999999],
      [1760137200000, 101],
      [1760223600000, 97.7],
      [1760310000000, 94.4],
      [1760396400000, 91.1],
      [1760482800000, 87.8],
      [1760569200000, 84.5],
      [1760655600000, 81.2],
      [1760742000000, 77.9],
      [1760828400000, 74.6],
      [1760914800000, 71.3],
      [1761001200000, 68],
      [1761087600000, 68],
      [1761174000000, 68],
      [1761260400000, 61.1],
      [1761346800000, 58.8],
      [1761433200000, 56.5],
      [1761519600000, 54.2],
      [1761606000000, 51.900000000000006],
      [1761692400000, 49.6],
      [1761778800000, 47.3],
      [1761865200000, 65.7],
      [1761951600000, 45],
      [1762038000000, 46],
      [1762124400000, 47],
      [1762210800000, 48],
      [1762297200000, 49],
      [1762383600000, 50],
      [1762470000000, 51],
    ],
    level_with_AGK: null,
    level_with_AGK_date: null,
  })
);
