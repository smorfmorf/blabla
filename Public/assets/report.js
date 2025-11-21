async function main() {
  const response = await fetch("assets/jsons/data/allReports.json");
  const data = await response.json();
  console.log("response: ", data);

  const reportGrid = document.querySelector(".report-grid");

  const arrStatinList = [
    { id: "05001", name: "Екатерино-Никольск" },
    { id: "05004", name: "Ленинск" },
    { id: "05008", name: "Нижнеспасское" },
    { id: "05009", name: "Казакевичево" },
    { id: "05012", name: "Хабаровск" },
    { id: "05013", name: "Хабаровск" },
    { id: "05016", name: "Елабуга" },
    { id: "05019", name: "Троицкое" },
    { id: "05020", name: "Малмыж" },
    { id: "05024", name: "Комсомольск-на-Амуре" },

    { id: "05031", name: "Мариинское" },
    { id: "05063", name: "Биробиджан" },
    { id: "05115", name: "Шереметьево" },
    { id: "05117", name: "Новосоветское" },
    { id: "05336", name: "Среднехорский" },
    { id: "05349", name: "Лзп Катэн" },
    { id: "05354", name: "Переяславка" },
    { id: "05358", name: "Архангеловка" },
    { id: "05364", name: "Верховье Урми" },
    { id: "05365", name: "Кукан" },
    { id: "05370", name: "Урми" },
    { id: "05375", name: "Кур" },
    { id: "05383", name: "р.Кур - с.Новокуровка" },

    { id: "05395", name: "ГП2 р.Сита-с.К-Волконское" },
    { id: "05397", name: "р. Анюй ниже Гобилли" },
    { id: "05403", name: "Манома 1-я" },
    { id: "05746", name: "Смидович" },
    { id: "05805", name: "Николаевск-на-Амуре" },

    { id: "06005", name: "Джалинда" },
    { id: "06010", name: "Черняево" },
    { id: "06016", name: "Кумара" },
    { id: "06022", name: "Благовещенск" },
    { id: "06275", name: "Заречная Слобода" },

    { id: "06286", name: "Мазаново" },
    { id: "06287", name: "Суражевка" },
  ];

  // ОЧИСТКА ПЕРЕД ДОБАВЛЕНИЕМ НОВЫХ ДАННЫХ
  reportGrid.innerHTML = `
    <div class="grid-header text-bold">Номер станции</div>
    <div class="grid-header text-bold">Статус доставки</div>
    <div class="grid-header text-bold">Последняя успешная доставка</div>
  `;

  // Добавляем данные в grid
  data.forEach((report) => {
    const row = document.createElement("div");
    row.className = "grid-row";

    const findStantion = arrStatinList.find(
      (el) => String(el.id) === String(report.stationId)
    );
    const stantionName = `${findStantion.id} - ${findStantion.name}`;

    const originalDate = report.lastDateUpdate;
    const parts = originalDate.split(", ");
    const datePart = parts[0]; // "21.11.2025"
    const timePart = parts[1]; // "09:06"
    const newDate = `в ${timePart}, от ${datePart}`;

    row.innerHTML = `
        <div class="grid-cell text-left">${stantionName}</div>

        <div class="grid-cell" style="background: ${
          report.status === "2.0.0" ? "#bdedbd" : "#f5c3c3"
        }">${
      report.status === "2.0.0" ? "Успешно доставлено" : "Не доставлено"
    }</div>
        
        <div class="grid-cell">${newDate}</div>
      `;

    reportGrid.appendChild(row);
  });
}

window.mainStartReport = main;

main();
