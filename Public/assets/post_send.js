$(function () {
  jQuery(":input").inputmask();

  moment.updateLocale("ru", {
    week: {
      dow: 1,
    },
  });
  $("#menu_sendtel").addClass("active");

  $("#collapseOne_1").find(".w_20").inputmask("numeric", {});
  $("#collapseOne_1").find(".w_level").inputmask("numeric", {});
  $("#collapseOne_1").find(".w_t").inputmask("numeric", {
    digits: "2",
    min: "0",
    max: "10",
    allowMinus: "false",
    radixPoint: ",",
  });
  $("#collapseOne_1").find(".a_t").inputmask("numeric", {
    digits: "2",
    max: "50",
    radixPoint: ",",
    min: "-49",
  });
  $("#collapseOne_1")
    .find(".rate")
    .inputmask({ mask: "9", repeat: "10", greedy: false });
  $("#collapseOne_1").find(".fall").inputmask("numeric", {
    digits: "3",
    max: "300",
    allowMinus: "false",
    radixPoint: ",",
  });
  $("#collapseOne_1").find(".ice_h").inputmask("numeric", {
    digits: "3",
    max: "999",
    allowMinus: "false",
    radixPoint: ",",
  });

  $("#select_end").val(moment().format("YYYY-MM-DD"));
  $("#select_start").val(moment().add(-5, "Days").format("YYYY-MM-DD"));
  $("#select_start").on("change", function () {
    var m = moment($("#select_start").val(), "YYYY-MM-DD");
    switch ($("#charts_period").val()) {
      case "month":
        $("#select_end").val(m.endOf("month").format("YYYY-MM-DD"));
        break;
      case "five":
        $("#select_end").val(m.add(4, "days").format("YYYY-MM-DD"));
        break;
      case "ten":
        $("#select_end").val(m.add(9, "days").format("YYYY-MM-DD"));
        break;
      case "cvart":
        $("#select_end").val(m.add(3, "months").format("YYYY-MM-DD"));
        break;
    }
  });
  $("#tel_period").on("change", function (e) {
    $("#w_change").prop("disabled", false);
    $("#w_change").parent().parent().parent().removeClass("disabled");
    if (this.value != "08") {
      hideDisplay("tel_data", "block");
      if (this.value == "custom") {
        $("#tel_data").val(moment().format("YYYY-MM-DD"));
      }

      $("#w_change").prop("disabled", false);
      $("#w_change").parent().parent().parent().removeClass("disabled");
      $(".temperature_block").hide();
      $(".fall_block").hide();
      $(".icesnow").hide();
      $(".ice_group").hide();
    } else {
      hideDisplay("tel_data", "none");
      // $("#w_change").parent().parent().parent().addClass('disabled')
      $("#w_change").prop("disabled", false);
      $(".temperature_block").show();
      $(".fall_block").show();
      $(".icesnow").show();
      $(".ice_group").show();
    }
  });
  $("#collapseOne_1")
    .find(".w_level")
    .on("change", function (e) {
      var period;
      if ($("#tel_period").val() != "custom") {
        period = $("#tel_period").val();
      } else {
        period = $("#custom_period").val();
      }

      var lev_prev = getLevelPrev(
        moment.utc().utcOffset(600).format("YYYY-MM-DD "),
        $("#posts_sender").val()
      );

      if (lev_prev == "///") {
        var prev_tab = $("#collapseOne_1");
        lev_prev =
          $("#collapseOne_1").find(".w_level").val() -
          prev_tab.find(".level_last").val();
      } else {
        lev_prev = $("#collapseOne_1").find(".w_level").val() - lev_prev;
      }
      $("#collapseOne_1").find(".w_change").val(lev_prev);
      $("#collapseOne_1").find(".form-line.disabled").addClass("focused");
    });

  $("#posts_sender").on("change", function (e) {
    $(".reset").val("").blur();
    $(".panel-922").remove();
    $(".ice_selector.clone").remove();
    $(".w_change").val("").blur();
    $("#istate_selecter").val("default");

    var sel = $("#istate_selecter");

    if (sel.find('option[value=""]').length) {
      sel.val("");
    } else {
      sel.prop("selectedIndex", 0);
    }

    sel.trigger("change");

    $(".ice_selector")
      .find(".ice_intence")
      .removeClass("ice_intence")
      .addClass("hidden");
    $(".ice_selector").find("#ice_int").val("");

    $("#fall_dur").val("");

    sel.trigger("change");
    $("#kh15_out").val("");
  });

  $(function () {
    const ICE_TEMPLATE_HTML = `
          <div class="col-md-2 ice_selector clone">
            <select class="form-control" title="Ничего не выбрано" data-size="8">
              <option value="">Ничего</option>
              <option value="11">11 - сало</option>
              <option value="12">12 - снежура</option>
              <option value="13">13 - забереги</option>
              <option value="14">14 - припай &gt;100 м</option>
              <option value="15">15 - забереги нависшие</option>
              <option value="16">16 - лдх</option>
              <option value="17">17 - лдх из притока</option>
              <option value="18">18 - лдх поверх льда</option>
              <option value="19">19 - шгх</option>
              <option value="20">20 - внутриводный лед</option>
              <option value="21">21 - пятры</option>
              <option value="22">22 - осевший лед</option>
              <option value="23">23 - навалы льда</option>
              <option value="24">24 - ледяная перемычка в створе поста</option>
              <option value="25">25 - ледяная перемычка в/п</option>
              <option value="26">26 - ледяная перемычка н/п</option>
              <option value="27">27 - Плавучий лед покрывает, 80 % водной поверхности</option>
              <option value="28">28 - Плавучий лед покрывает, 90 % водной поверхности</option>
              <option value="29">29 - Плавучий лед покрывает, 100 % водной поверхности</option>
              <option value="30">30 - затор льда в/п</option>
              <option value="31">31 - затор льда н/п</option>
              <option value="32">32 - затор льда искуственно разрушается</option>
              <option value="33">33 - В районе станции чисто, ниже станции ледостав</option>
              <option value="34">34 - зажор в/п</option>
              <option value="35">35 - зажор н/п</option>
              <option value="36">36 - зажор льда искуственно разрушается</option>
              <option value="37">37 - вода на льду</option>
              <option value="38">38 - вода поверх льда</option>
              <option value="39">39 - закраины</option>
              <option value="40">40 - лед потемнел</option>
              <option value="41">41 - снежница</option>
              <option value="42">42 - лед подняло</option>
              <option value="43">43 - подвижка льда</option>
              <option value="44">44 - разводья</option>
              <option value="45">45 - лед тает на месте</option>
              <option value="46">46 - забереги остаточные</option>
              <option value="47">47 - наслуд</option>
              <option value="48">48 - битый лед</option>
              <option value="49">49 - блинчатый лед</option>
              <option value="50">50 - ледяные поля</option>
              <option value="51">51 - ледяная каша</option>
              <option value="52">52 - стамуха</option>
              <option value="53">53 - лед относит от берега</option>
              <option value="54">54 - лед прижимает к берегу</option>
              <option value="55">55 - Затор усилился и распространился вверх по реке</option>
              <option value="56">56 - Затор усилился и сместился вниз по реке</option>
              <option value="57">57 - Затор ослабевает</option>
              <option value="58">58 - Затор разрушается подрывными и другими техническими средствами</option>
              <option value="59">59 - Затор разрушен</option>
              <option value="60">60 - Взломанный лед</option>
              <option value="61">61 - Навалы льда на берегу</option>
              <option value="62">62 - Лед прижимает к берегу</option>
              <option value="63">63 - лдст неполный</option>
              <option value="64">64 - лдст с полыньями</option>
              <option value="65">65 - лдст</option>
              <option value="66">66 - лдст с торосами</option>
              <option value="67">67 - лдст с грядами торосов</option>
              <option value="68">68 - шуговая дорожка</option>
              <option value="69">69 - подо льдом шуга</option>
              <option value="70">70 - трещины в лдст</option>
              <option value="71">71 - наледь</option>
              <option value="72">72 - лед нависший</option>
              <option value="73">73 - лед ярусный</option>
              <option value="74">74 - лед на дне</option>
              <option value="75">75 - река промерзла</option>
              <option value="76">76 - лед искуственно разрушен</option>
              <option value="77">77 - наледная вода</option>
            </select>
            <div class="hidden ice_int_ch">
              <p class="text-center" style="opacity:0.4">Интенсивность явления (баллы 1-10)</p>
              <div class="form-group form-float">
                <div class="form-line">
                  <input type="text" class="form-control ice_int" name="ice_int">
                </div>
              </div>
            </div>
          </div>
        `;
    // Коды, при которых показываем блок интенсивности
    const ICE_CODES = [
      "12",
      "13",
      "14",
      "16",
      "19",
      "39",
      "48",
      "49",
      "50",
      "64",
    ];

    // Если вдруг остались обёртки bootstrap-select, аккуратно разворачиваем
    function unwrapSelectpicker(root) {
      root.find(".bootstrap-select").each(function () {
        var select = $(this).find("select").first();
        if (select.length) $(this).replaceWith(select);
      });
    }

    // Клонирование
    $(document).on("click", ".panel-original .clone-selector", function () {
      let group = $(this).closest(".ice_group");
      let tpl = group.find(".ice_selector.original").first();
      if (!tpl.length) return;

      let clone = tpl.clone(false);

      clone.removeClass("original").addClass("clone");

      unwrapSelectpicker(clone);

      clone.find("select").each(function () {
        this.selectedIndex = 0;
      });
      clone.find("input, textarea").not("[type=hidden]").val("");

      clone.find(".ice_intence").removeClass("ice_intence").addClass("hidden");

      group.append(clone);
    });
    $(document).on("click", ".panel-922 #ice_add .clone-selector", function () {
      let panel = $(this).closest(".panel-922");
      let group = $(this).closest(".ice_group");

      let tpl = panel.find(".ice_selector").first();

      let clone;

      if (tpl.length) {
        clone = tpl.clone(false).removeClass("original").addClass("clone");
        unwrapSelectpicker(clone);
        clone.find("select").prop("selectedIndex", 0);
        clone.find(".ice_int").val("");
        clone.find(".ice_int_ch").addClass("hidden").removeClass("ice_intence");
      } else {
        clone = $(ICE_TEMPLATE_HTML);
      }
      group.append(clone);
    });

    $(document).on("click", ".clone-delete", function () {
      var group = $(this).closest(".ice_group");
      var lastClone = group.find(".ice_selector.clone").last();
      if (lastClone.length) lastClone.remove();
    });

    $(document).on("change", ".ice_group .ice_selector select", function () {
      var value = String($(this).val());
      var selector = $(this).closest(".ice_selector");

      if (ICE_CODES.indexOf(value) !== -1) {
        // Показать блок интенсивности
        selector
          .find(".hidden")
          .first()
          .removeClass("hidden")
          .addClass("ice_intence");
      } else {
        // Спрятать и очистить интенсивность
        selector
          .find(".ice_intence")
          .removeClass("ice_intence")
          .addClass("hidden");
        selector.find(".ice_int").val("");
      }
    });

    $(document).on("input", ".ice_int", function () {
      var v = $(this).val();

      // Только цифры и запятая
      v = v.replace(/[^\d,]/g, "");

      // Разрешаем только одну запятую
      var firstComma = v.indexOf(",");
      if (firstComma !== -1) {
        v =
          v.slice(0, firstComma + 1) +
          v.slice(firstComma + 1).replace(/,/g, "");
      }

      // Не более 2 знаков после запятой
      if (v.includes(",")) {
        var parts = v.split(",");
        v = parts[0] + "," + parts[1].slice(0, 2);
      }

      $(this).val(v);
    });

    // На blur — приводим к диапазону 0..10 и подчищаем формат
    $(document).on("blur", ".ice_int", function () {
      var v = $(this).val();
      if (!v) return;

      var num = parseFloat(v.replace(",", "."));
      if (isNaN(num)) {
        $(this).val("");
        return;
      }

      // Ограничения 0..10
      if (num < 0) num = 0;
      if (num > 10) num = 10;

      // Форматируем с запятой, до 2 знаков, убираем незначащие нули
      var fixed = (Math.round(num * 100) / 100).toFixed(2); // "X.YY"
      var parts = fixed.split("."); // ["X","YY"]
      if (parts[1] === "00") {
        $(this).val(parts[0]); // без десятичной части
      } else if (parts[1][1] === "0") {
        $(this).val(parts[0] + "," + parts[1][0]); // одна цифра после запятой
      } else {
        $(this).val(parts[0] + "," + parts[1]); // две цифры после запятой
      }
    });
  });

  $.ajaxSetup({
    beforeSend: function (jqXHR, settings) {
      if (window.location.pathname.split("/").length > 3) {
        settings.url =
          window.location.protocol +
          "//" +
          window.location.host +
          "/" +
          window.location.pathname.split("/")[1] +
          settings.url;
      } else
        settings.url =
          window.location.protocol +
          "//" +
          window.location.host +
          "/" +
          settings.url;
      $(".spinner-main").show();
    },
  });
});
//Send block
function createTelegram() {
  $("#kh15_out").val("");
  var text = $("#posts_sender option:selected").val();
  var period = $("#tel_period option:selected").val();
  if (period != "custom") {
    text =
      text +
      "\n" +
      moment.utc().utcOffset(600).format("DD") +
      $("#tel_period option:selected").val() +
      "1";
  } else {
    text =
      text +
      "\n" +
      moment.utc().utcOffset(600).format("DD") +
      $("#custom_period").val() +
      "1";
  }

  numPanel = $("#kh15_group" + " .panel.panel-primary").length;
  for (var i = 1; i < numPanel + 1; i++) {
    var one_group = $("#collapseOne_" + i);
    var ext_period = one_group.find(".ext_period");
    if (one_group.find(".pbd-922").length != 0) {
      text = text + "\n922" + moment(ext_period.val()).format("DD");
    }
    var wt_level = one_group.find(".w_level");
    var w_change = one_group.find(".w_change");
    var w_20 = one_group.find(".w_20");
    var w_t = one_group.find(".w_t");
    var a_t = one_group.find(".a_t");
    var w_rate = one_group.find(".rate");
    var w_fall = one_group.find(".fall");
    var fall_dur = one_group.find("#fall_dur");

    var ice_h = one_group.find(".ice_h");
    var snow_h = one_group.find("#snow_h");

    if (wt_level.val() != "") {
      var w_lev = wt_level.val();
      if (w_lev < 0) {
        w_lev = 5000 + Math.abs(w_lev);
      }
      text = text + " " + "1" + checkDigits(w_lev, 4);
    }
    if (w_change.val() != "") {
      var change = parseInt(w_change.val());
      if (change > 0) {
        text = text + " " + "2" + checkDigits(w_change.val(), 3) + "1";
      } else if (change < 0) {
        text =
          text + " " + "2" + checkDigits(Math.abs(change).toString(), 3) + "2";
      } else if (change == 0) {
        text = text + " " + "20000";
      }
    }
    if (w_20.val() != "") {
      var two_lev = w_20.val();
      if (two_lev < 0) {
        two_lev = 5000 + Math.abs(two_lev);
      }
      text = text + " " + "3" + checkDigits(two_lev, 4);
    }
    if (w_t.val() != "") {
      var water_t = w_t.val().replace(",", ".");
      text = text + " " + "4" + checkTemp(water_t, 1);
      if (a_t.val() != "") {
        var air_t = a_t.val().replace(",", ".");
        text = text + checkTemp(air_t, 2);
      } else {
        text = text + "//";
      }
    }

    var numIce = one_group.find(".ice_group" + " .ice_selector.clone");
    var ice_group = [];
    if (numIce.length != 0) {
      numIce.each(function (index) {
        var one_ice = $(numIce[index]);
        var ice_st = one_ice.find("#istate_selecter").val();
        if (ice_st != "") {
          var i_s = "";
          var ice_int = one_ice.find(".ice_int").val();
          if (ice_int != "") {
            i_s = ice_st + checkDigits(Math.round(ice_int).toString(), 2);
          } else {
            if (one_ice.find(".ice_int_ch") != null) {
              i_s = ice_st + ice_st;
            } else {
              i_s = ice_st;
            }
          }
          ice_group.push(i_s);
        }
      });
      var ice_temp = [];
      for (var j = 0; j < ice_group.length; j++) {
        if (ice_group[j].length != 4) {
          ice_temp.push(ice_group[j]);
        } else {
          if (ice_group[j] == "0000") {
            text = text + " " + "6" + ice_group[j];
          } else {
            text = text + " " + "5" + ice_group[j];
          }
        }
      }
      for (var t = 0; t < ice_temp.length; ) {
        if (t != ice_temp.length - 1) {
          text = text + " " + "5" + ice_temp[t] + ice_temp[t + 1];
          t = t + 2;
        } else {
          text = text + " " + "5" + ice_temp[t] + ice_temp[t];
          t = t + 1;
        }
      }
    }

    if (w_rate.val() != "") {
      var rate = w_rate.val();
      text = text + " " + "8" + rate.length + checkDigits(rate.toString(), 3);
    }
    if (ice_h.val() != "") {
      if (snow_h.find("option:selected").val() != "")
        text = text + " " + "7" + checkDigits(ice_h.val(), 3) + snow_h.val();
      else text = text + " " + "7" + checkDigits(ice_h.val(), 3) + "0";
    }
    if (w_fall.val() != "") {
      var fall = w_fall.val().replace(",", ".");
      if ((fall < 1 && fall > 0.1) || fall == "0.0") {
        fall = 990 + fall * 10;
      }
      if (fall_dur.find("option:selected").val() != "")
        text =
          text +
          " " +
          "0" +
          checkDigits(Math.round(fall).toString(), 3) +
          fall_dur.val();
      else
        text =
          text + " " + "0" + checkDigits(Math.round(fall).toString(), 3) + "/";
    }
  }
  $("#kh15_out").val(text + "=");
}

