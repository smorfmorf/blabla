import crypto from "crypto";
import { createInterface } from "readline";
import { writeFile, readFile, access } from "fs/promises";
import fs, { appendFile } from "fs";
import appVKOauth from "../vkAuthService/VKAuth.js";

//! Проверка СИНГЛТОНА все ок
// import postServiceVk from "../importer/postServiceVk.js";
// console.log("exporter", appVKOauth);
// console.log(postServiceVk());

class GetServiceVk {
  constructor(club, owner_id) {
    this.club = club;
    this.owner_id = owner_id;
  }

  /**
   * Получает все посты из группы
   * @async
   * @param {string} token - Токен доступа VK API
   * @param {string} [club="club233612639"] - ID группы
   * @param {number} [count=100] - Количество постов для получения (максимум 100)
   * @param {string} [type="all"] - Тип постов: 'all', 'owner', 'others'
   * @param {string} [v="5.199"] - Версия VK API
   * @returns {Promise<Array<Object>>} Массив объектов с данными постов
   * @throws {Error} Если произошла ошибка при запросе к API
   * @example
   * const posts = await vkService.getAllPosts('your_token', 'club123', 50);
   */
  async getAllPosts(
    token,
    club = "club233612639",
    count = 100,
    type = "all",
    v = "5.199"
  ) {
    //TODO не забыть заменить НА ТОКЕН ПОЛЬЗОВАТЕЛЯ это Сервисный-токен (WEB-приложения)
    // token =
    // "601138c8601138c8601138c853632d69e266011601138c809151fa492b9cc7619a55fd7";

    const params = new URLSearchParams();
    params.append("domain", this.club || club);
    params.append("access_token", token);
    params.append("count", count);
    params.append("filter", type);
    params.append("v", v);

    const url = `https://api.vk.com/method/wall.get?${params.toString()}`;

    const res = await fetch(url).then((r) => r.json());

    if (!res.response) {
      console.log("Ошибка VK:", res);
      return;
    }

    const posts = res.response.items.reverse();
    console.log("Всего постов: ", posts.length);

    if (posts.length) {
      console.log(
        "Нашли idшники станций:",
        posts.map((p) => p.id)
      );

      // выводим сами посты
      posts.forEach((post) => {
        console.log("----");
        console.log("ID:", post.id);
        console.log("Название станции:", post.text);
        console.log("Comments:", post.comments.count);
        console.log("Дата:", new Date(post.date * 1000).toLocaleString());
        // if (post.attachments && post.attachments.length) {
        //   console.log("Вложения:", post.attachments);
        // }
      });

      return posts.map((post) => ({
        id: post.id,
        text: post.text,
        comments: post.comments.count,
        date: new Date(post.date * 1000).toLocaleString(),
      }));
    } else {
      console.log("Станций нету");
      return []; // если новых постов нет
    }
  }

