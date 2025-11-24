$(function () {
  moment.updateLocale("ru", {
    week: {
      dow: 1,
    },
  });
  var m = moment();
  $("#journal_end").val(m.format("YYYY-MM-DD"));
  $("#journal_start").val(m.add(-10, "days").format("YYYY-MM-DD"));
  var posts_journal = getCookie("journal");
  if (posts_journal == null || posts_journal == "") {
    posts_journal = "05012";
  }
  // $('#posts_journal').selectpicker({
  //     selectAllText: 'Выбрать все',
  //     deselectAllText: 'Снять выделение',
  // });
  // $('#posts_journal').selectpicker('selectAll');
  $("select[name=posts_journal]").val(posts_journal.split(","));
  // $('#posts_journal').selectpicker('refresh');
  var posts = $("#posts_journal").val();

  $.ajaxSetup({
    beforeSend: function (jqXHR, settings) {
      // if (window.location.pathname.split('/').length > 3) {
      //     settings.url = window.location.protocol + "//" + window.location.host + "/" + window.location.pathname.split('/')[1] + settings.url;
      // }
      // else settings.url = window.location.protocol + "//" + window.location.host + "/" + settings.url;
    },
  });
  getCharts();
  setInterval(() => updateAGK(), 2 * 60 * 1000);
  setInterval(() => updatePosts(), 10 * 60 * 1000);
  setInterval(() => updateTemp(), 10 * 60 * 1000);
  setInterval(function () {
    localStorage.clear();
    getCharts();
  }, 24 * 60 * 60 * 1000);
  initBull();
});
//Control block
function getCharts() {
  Highcharts.setOptions({
    time: {
      timezoneOffset: -10 * 60,
    },
    global: {
      useUTC: true,
    },
    lang: {
      loading: "Загрузка...",
      months: [
        "Январь",
        "Февраль",
        "Март",
        "Апрель",
        "Май",
        "Июнь",
        "Июль",
        "Август",
        "Сентябрь",
        "Октябрь",
        "Ноябрь",
        "Декабрь",
      ],
      weekdays: [
        "Воскресенье",
        "Понедельник",
        "Вторник",
        "Среда",
        "Четверг",
        "Пятница",
        "Суббота",
      ],
      shortMonths: [
        "Янв",
        "Фев",
        "Март",
        "Апр",
        "Май",
        "Июнь",
        "Июль",
        "Авг",
        "Сент",
        "Окт",
        "Нояб",
        "Дек",
      ],
      exportButtonTitle: "Экспорт",
      printButtonTitle: "Печать",
      rangeSelectorFrom: "С",
      rangeSelectorTo: "По",
      rangeSelectorZoom: "Период",
      downloadPNG: "Скачать PNG",
      downloadJPEG: "Скачать JPEG",
      downloadPDF: "Скачать PDF",
      downloadSVG: "Скачать SVG",
      downloadCSV: "Скачать CSV",
      downloadXLS: "Скачать XLS",
      viewFullscreen: "На весь экран",
      viewData: "Показать таблицу",
      printChart: "Напечатать график",
      resetZoom: "Сбросить увеличение",
      resetZoomTitle: "Вернуть масштаб 1:1",
    },
  });
  Highcharts.wrap(
    Highcharts.Chart.prototype,
    "setReflow",
    function (proceed, reflow) {
      var chart = this;

      proceed.call(this, reflow);

      if (reflow !== false && typeof ResizeObserver === "function") {
        // Unbind window.onresize handler so we don't do double redraws
        if (this.unbindReflow) {
          this.unbindReflow();
        }

        var ro = new ResizeObserver(function () {
          chart.reflow();
        });

        ro.observe(this.renderTo);
      }
    }
  );
  var all_charts = $(".agk-chart");
  all_charts.each(function () {
    var post_index = $(this).attr("value");
    var chart = Highcharts.chart("post_" + post_index, {
      plotOptions: {
        series: {
          cursor: "pointer",
          point: {
            events: {
              click: function () {
                var chart = $("#post_" + post_index).highcharts();
              },
            },
          },
          label: {
            enabled: false,
          },
        },
      },
      resetZoomButton: {
        position: {
          align: "right",
          verticalAlign: "bottom",
          x: 0,
          y: 30,
        },
      },
      credits: {
        enabled: false,
      },
      chart: {
        height: (9 / 16) * 100 + "%",
        zoomType: "x",
        resetZoomButton: {
          position: {
            align: "right",
            verticalAlign: "bottom",
            x: 0,
            y: 30,
          },
        },
      },
      title: {
        text: "",
      },
      exporting: {
        chartOptions: {
          title: {
            text: "Данные с поста " + $(this).find("#post name").text(),
          },
          plotOptions: {
            series: {
              dataLabels: {
                enabled: true,
              },
            },
          },
        },
        buttons: {
          contextButton: {
            menuItems:
              Highcharts.getOptions().exporting.buttons.contextButton.menuItems.filter(
                (item) => item !== "openInCloud" && item !== "viewData"
              ),
          },
        },
        scale: 2,
        sourceHeight: 1080,
        sourceWidth: 1920,
        fallbackToExportServer: false,
      },
      xAxis: [
        {
          type: "datetime",
          title: {
            text: "Дата",
          },
          dateTimeLabelFormats: {
            millisecond: "%H:%M:%S.%L",
            second: "%H:%M:%S",
            minute: "%H:%M",
            hour: "%H:%M",
            day: "%e. %b",
            week: "%e. %b",
            month: "%b '%y",
            year: "%Y",
          },
          crosshair: true,
        },
      ],
      yAxis: [
        {
          labels: {
            format: "{value} см",
            style: {
              color: Highcharts.getOptions().colors[8],
            },
          },
          title: {
            text: "Уровень воды",
            style: {
              color: Highcharts.getOptions().colors[8],
            },
          },
        },
        {
          // Second yAxis
          labels: {
            format: "{value} C",
            style: {
              color: Highcharts.getOptions().colors[4],
            },
          },
          title: {
            text: "Температура воды",
            style: {
              color: Highcharts.getOptions().colors[4],
            },
          },
        },
      ],
      tooltip: {
        formatter: function () {
          if (this.series.name != "Температура") {
            return (
              "<b>" +
              this.series.name +
              "</b><br/>" +
              Highcharts.dateFormat("(%e %b %H:%M", new Date(this.x)) +
              ") Уровень воды: " +
              this.y +
              " см."
            );
          } else {
            return (
              "<b>" +
              this.series.name +
              "</b><br/>" +
              Highcharts.dateFormat("(%e %b %H:%M", new Date(this.x)) +
              ") Температура воды: " +
              this.y +
              " С"
            );
          }
        },
      },
      legend: {
        align: "center",
        verticalAlign: "bottom",
        layout: "horizontal",
        backgroundColor:
          (Highcharts.theme && Highcharts.theme.legendBackgroundColor) ||
          "rgba(255,255,255,0.25)",
      },
      series: [
        {
          name: "Пост",
          color: Highcharts.getOptions().colors[8],
          type: "spline",
          yAxis: 0,
          xAxis: 0,
          marker: { symbol: "diamond" },
          tooltip: {
            valueSuffix: " см",
          },
          data: [],
        },
        {
          name: "Температура",
          type: "spline",
          color: Highcharts.getOptions().colors[4],
          yAxis: 1,
          xAxis: 0,
          marker: {
            enabled: true,
          },
          tooltip: {
            valueSuffix: " С",
          },
          data: [],
        },
      ],
    });

    var data = getPosts(
      2,
      2,
      "22:00",
      "",
      moment().add(-10, "days").format("YYYY-MM-DD HH:mm"),
      post_index,
      moment().format("YYYY-MM-DD HH:mm")
    );
    var data_posts = JSON.parse(data);
    var data1 = [];
    if (data_posts[0] != null) {
      data_posts[0].post_value.forEach(function (one_date) {
        var dt = moment.utc(one_date[0], "YYYY-MM-DD HH:mm").valueOf();
        data1.push([dt, parseInt(one_date[1])]);
      });
      $("#post_level_" + post_index).text(
        "Пост: " +
          parseInt(data1[data1.length - 1][1]) +
          " см (" +
          moment(data1[data1.length - 1][0]).format("YYYY-MM-DD HH:mm") +
          ")"
      );
    } else {
      $("#post_level_" + post_index).text("Пост: нет данных");
    }
    chart.series[0].setData(data1);

    data = getPosts(
      6,
      2,
      "22:00",
      "",
      moment().add(-10, "days").format("YYYY-MM-DD HH:mm"),
      post_index,
      moment().format("YYYY-MM-DD HH:mm")
    );
    var data_agk = JSON.parse(data);
    data1 = [];

    chart.series[1].setData(data1);

    data = getPosts(
      2,
      13,
      "22:00",
      "",
      moment().add(-10, "days").format("YYYY-MM-DD HH:mm"),
      post_index,
      moment().format("YYYY-MM-DD HH:mm")
    );
    var data_temp = JSON.parse(data);
    data1 = [];
    if (data_temp[0] != null) {
      data_temp[0].post_value.forEach(function (one_date) {
        var dt = moment.utc(one_date[0], "YYYY-MM-DD HH:mm").valueOf();
        data1.push([dt, parseFloat(one_date[1])]);
      });
      $("#post_temp_" + post_index).text(
        "Температура: " +
          parseFloat(data1[data1.length - 1][1]) +
          " С (" +
          moment(data1[data1.length - 1][0]).format("YYYY - MM - DD HH: mm") +
          ")"
      );
    } else {
      $("#post_temp_" + post_index).text("Температура: нет данных");
    }
    chart.series[2].setData(data1);
  });
}
function getPosts(
  site_type,
  data_type,
  data_time,
  time_agr,
  start_time,
  posts,
  end_date
) {
  var res;
  var param = {
    posts: posts,
    start_date: start_time,
    data_type: data_type,
    site_type: site_type,
    data_time: data_time,
    time_agr: time_agr,
    end_date: end_date,
  };
  $.ajax({
    type: "GET",
    url: "api/getPosts",
    async: false,
    data: param,
    success: function (data) {},
    complete: function (response) {
      //var res = JSON.parse(response.responseJSON);
      $(".spinner-main").hide();
      res = response.responseJSON;
    },
    error: function (jqXHR, exception) {
      $(".spinner-main").hide();
      (res = "Ajax request error: "), jqXHR.status + " - " + jqXHR.responseText;
    },
  });
  return res;
}
function updatePosts() {
  var all_charts = $(".agk-chart");
  all_charts.each(function () {
    var post_index = $(this).attr("value");
    var chart = $("#post_" + post_index).highcharts();
    var endValue =
      chart.series[0].processedXData[chart.series[0].processedXData.length - 1];
    var data = getPosts(
      2,
      2,
      "22:00",
      "",
      moment(endValue).format("YYYY-MM-DD HH:mm"),
      post_index,
      moment().format("YYYY-MM-DD HH:mm")
    );
    var data_post = JSON.parse(data);
    var shift = chart.series[0].data.length > 6 * 60 * 24;
    if (data != "[]") {
      var array = data_post[0].post_value;
      array.forEach(function (one_date) {
        var dt = moment.utc(one_date[0], "YYYY-MM-DD HH:mm").valueOf();
        chart.series[0].addPoint(
          [dt, parseInt(one_date[1])],
          true,
          shift,
          true
        );
      });
      $("#post_level_" + post_index).text(
        "Пост: " +
          parseInt(array[array.length - 1][1]) +
          " см (" +
          moment
            .utc(array[array.length - 1][0], "YYYY-MM-DD HH:mm")
            .local()
            .format("YYYY-MM-DD HH:mm") +
          ")"
      );
    }
  });
}
function updateAGK() {
  var all_charts = $(".agk-chart");
  all_charts.each(function () {
    var post_index = $(this).attr("value");
    var chart = $("#post_" + post_index).highcharts();
    var last_index = chart.series[1].processedXData.length - 1;
    var endValue =
      chart.series[1].processedXData[chart.series[1].processedXData.length - 1];
    var data = getPosts(
      6,
      2,
      "22:00",
      "",
      moment(endValue).format("YYYY-MM-DD HH:mm"),
      post_index,
      moment().format("YYYY-MM-DD HH:mm")
    );
    var data_agk = JSON.parse(data);
    var shift = chart.series[0].data.length > 6 * 60 * 24;
    if (data != "[]") {
      var array = data_agk[0].post_value;
      array.forEach(function (one_date) {
        var dt = moment.utc(one_date[0], "YYYY-MM-DD HH:mm").valueOf();
        chart.series[1].addPoint(
          [dt, parseInt(one_date[1])],
          true,
          shift,
          true
        );
      });
    }
  });
}
function updateTemp() {
  var all_charts = $(".agk-chart");
  all_charts.each(function () {
    var post_index = $(this).attr("value");
    var chart = $("#post_" + post_index).highcharts();
    var last_index = chart.series[2].processedXData.length - 1;
    var endValue =
      chart.series[2].processedXData[chart.series[2].processedXData.length - 1];
    var data = getPosts(
      2,
      13,
      "22:00",
      "",
      moment(endValue).format("YYYY-MM-DD HH:mm"),
      post_index,
      moment().format("YYYY-MM-DD HH:mm")
    );
    var data_ = JSON.parse(data);
    var shift = chart.series[0].data.length > 6 * 60 * 24;
    if (data != "[]") {
      var array = data_[0].post_value;
      array.forEach(function (one_date) {
        var dt = moment.utc(one_date[0], "YYYY-MM-DD HH:mm").valueOf();
        chart.series[2].addPoint(
          [dt, parseFloat(one_date[1])],
          true,
          shift,
          true
        );
      });
      $("#post_temp_" + post_index).text(
        "Температура: " +
          parseFloat(array[array.length - 1][1]) +
          " C (" +
          moment
            .utc(array[array.length - 1][0], "YYYY-MM-DD HH:mm")
            .local()
            .format("YYYY-MM-DD HH:mm") +
          ")"
      );
    }
  });
}
//Info block
function updateData() {
  let index = $("#posts_selecter option:selected").val();
  if ($.fn.dataTable.isDataTable("#charts_table")) {
    table = $("#charts_table").DataTable();
    table.destroy();
  }
  chartTable(index);
}
function chartsMain() {
  var today = moment();
  var request_date = moment($("#select_start").val());
  var end_date = moment($("#select_end").val());
  if (request_date > today) {
    swal(
      "Отображение данных невозможно!",
      "Дата запроса находится в будущем",
      "warning"
    );
  } else {
    if ($.fn.dataTable.isDataTable("#charts_table")) {
      table = $("#charts_table").DataTable();
      table.destroy();
    }
    chartTable();
  }
}
function loadCharts() {
  Highcharts.setOptions({
    global: {
      useUTC: false,
    },
    lang: {
      loading: "Загрузка...",
      months: [
        "Январь",
        "Февраль",
        "Март",
        "Апрель",
        "Май",
        "Июнь",
        "Июль",
        "Август",
        "Сентябрь",
        "Октябрь",
        "Ноябрь",
        "Декабрь",
      ],
      weekdays: [
        "Воскресенье",
        "Понедельник",
        "Вторник",
        "Среда",
        "Четверг",
        "Пятница",
        "Суббота",
      ],
      shortMonths: [
        "Янв",
        "Фев",
        "Март",
        "Апр",
        "Май",
        "Июнь",
        "Июль",
        "Авг",
        "Сент",
        "Окт",
        "Нояб",
        "Дек",
      ],
      exportButtonTitle: "Экспорт",
      printButtonTitle: "Печать",
      rangeSelectorFrom: "С",
      rangeSelectorTo: "По",
      rangeSelectorZoom: "Период",
      downloadPNG: "Скачать PNG",
      downloadJPEG: "Скачать JPEG",
      downloadPDF: "Скачать PDF",
      downloadSVG: "Скачать SVG",
      downloadCSV: "Скачать CSV",
      downloadXLS: "Скачать XLS",
      viewFullscreen: "На весь экран",
      viewData: "Показать таблицу",
      printChart: "Напечатать график",
      resetZoom: "Сбросить увеличение",
      resetZoomTitle: "Вернуть масштаб 1:1",
    },
  });
  Highcharts.wrap(
    Highcharts.Chart.prototype,
    "setReflow",
    function (proceed, reflow) {
      var chart = this;

      proceed.call(this, reflow);

      if (reflow !== false && typeof ResizeObserver === "function") {
        // Unbind window.onresize handler so we don't do double redraws
        if (this.unbindReflow) {
          this.unbindReflow();
        }

        var ro = new ResizeObserver(function () {
          //chart.reflow();
        });

        ro.observe(this.renderTo);
      }
    }
  );
  Highcharts.chart("chart_container", {
    plotOptions: {
      series: {
        cursor: "pointer",
        point: {
          events: {
            click: function () {
              var table = $("#charts_table").DataTable();
              var coldata = table.column(0).data();
              var indexes = 0;
              var md = moment.utc(this.category).format("YYYY-MM-DD 22:00");
              for (index = 0; index < coldata.length; index++) {
                var td = coldata[index];
                if (td === md) {
                  indexes = index;
                }
              }
              editRowData(indexes);
            },
          },
        },
      },
    },
    credits: {
      enabled: false,
    },
    chart: {
      zoomType: "x",
      resetZoomButton: {
        position: {
          // align: 'right', // by default
          verticalAlign: "bottom", // by default
          x: 0,
          y: 30,
        },
      },
      events: {
        beforePrint: function () {
          this.setTitle({
            text:
              "Данные с поста " +
              $("#post_n_i").text() +
              " за период " +
              $("#period_ch").text(),
          });
          //this.oldhasUserSize = this.hasUserSize;
          //this.resetParams = [this.chartWidth, this.chartHeight, false];
          //this.setSize(1920, 1080, false);
        },
        afterPrint: function () {
          this.setTitle({
            text: null,
          });
          //this.setSize.apply(this, this.resetParams);
          //this.hasUserSize = this.oldhasUserSize;
        },
      },
    },
    exporting: {
      chartOptions: {
        // specific options for the exported image
        plotOptions: {
          series: {
            dataLabels: {
              enabled: false, //Add toggler to this function
            },
          },
        },
        legend: {
          enabled: false,
        },
      },
      buttons: {
        contextButton: {
          menuItems:
            Highcharts.getOptions().exporting.buttons.contextButton.menuItems.filter(
              (item) => item !== "openInCloud" && item !== "viewData"
            ),
        },
      },
      scale: 2,
      sourceHeight: 279,
      sourceWidth: 522,
      filename: $("#post_n_i").text() + "_" + $("#period_ch").text(),
      fallbackToExportServer: false,
    },
    title: {
      text: "",
      align: "left",
    },
    subtitle: {
      text: "",
      align: "left",
    },
    xAxis: [
      {
        type: "datetime",
        title: {
          text: "Дата",
          enabled: true,
        },
        dateTimeLabelFormats: {
          millisecond: "%H:%M:%S.%L",
          second: "%H:%M:%S",
          minute: "%H:%M",
          hour: "%H:%M",
          day: "%e. %b",
          week: "%e. %b",
          month: "%b '%y",
          year: "%Y",
        },
        //labels: {
        //    format: '{value:%e %B %Y}'
        //},
        gridLineWidth: 2,
        crosshair: true,
      },
    ],
    yAxis: [
      {
        // Level yAxis
        labels: {
          format: "{value}",
          style: {
            color: "#2150eb",
          },
        },
        title: {
          text: "Уровень воды, см",
          style: {
            color: "#2150eb",
          },
        },
      },
      {
        // Fallout yAxis
        gridLineWidth: 0,
        reversed: true,
        title: {
          text: "Осадки, мм",
          style: {
            color: "#3F51B5",
          },
        },
        opposite: true,
        labels: {
          style: {
            color: "#3F51B5",
          },
        },
        //tickInterval: 1
      },
      {
        // Rate yAxis
        gridLineWidth: 0,
        title: {
          text: "Расход, м3/с",
          style: {
            color: Highcharts.getOptions().colors[1],
          },
        },

        opposite: false,
        showEmpty: false,
      },
    ],
    tooltip: {
      shared: true,
    },
    legend: {
      align: "center",
      verticalAlign: "bottom",
      layout: "horizontal",
      backgroundColor:
        (Highcharts.theme && Highcharts.theme.legendBackgroundColor) ||
        "rgba(255,255,255,0.25)",
    },
    series: [
      {
        name: "Суммарное кол-во осадков",
        type: "column",
        color: "#3F51B5",
        yAxis: 1,
        xAxis: 0,
        tooltip: {
          valueSuffix: " мм",
        },
      },
      {
        name: "Уровень воды",
        color: "#2150eb",
        type: "spline",
        yAxis: 0,
        xAxis: 0,
        marker: { radius: 6, symbol: "circle", fillColor: "#2150eb" },
        tooltip: {
          valueSuffix: " см",
        },
      },
      {
        name: "Норма",
        color: Highcharts.getOptions().colors[5],
        type: "spline",
        yAxis: 0,
        xAxis: 0,
        dashStyle: "shortdot",
        marker: {
          enabled: true,
        },
        tooltip: {
          valueSuffix: " см",
        },
      },
    ],
    responsive: {
      rules: [
        {
          condition: {
            maxWidth: 500,
          },
          chartOptions: {
            legend: {
              floating: false,
              layout: "horizontal",
              align: "center",
              verticalAlign: "bottom",
              x: 0,
              y: 0,
            },
          },
        },
      ],
    },
  });
  //$('#AgkSwitch').prop('disabled', false);
}
function chartTable(index) {
  let start_day = moment.utc().add(-1, "months").format("YYYY-MM-DD");

  var idVal = $("input[name=group1]:checked").attr("id");
  $("#agr_f").html($("label[for='" + idVal + "']").text());
  $("#post_n_i").html($("#posts_selecter").val());

  var columns = [];
  columns.push({
    data: "date_utc",
    title: "Период",
    type: "ruDate",
    render: function (data) {
      return new Date(data).toLocaleDateString("ru-RU");
    },
  });

  columns.push({
    data: "water_levels",
    title: "Уровень",
    render: function (data, type, row, meta) {
      return data + " см";
    },
  });

  columns.push({
    data: "falls",
    title: "Осадки",
    render: function (data, type, row, meta) {
      if (data != null) {
        return data + " мм";
      } else {
        return "-";
      }
    },
  });

  param = {
    station_code: $("#posts_selecter").val(),
    datetime: moment.utc(start_day, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD"),
  };
  var res = getTbData(param);

  var row = [];

  var period_levels = res.period_levels;
  var period_falls = res.period_falls;

  // $('#period_ch').html("последний месяц");
  $("#period_ch").html(`за ${period_levels.length} суток`);

  if (period_levels.length > 0) {
    loadCharts();
    var chart = $("#chart_container").highcharts();

    var data_rate = res.norms;
    var data_level = res.period_levels;
    var i = 0;
    while (period_levels.length == 0) {
      i++;
    }

    period_levels.forEach(function (one_d) {
      if (period_falls.length > 0) {
        const match = period_falls.find((one_f) => one_f[0] === one_d[0]);
        row.push({
          date_utc: one_d[0],
          water_levels: one_d[1],
          falls: match ? match[1] : null,
        });
      } else {
        row.push({
          date_utc: one_d[0],
          water_levels: one_d[1],
          falls: null,
        });
      }
    });

    chart.series[0].setData(period_falls);

    chart.series[1].setData(data_level);
    chart.series[2].setData(data_rate);
    chart.series[0].hide();
    chart.yAxis[0].removePlotBand("plot-band-0");
    chart.yAxis[0].removePlotBand("plot-band-1");
    chart.yAxis[0].removePlotBand("plot-band-2");
    if (res.oy != "-") {
      chart.yAxis[0].addPlotBand({
        from: res.oy,
        to: Infinity,
        color: "rgba(224, 43, 43, 0.12)",
        id: "plot-band-0",
        label: {
          align: "left",
          style: {
            color: "#606060",
          },
          x: 40,
        },
      });
    }
    if (res.ny != "-") {
      chart.yAxis[0].addPlotBand({
        from: res.ny,
        to: res.extream_level,
        color: "rgba(255, 246, 82, 0.12)",
        id: "plot-band-1",
      });
    }
    if (res.poima != "-") {
      chart.yAxis[0].addPlotBand({
        from: res.poima,
        to: res.ny,
        color: "rgba(70, 191, 63, 0.12)",
        id: "plot-band-2",
      });
    }
    var table = $("#charts_table").DataTable({
      dom: "Bfrtip",
      language: {
        processing: "Подождите...",
        search: "Поиск:",
        lengthMenu: "Показать _MENU_ записей",
        info: "Записи с _START_ до _END_ из _TOTAL_ записей",
        infoEmpty: "Записи с 0 до 0 из 0 записей",
        infoFiltered: "(отфильтровано из _MAX_ записей)",
        infoPostFix: "",
        loadingRecords: "Загрузка записей...",
        zeroRecords: "Записи отсутствуют.",
        emptyTable: "В таблице отсутствуют данные",
        paginate: {
          first: "Первая",
          previous: "Предыдущая",
          next: "Следующая",
          last: "Последняя",
        },
        aria: {
          sortAscending: ": активировать для сортировки столбца по возрастанию",
          sortDescending: ": активировать для сортировки столбца по убыванию",
        },
        buttons: {
          pageLength: {
            _: "Показать %d записей",
            "-1": "Все записи",
          },
        },
        select: {
          rows: "Выбрано %d записей",
        },
      },
      order: [[0, "asc"]],
      responsive: false,
      paging: false,
      processing: true,
      data: row,
      columns: columns,
      columnDefs: [
        {
          className: "text-center",
          targets: "_all",
        },
      ],
      buttons: [
        {
          extend: "copy",
          text: "Копировать",
          exportOptions: {
            columns: ":visible",
          },
        },
        {
          extend: "excel",
          text: "excel",
          filename:
            "Гидрология - Пост " +
            $("#posts_selecter").val() +
            " c " +
            moment(start_day, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD"),
          exportOptions: {
            columns: ":visible",
          },
        },
        {
          extend: "print",
          text: "Печать",
          title:
            "Гидрология - Пост " +
            $("#posts_selecter").val() +
            " c " +
            moment(start_day, "YYYY-MM-DD HH:mm").format("YYYY-MM-DD"),
          exportOptions: {
            columns: ":visible",
          },
        },
      ],
    });

    jQuery.extend(jQuery.fn.dataTableExt.oSort, {
      "ruDate-desc": function (a, b) {
        var ruDatea = $.trim(a).split(".");
        var ruDateb = $.trim(b).split(".");

        if (ruDatea[2] * 1 < ruDateb[2] * 1) return 1;
        if (ruDatea[2] * 1 > ruDateb[2] * 1) return -1;
        if (ruDatea[2] * 1 == ruDateb[2] * 1) {
          if (ruDatea[1] * 1 < ruDateb[1] * 1) return 1;
          if (ruDatea[1] * 1 > ruDateb[1] * 1) return -1;
          if (ruDatea[1] * 1 == ruDateb[1] * 1) {
            if (ruDatea[0] * 1 < ruDateb[0] * 1) return 1;
            if (ruDatea[0] * 1 > ruDateb[0] * 1) return -1;
          } else return 0;
        }
      },
      "ruDate-asc": function (a, b) {
        var ruDatea = $.trim(a).split(".");
        var ruDateb = $.trim(b).split(".");

        if (ruDatea[2] * 1 < ruDateb[2] * 1) return -1;
        if (ruDatea[2] * 1 > ruDateb[2] * 1) return 1;
        if (ruDatea[2] * 1 == ruDateb[2] * 1) {
          if (ruDatea[1] * 1 < ruDateb[1] * 1) return -1;
          if (ruDatea[1] * 1 > ruDateb[1] * 1) return 1;
          if (ruDatea[1] * 1 == ruDateb[1] * 1) {
            if (ruDatea[0] * 1 < ruDateb[0] * 1) return -1;
            if (ruDatea[0] * 1 > ruDateb[0] * 1) return 1;
          } else return 0;
        }
      },
    });
    $("#charts_table tbody").on("click", "tr", function () {
      var index = $("#charts_table").DataTable().row(this).index();
      editRowData(index);
    });
  } else {
    $(".spinner-main").hide();
    loadCharts();
    $("#charts_table").html();
  }
}

function getTbData(param) {
  var res;
  $.ajax({
    type: "GET",
    url: "/get_hydro_graph",

    data: param,
    dataType: "json",
    async: false,
    complete: function (response) {
      res = response.responseJSON;
    },
    error: function (x, e) {
      $(".spinner-main").hide();
      alert(e);
    },
  });
  return res;
}

//bull

var stations = "";

function initBull() {
  moment.updateLocale("ru", {
    week: {
      dow: 1,
    },
  });
  var m = moment();
  // $('#select_bull_start').val(m.format("YYYY-MM-DD"));
  // $('#today_date').text(m.format('DD.MM.YYYY'))
  //
  // $('#postsgroup').selectpicker({
  //     selectAllText: 'Выбрать все',
  //     deselectAllText: 'Снять выделение',
  // });
  //
  // $('#postsgroup').selectpicker('selectAll');
  //
  // var preset_cookie = getCookie('dayinfo');
  // if (preset_cookie != void 0 && (preset_cookie.includes(',') != '' && preset_cookie.includes(','))) {
  //     preset = getCookie('dayinfo').split(',');
  // }
  // else {
  //     preset = $("#postsgroup :selected").map(function () {
  //         return this.value;
  //     }).get().toString();
  // }
  // $('select[name=postsgroup]').val(preset);
  // $('#postsgroup').selectpicker('refresh');

  $("#get_bull_t").on("click", function () {
    let datetime = $("#select_bull_start").val();

    stations = "";

    $(".jqms-group").each(function () {
      let item = $(this).find(".jqms-item");

      if ($(item).hasClass("checked-station")) {
        let input = $(this).find("input").val();

        stations += input + ",";
      }
    });
    if (!$.fn.DataTable.isDataTable("#day_table")) {
      getBullTable(datetime);
    } else {
      $("#day_table").DataTable().ajax.reload(null, true);
    }
  });
}

function getCookie(name) {
  const target = encodeURIComponent(name) + "=";
  const parts = document.cookie ? document.cookie.split("; ") : [];
  for (const part of parts) {
    if (part.indexOf(target) === 0) {
      return decodeURIComponent(part.substring(target.length));
    }
  }
  return null;
}

function getBullTable(datetime) {
  let param = {
    "coord[latitude]": 48.479327,
    "coord[longitude]": 135.072743,
    type: 1,
    city_id: 77,
    datetime: datetime,
    time_offset: 10,
  };

  let toNum = (v) =>
    v === null || v === undefined || v === "" ? null : Number(v);
  let isNum = (v) => Number.isFinite(v);
  let check_999 = (v) => {
    let n = toNum(v);
    return n !== null && n !== 999.999 ? n : null;
  };
  let check_null = (v) => (v === null || v === undefined || v === "" ? "-" : v);

  let renderDateDDMMM = (d) => {
    if (!d) return "Нет данных";
    let str;
    if (typeof d === "object" && d.date) {
      str = d.date;
    } else {
      str = d;
    }
    let m = moment.utc(str, "YYYY-MM-DD HH:mm:ss", true);
    return m.isValid() ? m.local().format("DD MMM") : "Нет данных";
  };
  var table = $("#day_table").DataTable({
    dom: "Bfrtip",
    language: {
      processing: "Подождите...",
      search: "Поиск:",
      lengthMenu: "Показать _MENU_ записей",
      info: "Записи с _START_ до _END_ из _TOTAL_ записей",
      infoEmpty: "Записи с 0 до 0 из 0 записей",
      infoFiltered: "(отфильтровано из _MAX_ записей)",
      infoPostFix: "",
      loadingRecords: "Загрузка записей...",
      zeroRecords: "Записи отсутствуют.",
      emptyTable: "В таблице отсутствуют данные",
      paginate: {
        first: "Первая",
        previous: "Предыдущая",
        next: "Следующая",
        last: "Последняя",
      },
      aria: {
        sortAscending: ": активировать для сортировки столбца по возрастанию",
        sortDescending: ": активировать для сортировки столбца по убыванию",
      },
      buttons: {
        pageLength: {
          _: "Показать %d записей",
          "-1": "Все записи",
        },
      },
      select: {
        rows: "Выбрано %d записей",
      },
    },
    lengthMenu: [
      [10, 50, 100, 500, -1],
      [10, 50, 100, 500, "Все"],
    ],
    order: [[0, "asc"]],
    responsive: true,
    searching: false,
    paging: false,
    ordering: false,
    columns: [
      { data: "object_name", title: "Река" },
      //{ data: "post_name", title: "Пункт" },
      {
        data: "post_name",
        title:
          "<h4 style='color: white;'>_______<h4>Пункт<h4 style='color: white;'>_______<h4>",
      },
      { data: "water_level_8", title: "В 8 ч., см" },
      { data: "water_level_change", title: "Изм. за сутки, см" },
      {
        data: "trend_day",
        title: "Дата начала тенденции",
        render: function (date) {
          if (date != null && date != "-") {
            return moment
              .utc(date, "YYYY-MM-DD HH:mm")
              .local()
              .format("DD MMM");
          } else {
            return "Нет данных";
          }
        },
      },
      { data: "trend_change", title: "Общее изм. с начала" },
      { data: "poima", title: "Выход на пойму" },
      {
        data: "poima_diff",
        title: "Откл. от поймы",
        render: function (data, type, row) {
          if (data >= 0) {
            return data;
          } else return "-";
        },
      },
      { data: "w_l_norm", title: "Средн. многолет. текущий дек." },
      {
        data: "w_l_norm",
        title: "Отклонение",
        render: function (data, type, row) {
          if (data != null && data != "-" && row.water_level_8 != "") {
            return row.water_level_8 - data;
          } else return "-";
        },
      },
      { data: "fallout", title: "Осадки мм." },
      { data: "water_temper", title: "Темп. воздуха" },
      { data: "air_temper", title: "Темп. воды" },
      { data: "ice_height", title: "Толщина льда, см" },
      { data: "snow_h", title: "Высота снега, см" },
      //{ data: "ice_state", title: "Примечания" }
      {
        data: "ice_state",
        title:
          "<h4 style='color: white;'>_______<h4>Примечания<h4 style='color: white;'>_______<h4>",
      },
    ],
    columnDefs: [
      {
        className: "text-center",
        targets: "_all",
      },
      {
        width: null,
        targets: 0,
      },
      {
        width: null,
        targets: 1,
      },
      {
        width: null,
        targets: 2,
      },
      {
        width: null,
        targets: 5,
      },
      {
        width: null,
        targets: 6,
      },
      {
        width: "5%",
        targets: 7,
      },
      {
        width: null,
        targets: 8,
      },
      {
        width: null,
        targets: 9,
      },
      {
        width: null,
        targets: 10,
      },
      {
        width: null,
        targets: 11,
      },
      {
        width: null,
        targets: 12,
      },
      {
        width: null,
        targets: 13,
      },
      {
        width: null,
        targets: 14,
      },
      {
        width: "30%",
        targets: 15,
      },
    ],
    createdRow: function (row, data, index) {
      //if (data[7] != "-") {
      //    var level = parseInt(data[3]);
      //    var extream = parseInt(data[8]);
      //    var ny = parseInt(data[9]);
      //    var type = extream - level;
      //    if (type <= 0) {
      //        $('td', row).addClass('rowred');
      //    }
      //    else if (ny - level <= 0) {
      //        $('td', row).addClass('rowyel');
      //    }
      //}
    },
    processing: true,
    fixedHeader: true,
    ajax: {
      method: "GET",
      url: "assets/jsons/bulletin.json",
      beforeSend: function (jqXHR, settings) {
        // if (window.location.pathname.split('/').length > 3) {
        //     settings.url = window.location.protocol + "//" + window.location.host + "/" + window.location.pathname.split('/')[1] + settings.url;
        // }
        // else settings.url = window.location.protocol + "//" + window.location.host + "/" + settings.url;
        $(".spinner-main").show();
      },
      data: function (d) {
        console.log(" table d ", d);
        posts = $("#postsgroup :selected")
          .map(function () {
            return this.value;
          })
          .get()
          .toString();
        var dateee = $("#select_bull_start").val();
        d.posts = posts;
        d.start_date = moment(dateee).add(-1, "DAYS").format("YYYY-MM-DD");
        d.data_type = "2,3,14,34,28,10,13,33,21,50";
        d.site_type = 2;
        d.data_time = "22:00";
      },
      complete: function () {
        $(".spinner-main").hide();
      },
      error: function (jqXHR, exception) {
        $(".spinner-main").hide();
        (res = "Ajax request error: "),
          jqXHR.status + " - " + jqXHR.responseText;
      },
      dataSrc: function (json) {
        table.column(13).visible(json.ice_vis);
        table.column(7).visible(json.poima_diff_vis);
        table.column(14).visible(json.snow_vis);
        $("#today_date").text(
          moment($("#select_bull_start").val()).format("DD.MM.YYYY")
        );

        let dayinfo = stations;

        // if(dayinfo == ''){
        //     dayinfo = getCookie('dayinfo');
        // }
        var dayinfo_array = dayinfo.split(",");

        let info = json.info;

        console.log("stations ", dayinfo);
        let indexMap = new Map(info.map((r) => [r.post_index, r]));
        let arrayResult = dayinfo_array
          .map((code) => indexMap.get(code))
          .filter(Boolean);

        return arrayResult;
      },
    },
    buttons: [
      {
        extend: "colvis",
        text: "Показать/скрыть",
        columnText: function (dt, idx, title) {
          return idx + 1 + ": " + title;
        },
      },
      {
        extend: "copy",
        text: "Копировать",
      },
      {
        extend: "excel",
        messageTop:
          "Гидрологические данные за период " +
          moment($("#select_bull_start").val()).format("DD MMMM YYYY"),
        text: "excel",
      },
      {
        extend: "print",
        messageTop:
          "Гидрологические данные за период " +
          moment($("#select_bull_start").val()).format("DD MMMM YYYY"),
        text: "Печать уменьшенная",
        autoPrint: true,
        customize: function (doc) {
          var title = $(doc.document.body).find("h1");

          title.remove();
          var table = $(doc.document.body).find("table");
          table.css("font-size", "7px");
          table.find("td").css("white-space", "normal");
          table.find("td").css("padding", "1px");
        },
        exportOptions: {
          columns: ":visible",
        },
      },
      {
        extend: "print",
        messageTop:
          "Гидрологические данные за период " +
          moment($("#select_bull_start").val()).format("DD MMMM YYYY"),
        text: "Печать обычная",
        //customize: function (doc) {
        //    var title = $(doc.document.body).find('h1');

        //    title.remove();

        //    $(doc.document.body)
        //        .css('font-size', 'auto')
        //        ;
        //    var table = $(doc.document.body).find('table');
        //    table.find('td')
        //        .css('white-space', 'normal');
        //    table.css('table-layout', 'auto');
        //    table.find('td').css('padding', '1px');
        //},
        exportOptions: {
          columns: ":visible",
        },
      },
      {
        extend: "pageLength",
        text: "Количество записей",
      },
    ],
  });
  new $.fn.dataTable.FixedHeader(table);
}

//JOurnals

//cookies work
function savePresetBull() {
  posts = $("#postsgroup :selected")
    .map(function () {
      return this.value;
    })
    .get();
  deleteCookie("dayinfo");
  setCookie("dayinfo", posts.join(","));
  swal("Набор постов сохранен", posts.join(","));
}

function getCookie(name) {
  let matches = document.cookie.match(
    new RegExp(
      "(?:^|; )" +
        name.replace(/([\.$?*|{}\(\)\[\]\\\/\+^])/g, "\\$1") +
        "=([^;]*)"
    )
  );
  return matches ? decodeURIComponent(matches[1]) : undefined;
}
function setCookie(name, value, options = {}) {
  options = {
    path: "/",
  };

  //if (options.expires.toUTCString) {
  //    options.expires = options.expires.toUTCString();
  //}

  let updatedCookie =
    encodeURIComponent(name) + "=" + encodeURIComponent(value);

  for (let optionKey in options) {
    updatedCookie += "; " + optionKey;
    let optionValue = options[optionKey];
    if (optionValue !== true) {
      updatedCookie += "=" + optionValue;
    }
  }

  document.cookie = updatedCookie;
}
function deleteCookie(name) {
  setCookie(name, "", {
    "max-age": -1,
  });
}

// function showModalWithTimer() {
//   const modal = document.querySelector(".myModal");
//   const timerElement = document.querySelector(".timer");
//   let seconds = 60;

//   // Показываем модальное окно
//   modal.style.display = "grid";

//   // Обновляем таймер
//   timerElement.textContent = seconds;

//   const countdown = setInterval(() => {
//     seconds--;
//     timerElement.textContent = seconds;

//     if (seconds <= 0) {
//       clearInterval(countdown);
//       modal.style.display = "none";
//     }
//   }, 1000);
// }

const myModal = document.querySelector(".myModal");
function showSpinner() {
  document.querySelector(".myModal").style.display = "grid";
}

function hideSpinner() {
  document.querySelector(".myModal").style.display = "none";
}

$(document).ready(function () {
  $(".tabs-wrapper").each(function () {
    let ths = $(this);
    ths.find(".tab-item").not(":first").hide();
    ths
      .find(".tab")
      .click(function () {
        const isReportTab = $(this).hasClass("report");
        console.log("isReportTab: ", isReportTab);
        if (isReportTab) {
          //! showModalWithTimer();
          showSpinner();
          //! тут должна вызываться функция, которая будет запрашивать imap
          mainStartReport();

          fetch(`${window.location.origin}/report`)
            .then((response) => response.json())
            .then((data) => {
              console.log("Ответ от сервера:", data);

              mainStartReport();
              hideSpinner();
              // Скрываем модалку при успешном ответе
              // document.querySelector(".myModal").style.display = "none";
            })
            .catch((error) => {
              hideSpinner();
              // Скрываем модалку при успешном ответе
              // document.querySelector(".myModal").style.display = "none";
              console.error("Ошибка загрузки отчетов:", error);
            });
          //! КАК ТУТ СДЕЛАТЬ FETCH запрос
          //   $.getScript("/assets/report.js").done(function () {
          // console.log("report.js загружен");
          //   });
        }
        ths
          .find(".tab")
          .removeClass("active")
          .eq($(this).index())
          .addClass("active");
        ths.find(".tab-item").hide().eq($(this).index()).fadeIn();
      })
      .eq(0)
      .addClass("active");
  });

  $("#collapse_btn").on("click", function () {
    $(this).parent().find(".stations-section").toggle();
  });

  $("#exampleModal").hide();

  function inputDate(ddmmyyyy) {
    const [dd, mm, yyyy] = ddmmyyyy.split(".");
    return `${yyyy}-${mm}-${dd}`;
  }

  var src = moment().format("DD.MM.YYYY");
  $("#select_bull_start").val(inputDate(src));
});