function sendGeneral() {
  var textarea = $("#general_out").val();

  var data = {
    telegram: textarea,
    adress: "1",
    type: "INTERNAL",
  };

  $.ajax({
    url: "/send_mail",
    method: "GET",
    data: data,
    success: function (res) {
      $(".spinner-main").hide();
      swal("Отправлено", "Телеграмма отправлена в АСПД.", "success");
    },
    error: function (err) {
      $(".spinner-main").hide();
      console.log(err);
      swal("Ошибка", "Ошибка передачи, обратитесь в ОМО", "error");
    },
  });
}
function sendKH15() {
  var textarea = document.createElement("p");

  // const myModal = document.querySelector('.myModal');
  // function showSpinner() {
  //     document.querySelector('.myModal').style.display = 'grid';
  // }

  // function hideSpinner() {
  //     document.querySelector('.myModal').style.display = 'none';
  // }

  textarea.rows = 6;
  textarea.innerText = $("#kh15_out").val();
  textarea.setAttribute("style", "white-space: pre-line; text-align: left;");
  textarea.onkeyup = function () {
    swal.setActionValue({
      confirm: this.value,
    });
  };

  swal({
    title: "Телеграмма КН-15",
    content: textarea,
    buttons: ["Отмена", "Отправить"],
  }).then(function (value) {
    if (value && value !== true && value !== "") {
    }

    if (value === true || value === "") {
      var telperiod = $("#tel_period option:selected").val();
      var period;
      if (telperiod != "custom") {
        period = $("#tel_period option:selected").val();
      } else {
        period = $("#custom_period").val();
      }
      var data = {
        telegram: textarea.innerText.replace("\n", " "),
        adress: "1",
        type: "HYDRO",
        station_code: $("#posts_sender").val(),
        date:
          moment.utc().utcOffset(600).format("YYYY-MM-DD ") + period + ":00",
      };
      $.ajax({
        url: "/send_mail",
        method: "GET",
        data: data,
        // beforeSend: function () {
        //   showSpinner();
        // },
        success: function (res) {
          $(".spinner-main").hide();
          // hideSpinner();
          swal("Отправлено", "Телеграмма отправлена в АСПД.", "success");
        },
        error: function (err) {
          $(".spinner-main").hide();
          console.log(err);
          // hideSpinner();
          swal("Ошибка", "Ошибка передачи, обратитесь в ОМО", "error");
        },
      });
    }
  });
}
function checkDigits(value, counter) {
  var response = "";
  var change_num = counter - value.length;
  if (change_num > 0) {
    for (i = 0; i < change_num; i++) {
      response = response + "0";
    }
  } else if (change_num < 0) {
    value = value.slice(0, change_num);
  }
  return response + value;
}
function checkTemp(value, type) {
  var response = "";
  if (type == 1) {
    if (value < 1) {
      response = "0" + Math.abs(value * 10);
    } else {
      response = Math.abs(value * 10);
    }
  } else {
    if (value >= 0) {
      response = Math.round(value);
    } else {
      response = 50 + Math.abs(Math.round(value));
    }
  }
  return checkDigits(response.toString(), 2);
}
function hideDisplay(divName, type) {
  var x = document.getElementById(divName);
  x.style.display = type;
}
function getLevelPrev(date, post) {
  var res;
  if ($("#tel_period").val() != "08") {
    return 0;
  }
  var param = {
    station_code: post,
    datetime: date,
  };
  $.ajax({
    type: "GET",
    url: "get_hydro_graph",
    dataType: "json",
    async: false,
    beforeSend: function (jqXHR, settings) {
      if (window.location.pathname.split("/").length > 3) {
        settings.url =
          window.location.protocol +
          "//" +
          window.location.host +
          "/" +
          window.location.pathname.split("/")[1] +
          settings.url;
      } else
        settings.url =
          window.location.protocol +
          "//" +
          window.location.host +
          "/" +
          settings.url;
      $(".spinner-main").show();
    },
    data: param,
    success: function (data) {
      $(".spinner-main").hide();
      date = moment(date).add(-1, "day").format("YYYY-MM-DD");
      let level_last_date = moment(data.level_last_date).format("YYYY-MM-DD");
      if (date == level_last_date) {
        res = data.level_last;
      } else {
        res = "///";
      }
    },
    error: function (jqXHR, exception) {
      $(".spinner-main").hide();
      (res = "Ajax request error: "), jqXHR.status + " - " + jqXHR.responseText;
    },
  });
  return res;
}