  /**
   * Получить комментарии к указанному посту по ID
   *
   * @async
   * @param {string} token - Токен доступа VK API
   * @param {number} post_id - ID поста, у которого получаются комментарии
   * @param {number} [count=100] - Количество комментариев
   * @param {string} [owner_id="-233612639"] - ID группы должен начинаться со знака -
   * @param {string} [v="5.199"] - Версия VK API
   * @returns {Promise<Array<Object>>} Объект ответа VK API с данными созданного комментария
   *
   * @example
   * const newComment = await getCommentsByStationId('token', 123456);
   */
  async getCommentsByStationId(
    token,
    post_id,
    count = 100,
    owner_id = "-233612639",
    v = "5.199"
  ) {
    // Читаем сохранённые данные
    const FILE = "./last_id.json";
    let lastCommentsData = { posts: [] };
    if (fs.existsSync(FILE)) {
      try {
        const fileContent = fs.readFileSync(FILE, "utf8");
        lastCommentsData = JSON.parse(fileContent);
        // Проверяем структуру данных
        if (!lastCommentsData.posts || !Array.isArray(lastCommentsData.posts)) {
          lastCommentsData.posts = [];
        }
      } catch (e) {
        console.log("Ошибка чтения файла, создаём новую структуру");
        lastCommentsData = { posts: [] };
      }
    }

    // Находим запись для текущего поста или создаём новую
    let postRecordIndex = lastCommentsData.posts.findIndex(
      (post) => post.post_id === post_id
    );
    let postRecord;

    if (postRecordIndex === -1) {
      // Создаём новую запись для поста
      postRecord = { post_id: post_id, lastCommentId: 0 };
      lastCommentsData.posts.push(postRecord);
      postRecordIndex = lastCommentsData.posts.length - 1;
      console.log(`Создана новая запись для поста ${post_id}`);
    } else {
      // Используем существующую запись
      postRecord = lastCommentsData.posts[postRecordIndex];
      console.log(
        `Для поста ${post_id} последний прочитанный комментарий: ${postRecord.lastCommentId}`
      );
    }

    // TODO: заменить на токен пользователя
    // token =
    // "601138c8601138c8601138c853632d69e266011601138c809151fa492b9cc7619a55fd7";

    const params = new URLSearchParams();
    params.append("access_token", token);
    params.append("post_id", post_id);
    params.append("owner_id", this.owner_id || owner_id);
    params.append("count", count);
    params.append("v", v);

    const url = `https://api.vk.com/method/wall.getComments?${params.toString()}`;

    const res = await fetch(url).then((r) => r.json());
    console.log("получили коменты", res);

    // Проверяем наличие комментариев в ответе
    if (!res.response || !res.response.items) {
      console.log("Нет комментариев в ответе");
      return [];
    }

    const comments = res.response.items;
    console.log("Всего коментов: ", comments.length);

    //! Фильтруем только новые комментарии: (ID больше последнего прочитанного)
    const newComments = comments.filter(
      (comment) => comment.id > postRecord.lastCommentId
    );

    //! ВОТ ТУТ МОЖНО УДАЛЯТЬ СТАРЫЕ КОММЕНТЫ ИЗ ГРУППЫ

    const paramsForDeleteComments = new URLSearchParams();
    paramsForDeleteComments.append("access_token", token);
    paramsForDeleteComments.append("post_id", post_id);
    paramsForDeleteComments.append("owner_id", this.owner_id || owner_id);
    paramsForDeleteComments.append("count", count);
    paramsForDeleteComments.append("v", v);

    const urlForDeleteComments = `https://api.vk.com/method/wall.getComments?${paramsForDeleteComments.toString()}`;

    const status = await fetch(urlForDeleteComments).then((r) => r.json());
    if (status !== 1) {
      console.log("Не смогли удалить старые коменты");
    }

    //!

    if (newComments.length > 0) {
      console.log(
        "Нашли новые комментарии:",
        newComments.map((c) => c.id)
      );

      // Выводим новые комментарии в правильном порядке (от старых к новым)
      newComments
        .sort((a, b) => a.id - b.id)
        .forEach((comment) => {
          console.log("----");
          console.log("ID:", comment.id);
          console.log("Дата:", new Date(comment.date * 1000).toLocaleString());
          console.log("Текст:", comment.text);
        });
      console.log(
        "🤔🤔🤔🤔🤔—————————————————————————————————————————————————————————————————"
      );

      // Обновляем lastCommentId для этого поста (берем максимальный ID из новых)
      const maxCommentId = Math.max(...newComments.map((coment) => coment.id));

      // ВАЖНО: Обновляем запись в массиве, а не локальную переменную
      lastCommentsData.posts[postRecordIndex].lastCommentId = maxCommentId;

      // Сохраняем обновлённые данные
      fs.writeFileSync(FILE, JSON.stringify(lastCommentsData, null, 2), "utf8");
      console.log(
        `Для поста ${post_id} обновлён lastCommentId: ${maxCommentId}`
      );

      console.log("newComments: ", newComments);

      let ArrayJSONS = [];
      let nameFile = "out/plainText";

      newComments.forEach((comment) => {
        try {
          // (comment.text.includes('{"station_code"'))
          const obj = JSON.parse(comment.text);
          ArrayJSONS.push(obj);
          nameFile = "jsons/" + obj.station_code;
        } catch (e) {
          // Ошибка — это обычная строка, не JSON
          ArrayJSONS.push(comment.text);
        }
      });

      await writeFile(
        `../../Public/${nameFile}.json`,
        JSON.stringify(ArrayJSONS, null, 2)
      );

      return newComments
        .sort((a, b) => a.id - b.id)
        .map((comment) => ({
          id: comment.id,
          date: new Date(comment.date * 1000).toLocaleString(),
          text: comment.text,
        }));
    } else {
      console.log("Новых комментариев нет");
      return [];
    }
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

export const appGet = new GetServiceVk(configData.club, configData.owner_id);

//* Получаем все посты(станции)  Чекнуть idшники и название станций
// appGet.getAllPosts(appVKOauth.getToken());

//* Получить коменты определенного поста(станции, => передаем id-поста)
// appGet.getCommentsByStationId(appVKOauth.getToken(), 80);

//! тут можно в обоих методах использовать Ключ Web-приложения или Ак-vk