function addDays(date, days) {
  var d = new Date(date.getTime());
  d.setDate(d.getDate() + days);
  return d;
}
function formatDateYMD(date) {
  var yyyy = date.getFullYear();
  var mm = String(date.getMonth() + 1).padStart(2, "0");
  var dd = String(date.getDate()).padStart(2, "0");
  return yyyy + "-" + mm + "-" + dd;
}
function unwrapSelectWrappers($root) {
  // Заменяем div.bootstrap-select на сам <select>
  $root.find(".bootstrap-select").each(function () {
    var $select = $(this).find("select").first();
    if ($select.length) {
      $(this).replaceWith($select);
    }
  });
  // Убираем класс плагина, если остался на select
  $root.find("select.selectpicker").removeClass("selectpicker");
}

function addGroup(type) {
  $("#kh15_group" + " .panel-collapse.in").toggle("hide");
  var group = $("#kh15_group");
  numPanelOpen = $("#kh15_group" + " .panel-collapse").length;
  group.append(
    '<div class="panel panel-primary panel-922" value="' +
      (numPanelOpen + 1) +
      '">' +
      '    <div class="panel-heading" role="tab" id="headingOne_' +
      (numPanelOpen + 1) +
      '">' +
      '        <a class="close" href="javascript:void(0);" style="color:red; opacity:1;">×</a>' +
      '        <h4 class="panel-title">' +
      '            <div role="button" data-toggle="collapse"  href="#collapseOne_' +
      (numPanelOpen + 1) +
      '"  aria-expanded="true" aria-controls="collapseOne_' +
      (numPanelOpen + 1) +
      '">' +
      "                Блок телеграммы КН-15 (" +
      type +
      ")" +
      "                                    </div>" +
      "        </h4>" +
      "    </div>" +
      '<div id="collapseOne_' +
      (numPanelOpen + 1) +
      '" class="panel-collapse collapse in" role="tabpanel" aria-labelledby="headingOne_' +
      (numPanelOpen + 1) +
      '" aria-expanded="true">' +
      "</div>" +
      "</div>"
  );
  switch (type) {
    case 922: {
      var newPanelId = "#collapseOne_" + (numPanelOpen + 1);
      var $target = $(newPanelId);

      // 1) Клонируем шаблон блока и вставляем
      var $clonePanelBody = $(".pbd-temp-922")
        .first()
        .clone(true)
        .removeAttr("style")
        .removeClass("pbd-temp-922")
        .addClass("pbd-922");

      $clonePanelBody.appendTo($target);

      // 2) Устанавливаем дату ext_period = сегодня - кол-во уже существующих панелей (локальный YYYY-MM-DD)
      var daysBack = $(".panel-922").length; // как в исходном коде
      var dt = addDays(new Date(), -daysBack);
      $clonePanelBody.find(".ext_period").val(formatDateYMD(dt));

      // 3) Ледовые явления: клонируем .ice_selector.original
      var $iSel = $(".ice_selector.original")
        .first()
        .clone(false)
        .removeClass("original")
        .addClass("clone");

      // Распаковываем возможные .bootstrap-select, убираем классы плагина
      unwrapSelectWrappers($iSel);

      // Гарантированно скрываем блок интенсивности в клоне
      $iSel.find(".ice_intence").removeClass("ice_intence").addClass("hidden");
      $iSel.find(".ice_int_ch").addClass("hidden");
      // Сброс значений
      $iSel.find("select").each(function () {
        this.selectedIndex = 0;
      });
      $iSel.find("input, textarea").not("[type=hidden]").val("");

      $target.find(".ice_group").append($iSel);

      // 4) Период выпадения осадков: клонируем .fall_selector.orig
      var $fall = $(".fall_selector.orig")
        .first()
        .clone(false)
        .removeClass("orig");
      unwrapSelectWrappers($fall);
      $fall.find("select").each(function () {
        this.selectedIndex = 0;
      });
      $target.find(".fallout").append($fall);

      // 5) Высота снега: клонируем .snow_selector.orig
      var $snow = $(".snow_selector.orig")
        .first()
        .clone(false)
        .removeClass("orig");
      unwrapSelectWrappers($snow);
      $snow.find("select").each(function () {
        this.selectedIndex = 0;
      });
      $target.find(".snow_s").append($snow);

      break;
    }
    default:
      break;
  }
  $("#headingOne_" + (numPanelOpen + 1))
    .find(".close")
    .on("click", function (event) {
      var parent = $(this).closest(".panel.panel-primary");
      parent.remove();
    });
  var clone = $(".pbd-temp-922").clone(true);
  clone
    .find(".w_level")
    .inputmask({ mask: "9", repeat: "10", greedy: false })
    .on("change", function (event) {
      var parent = $(this).closest(".panel-body");
      var pan_num = parseInt($(this).closest(".panel-922").attr("value")) + 1;
      var ext_period = parent.find(".ext_period");
      var lev_prev = getLevelPrev(
        moment(ext_period.val()).format("YYYY-MM-DD " + $("#tel_period").val()),
        clone.find(".w_level").val(),
        "wl_change"
      );

      if (lev_prev == "///") {
        var prev_tab = $("#collapseOne_" + pan_num);
        lev_prev =
          parent.find(".w_level").val() - prev_tab.find(".w_level").val();
      } else {
        lev_prev = parent.find(".w_level").val() - lev_prev;
      }

      parent
        .find(".w_change")
        .val(lev_prev)
        .inputmask({ alias: "numeric", greedy: false });
      parent.find(".form-line.disabled").addClass("focused");
    });

  clone.find(".w_20").inputmask({ mask: "9", repeat: "10", greedy: false });
  clone.find(".w_t").inputmask("numeric", {
    digits: "2",
    radixPoint: ",",
    max: "10",
    allowMinus: "false",
  });
  clone.find(".a_t").inputmask("numeric", {
    digits: "2",
    radixPoint: ",",
    max: "80",
    min: "-80",
  });
  clone.find(".rate").inputmask({ mask: "9", repeat: "10", greedy: false });
  clone.find(".fall").inputmask({ alias: "numeric", greedy: false });
  clone.find(".ice_h").inputmask({ alias: "numeric", greedy: false });
}

function modalSendWater() {
  var param = {
    post_index: $("#post_selecter_send").val(),
    date: moment().add(-1, "day").format("YYYY-MM-DD 22:00"),
    data: $("#water_send").val(),
  };
  $.ajax({
    type: "GET",
    url: "/hydro/sendWaterTemper",
    async: true,
    dataType: "json",
    beforeSend: function (jqXHR, settings) {
      if (window.location.pathname.split("/").length > 3) {
        settings.url =
          window.location.protocol +
          "//" +
          window.location.host +
          "/" +
          window.location.pathname.split("/")[1] +
          settings.url;
      } else
        settings.url =
          window.location.protocol +
          "//" +
          window.location.host +
          "/" +
          settings.url;
      $(".spinner-main").show();
    },
    data: param,
    success: function (data) {
      $(".spinner-main").hide();
      $("#exampleModal").modal("toggle");
      swal("Отправлено", "Данные отправлены.", "success");
    },
    error: function (jqXHR, exception) {
      $(".spinner-main").hide();
      $("#exampleModal").modal("toggle");
      swal("Ошибка", "Обратитесь в ОМО", "error");

      (res = "Ajax request error: "), jqXHR.status + " - " + jqXHR.responseText;
      console.log(res);
      console.log(exception);
    },
  });
}
