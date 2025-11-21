$(function () {
    $('.edit_post_index').addClass('focused').find('input').val($('#edit_post_selecter').val());
    $('.edit_post_name').addClass('focused').find('input').val($('#edit_post_selecter').find("option:selected").text());

    $.ajaxSetup({
        beforeSend: function (jqXHR, settings) {
            if (window.location.pathname.split('/').length > 3) {
                settings.url = window.location.protocol + "//" + window.location.host + "/" + window.location.pathname.split('/')[1] + settings.url;
            }
            else settings.url = window.location.protocol + "//" + window.location.host + "/" + settings.url;
            $('.spinner-main').show();
        },
    });
    //
    // $('#edit_post_selecter').on('changed.bs.select', function () {
    //     $('.edit_post_index').addClass('focused').find('input').val($(this).val());
    //     $('.edit_post_name').addClass('focused').find('input').val($(this).find("option:selected").text());
    //     removeSplines();
    //
    //     getInfoPost();
    // });
    $('.spline-add').on('click', function () {
        var clone = $(this).closest('.spline_info.original').clone(true).removeClass('original').addClass('clone');
        clone.find('input').val('').blur();
        clone.find('.spline-add').remove();
        clone.append('<button type="button" class="btn btn-warning spline-delete">Удалить</button>');
        clone.appendTo('.spline-group');
        $('.spline-delete').on('click', function () {
            $(this).closest('.spline_info.clone').remove();
        });
    });

    $('.edit_send').on('click', function () {
        sendPostEdit();
    });
    //
    // getInfoPost();
    //
    // $('#post_selecter_send').on('change', function () {
    //     $('.spinner-main').show();
    //     update_init_Table();
    // });
    //
    // $('a[data-toggle="tab"]').on('shown.bs.tab', function (e) {
    //     $.fn.dataTable.tables({ visible: true, api: true }).columns.adjust();
    //     update_init_Table();
    // });
})
function update_init_Table() {
    if (!$.fn.DataTable.isDataTable('#send_table')) {
        sendTable();
    }
    else {
        $('#send_table').DataTable().clear().draw();
        $('#send_table').DataTable().ajax.reload(null, true);
    }
}
// function getInfoPost() {
//     // var spline_group = $('.spline-group');
//     // var data = getSplines($('#edit_post_selecter').val());
//     // var splines = JSON.parse(data);
//     // splines.forEach(function (one_spline) {
//     //     var clone = spline_group.find('.spline_info.original').clone(true).removeClass('original').addClass('clone');
//     //     //clone.find('.spline-add').removeClass('spline-add').addClass('spline-delete').text('Удалить');
//     //     clone.find('.spline-add').remove();
//     //     clone.append('<button type="button" class="btn btn-warning spline-delete">Удалить</button>');
//     //     clone.find('.edit_spline_index').val(one_spline[0]).closest('.form-line').addClass('focused');
//     //     clone.find('.edit_spline_metro').val(one_spline[1]).closest('.form-line').addClass('focused');
//     //     //clone.find('.form-line').addClass('focused');
//     //     clone.appendTo('.spline-group');
//     //
//     // });
//     // $('.spline-delete').on('click', function () {
//     //     $(this).closest('.spline_info.clone').remove();
//     // });
//     try {
//         const spline_group = $('.spline-group');
//         const splines = getSplines($('#edit_post_selecter').val());
//
//         splines.forEach(function (one_spline) {
//             const clone = spline_group.find('.spline_info.original')
//                 .clone(true).removeClass('original').addClass('clone');
//             clone.find('.spline-add').remove();
//             clone.append('<button type="button" class="btn btn-warning spline-delete">Удалить</button>');
//             clone.find('.edit_spline_index').val(one_spline[0]).closest('.form-line').addClass('focused');
//             clone.find('.edit_spline_metro').val(one_spline[1]).closest('.form-line').addClass('focused');
//             clone.appendTo('.spline-group');
//         });
//
//         $('.spline-delete').off('click').on('click', function () {
//             $(this).closest('.spline_info.clone').remove();
//         });
//     } catch (e) {
//         console.error(e);
//         swal('Ошибка', e.message, 'error');
//     }
// }

function sendPostEdit() {
    var splines = $('.spline_info.clone');
    var splines_array = [];
    splines.each(function () {
        splines_array.push($(this).find('.edit_spline_index').val() + ';' + $(this).find('.edit_spline_metro').val());
    });
    var param = {
        'post_index': $('#edit_post_selecter').val(),
        'splines': splines_array.join('|')
    };
    $.ajax({
        type: 'GET',
        url: '/api/editPost',
        async: true,
        dataType: "json",
        beforeSend: function (jqXHR, settings) {
            // if (window.location.pathname.split('/').length > 3) {
            //     settings.url = window.location.protocol + "//" + window.location.host + "/" + window.location.pathname.split('/')[1] + settings.url;
            // }
            // else settings.url = window.location.protocol + "//" + window.location.host + "/" + settings.url;
            $('.spinner-main').show();

        },
        data: param,
        success: function (data) {
            $('.spinner-main').hide();
            swal('success', data, 'success');
        },
        error: function (jqXHR, exception) {
            $('.spinner-main').hide();
            swal('Ошибка', 'Обратитесь в ОМО', 'error');
            res = 'Ajax request error: ', jqXHR.status + ' - ' + jqXHR.responseText;
        }
    });
}
function sendTable() {
    $('#send_table').DataTable({
        'language': {
            "processing": "Подождите...",
            "search": "Поиск:",
            "lengthMenu": "Показать _MENU_ записей",
            "info": "Записи с _START_ до _END_ из _TOTAL_ записей",
            "infoEmpty": "Записи с 0 до 0 из 0 записей",
            "infoFiltered": "(отфильтровано из _MAX_ записей)",
            "infoPostFix": "",
            "loadingRecords": "Загрузка записей...",
            "zeroRecords": "Записи отсутствуют.",
            "emptyTable": "В таблице отсутствуют данные",
            "paginate": {
                "first": "Первая",
                "previous": "Предыдущая",
                "next": "Следующая",
                "last": "Последняя"
            },
            "aria": {
                "sortAscending": ": активировать для сортировки столбца по возрастанию",
                "sortDescending": ": активировать для сортировки столбца по убыванию"
            },
            buttons: {
                pageLength: {
                    _: "Показать %d записей",
                    '-1': "Все записи"
                }
            },
            select: {
                rows: "Выбрано %d записей"
            }
        },
        "ajax": {
            "method": "GET",
            "url": "/api/getPosts",
            "async": false,
            "data": function (d) {
                d.posts = $('#post_selecter_send').val();
                d.start_date = moment().add(-8, 'DAYS').format("YYYY-MM-DD 10:00");
                d.data_type = '2,3,14,34,28,10,13,33';
                d.site_type = 2;
                d.data_time = '22:00';
                d.time_agr = '';
                d.end_date = moment().format("YYYY-MM-DD 23:59");
                d.telegram_table = true;
            },
            complete: function (json) {
                $('.spinner-main').hide();

            },
            error: function (x, e) {
                $('.spinner-main').hide();
                alert(e);
            },
            "dataSrc": function (json) {
                var data = JSON.parse(json);
                //let wl8 = '', wl20 = '', wlch = '', wt = '', at = '', ice = '', fall = '', rate = '', date_time = '', spline_n_8 = '', spline_n_20 = '', spline_measure_8 = '', spline_measure_20 = '', description = '', ice_h = '';
                let response = [];
                if (data.length != 0) {
                    var days = [];
                    var one_day = [];
                    one_day.push([data[0].post_value[0]]);
                    days.push([data[0].post_value[0]]);
                    for (var i = 1; i <= data[0].post_value.length-1; i++) {
                        for (var j = 0; j < days.length; j++) {
                            if (data[0].post_value[i][0].substr(0, 5) == days[j][0][0].substr(0, 5)) {
                                days[j].push(data[0].post_value[i]);
                                break;
                            }
                            else {
                                if (j == days.length - 1) {
                                    days.push([data[0].post_value[i]]);
                                    i++;
                                }
                            }
                        }
                    }
                    days.forEach(function (day_values) {
                        let wl8 = '', wl20 = '', wlch = '', wt = '', at = '', ice = '', fall = '', rate = '', date_time = '', spline_n_8 = '', spline_n_20 = '', spline_measure_8 = '', spline_measure_20 = '', description = '', ice_h = '';

                        day_values.forEach(function (values) {
                            date_time = values[0].substr(0, 10) + ' 22:00';

                            switch (values[2]) {
                                case '2':
                                    if (values[0].substr(-5, 2) == '22') {
                                        wl8 = values[1];
                                    }
                                    else { wl20 = values[1]; }
                                    break;
                                case '3':
                                    fall = values[1];
                                    break;
                                case '14':
                                    rate = values[1];
                                    break;
                                case '28':
                                    wlch = values[1];
                                    break;
                                case '10':
                                    at = values[1];
                                    break;
                                case '13':
                                    wt = values[1];
                                    break;
                                case '33':
                                    ice = values[1];
                                    break;
                                case 'splines':
                                    var spl_inf = values[1].split('::');
                                    spline_n_8 = spl_inf[0];
                                    spline_n_20 = spl_inf[1];
                                    var spl_meas = values[3].split('::');
                                    spline_measure_8 = spl_meas[0];
                                    spline_measure_20 = spl_meas[1];
                                    description = values[4];
                                    break;
                            }
                        });
                        var one_row = {
                            "period": '<div class="row">' + moment.utc(date_time, 'DD.MM.YYYY HH:mm').local().format('DD.MM.YYYY') + '</div>',
                            "w_l_8":
                                ' <div class=\'form-line\'>' +
                                wl8 +
                                ' </div>',
                            "w_l_change":
                                ' <div class=\'form-line\'>' +
                                wlch +
                                ' </div>',
                            "w_l_20":
                                ' <div class=\'form-line\'>' +
                                wl20 +
                                ' </div>',
                            "w_t":
                                ' <div class=\'form-line\'>' +
                                wt +
                                ' </div>',
                            "a_t":
                                ' <div class=\'form-line\'>' +
                                at +
                                ' </div>',
                            "ice":
                                ' <div class=\'form-line\' id=\'ice_cube_send\'>' +
                                ice +
                                ' </div>',
                            "fall":
                                ' <div class=\'form-line\'>' +
                                fall +
                                ' </div>',
                            "ice_h": ice_h,
                            "spline_n_8": '№' + spline_n_8,
                            "spline_measure_8":
                                ' <div class=\'form-line\'>' +
                                spline_measure_8 +
                                ' </div>',
                            "spline_n_20": '№' + spline_n_20,
                            "spline_measure_20":
                                ' <div class=\'form-line\'>' +
                                spline_measure_20 +
                                ' </div>',
                            "description": ' <div class=\'form-line\'>' +
                                description +
                                ' </div>'
                        };

                        response.push(one_row);
                    });
                }
                response.push(
                    {
                        "period": '<div class="row editable"><span class="date_tel">' + moment.utc().local().format('DD.MM.YYYY') + '</span></br><span class= "sended_check" style="color:green" ></span></div>',
                        "w_l_8":
                            '<input type=\'text\' class=\'form-control - sm w_l_send reset\' id=\'w_l_8_send\' inputmode=\'numeric\'>',
                        "w_l_change":
                            '<input type=\'text\' class=\'form-control w_l_send reset\' id=\'w_l_change\' inputmode=\'numeric\' style=\'text - align: right; \'>',
                        "w_l_20":
                            '<input type=\'text\' class=\'form-control w_l_send reset\' id=\'w_l_20_send\' inputmode=\'numeric\' style=\'text - align: right; \'>',
                        "w_t":
                            '<input type=\'text\' class=\'form-control w_t_send reset\' id=\'w_t_send\' inputmode=\'numeric\' style=\'text - align: right; \'>',
                        "a_t":
                            ' <div class=\'form-line\'>' +
                            '     <input type=\'text\' class=\'form-control a_t_send reset\' id=\'a_t_send\' inputmode=\'numeric\' style=\'text - align: right; \'>' +
                            ' </div>',
                        "ice":
                            ' <div class=\'form-line\' id=\'ice_cube_send\'>' +
                            '     <input type=\'text\' class=\'form-control ice_send reset\' maxlength=\'4\' id=\'ice_send\' inputmode=\'numeric\' style=\'text - align: right; \'>' +
                            ' </div>' +
                            '<button type=\'button\' class=\'btn btn-success waves-effect add_ice\' onclick=\'add_toIceCube(this);\'>+</button>' +
                            '<button type=\'button\' class=\'btn btn-warning waves-effect del_ice\' onclick=\'del_fromIceCube(this);\'>-</button>',
                        "fall":
                            ' <div class=\'form-line\'>' +
                            '     <input type=\'text\' class=\'form-control fall_send reset\' id=\'fall_send\' inputmode=\'numeric\' style=\'text - align: right; \'>' +
                            ' </div>',
                        "ice_h":
                            moment.utc().local().format('DD'),
                        "spline_n_8": $('#post_selecter_send').val(),
                        "spline_measure_8":
                            ' <div class=\'form-line\'>' +
                            '     <input type=\'text\' class=\'form-control w_l_send reset spline_8\' id=\'spline_8\' inputmode=\'numeric\' style=\'text - align: right; \' onchange=\'calculateLev(this);\'>' +
                            ' </div>',
                        "spline_n_20": $('#post_selecter_send').val(),
                        "spline_measure_20":
                            ' <div class=\'form-line\'>' +
                            '     <input type=\'text\' class=\'form-control w_l_send reset spline_20\' id=\'spline_20\' inputmode=\'numeric\' style=\'text - align: right; \' onchange=\'calculateLev(this);\'>' +
                            ' </div>',
                        "description":
                            ' <div class=\'form-line\'>' +
                            '     <textarea type=\'text\' class=\'form-control description reset\' id=\'description\' ></textarea>' +
                            ' </div>'
                    }
                );
                return response;
            }
        },
        "autoWidth": false,
        "searching": false,
        "paging": false,
        "ordering": false,
        "info": false,
        fixedHeader: true,
        responsive: false,
        columns: [
            {
                "data": "period", "title": "Период", render: function (data) {
                    return data;
                }
            },
            { "data": "w_l_8", "title": "Уровень воды 08:00" },
            { "data": "w_l_change", "title": "Изменение" },
            { "data": "w_l_20", "title": "Уровень воды 20:00" },
            { "data": "w_t", "title": "T воды" },
            { "data": "a_t", "title": "T воздуха" },
            { "data": "ice", "title": "Ледовые" },
            { "data": "fall", "title": "Осадки" },
            {
                "data": "ice_h", "title": "Толщина льда", render: function (data) {
                    if (data != '') {
                        var day = parseInt(data);
                        if (data != '') {
                            var day = parseInt(data) % 5;
                            var today = moment().format('DD');
                            var lastday = '';
                            if (parseInt(data) > parseInt(today)) { lastday = moment().add(-1,'month').endOf('month').format('DD'); }
                            else { lastday = moment().endOf('month').format('DD')}
                            if (day == 0 || data == lastday) {
                                options = '<option value="0" selected="selected">Снега нет</option>' +
                                    '<option value="1">Менее 5</option>' +
                                    '<option value="2">5-10</option>' +
                                    '<option value="3">11-15</option>' +
                                    '<option value="4">16-20</option>' +
                                    '<option value="5">21-25</option>' +
                                    '<option value="6">26-35</option>' +
                                    '<option value="7">36-50</option>' +
                                    '<option value="8">51-70</option>' +
                                    '<option value="9">Выше 50</option>';
                                var first = ' <div class=\'form-line\'>' +
                                    '     <input type=\'text\' class=\'form-control ice_h reset\' id=\'ice_h\' inputmode=\'numeric\' style=\'text - align: right; \'>' +
                                    ' </div>';
                                return first + '<div class=" bootstrap-select show-tick form-control"><select class=\'form-control snow_h \' id=\'snow_h\' data-actions-box=\'true\' data-size=\'5\'>' + options + '</select></div>';
                            }
                            else return '';
                        }
                        return ' ';
                    }
                    return ' ';
                }
            },
            {
                "data": "spline_n_8", "title": "№ сваи 800 (приводка в см)", render: function (post) {
                    if (post != null) {
                        if (post.indexOf("№") >= 0) {
                            return '<div class=""> ' + post + '</div>';
                        }
                        else {
                            var splines = JSON.parse(getSplines(post));
                            var options = '<option value=\'\'>Нет данных</option>';
                            splines.forEach(function (one_spline) {
                                options = options + '<option value=\'' + one_spline[1] + '\' > ' + one_spline[0] + ' ( ' + one_spline[1] + ')' + '</option>';
                            });

                            return '<div class=" bootstrap-select show-tick form-control"><select class=\'form-control spline_selector \' id=\'splines_8\' data-actions-box=\'true\' data-size=\'5\'>' + options + '</select></div>';
                        }
                    }
                }
            },
            { "data": "spline_measure_8", "title": "Отсчет 800" },
            {
                "data": "spline_n_20", "title": "№ сваи 2000 (приводка в см)", render: function (post) {
                    if (post != null) {
                        if (post.indexOf("№") >= 0) {
                            return '<div class=""> ' + post + '</div>';
                        }
                        else {
                            var splines = JSON.parse(getSplines(post));
                            var options = '<option value=\'\'>Нет данных</option>';
                            splines.forEach(function (one_spline) {
                                options = options + '<option value=\'' + one_spline[1] + '\' > ' + one_spline[0] + ' ( ' + one_spline[1] + ')' + '</option>';
                            });

                            return '<div class=" bootstrap-select show-tick form-control"><select class=\'form-control spline_selector \' id=\'splines_20\' data-actions-box=\'true\' data-size=\'5\'>' + options + '</select></div>';
                        }
                    }
                }
            },
            { "data": "spline_measure_20", "title": "Отсчет 2000" },
            { "data": "description", "title": "Примечание" }
        ],
        columnDefs: [
            {
                "className": "text-center",
                "targets": "_all"
            },
            { responsivePriority: 1, targets: 0 },
            { responsivePriority: 10001, targets: 4 },
            { responsivePriority: 10002, targets: 5 },
            { responsivePriority: 10002, targets: 13 },
            {
                type: 'ruDate',
                width: '15%',
                targets: 0,
                render: function (data) {
                    return moment.utc(data, 'DD.MM.YYYY').local().format('DD MMM YYYY');
                }
            },
            {
                width: '15%',
                targets: 1
            },
            {
                width: '2%',
                targets: 2
            },
            {
                width: '15%',
                targets: 3
            },
            {
                width: '5%',
                targets: 4
            },
            {
                width: '5%',
                targets: 5
            },
            {
                width: '5%',
                targets: 6
            },
            {
                width: '5%',
                targets: 7
            },
            {
                width: '5%',
                targets: 8
            },
            {
                width: '10%',
                targets: 9
            },
            {
                width: '5%',
                targets: 10
            },
            {
                width: '10%',
                targets: 11
            },
            {
                width: '5%',
                targets: 12
            },
            {
                width: '5%',
                targets: 13
            }
        ],
        "drawCallback": function (settings) {
            $('.snow_h').selectpicker('render');
            $('.spline_selector').selectpicker('render');
            $('.remove-row').on('click', function (event) {
                $('#send_table').DataTable().row($(this).closest('tr')).remove().draw();
                //swal('Удалить строку №' + index + '?');
            });
        },
    });
    jQuery.extend(jQuery.fn.dataTableExt.oSort, {
        "ruDate-desc": function (a, b) {
            var ruDatea = $.trim(a).split('.');
            var ruDateb = $.trim(b).split('.');

            if (ruDatea[2] * 1 < ruDateb[2] * 1)
                return 1;
            if (ruDatea[2] * 1 > ruDateb[2] * 1)
                return -1;
            if (ruDatea[2] * 1 == ruDateb[2] * 1) {
                if (ruDatea[1] * 1 < ruDateb[1] * 1)
                    return 1;
                if (ruDatea[1] * 1 > ruDateb[1] * 1)
                    return -1;
                if (ruDatea[1] * 1 == ruDateb[1] * 1) {
                    if (ruDatea[0] * 1 < ruDateb[0] * 1)
                        return 1;
                    if (ruDatea[0] * 1 > ruDateb[0] * 1)
                        return -1;
                }
                else
                    return 0;
            }
        },
        "ruDate-asc": function (a, b) {
            var ruDatea = $.trim(a).split('.');
            var ruDateb = $.trim(b).split('.');

            if (ruDatea[2] * 1 < ruDateb[2] * 1)
                return -1;
            if (ruDatea[2] * 1 > ruDateb[2] * 1)
                return 1;
            if (ruDatea[2] * 1 == ruDateb[2] * 1) {
                if (ruDatea[1] * 1 < ruDateb[1] * 1)
                    return -1;
                if (ruDatea[1] * 1 > ruDateb[1] * 1)
                    return 1;
                if (ruDatea[1] * 1 == ruDateb[1] * 1) {
                    if (ruDatea[0] * 1 < ruDateb[0] * 1)
                        return -1;
                    if (ruDatea[0] * 1 > ruDateb[0] * 1)
                        return 1;
                }
                else
                    return 0;
            }
        }
    });

}
function createTelegramTest() {
    $('#telegram_send').val("");
    var text = $('#post_selecter_send option:selected').val();
    var table = $('#send_table').DataTable();
    var row_index = table.row($('#w_l_8_send').closest('tr')).index();
    var period = $('#tel_period_send option:selected').val();
    var text = text + '\n' + moment.utc().utcOffset(600).format('DD') + period + '1';
    text = text + getGroupInfo(row_index);

    var send_ext = $('.922-send');
    if (send_ext.length != 0) {
        for (var i = send_ext.length - 1; i >= 0; i--) {
            var ddate = $(send_ext[i]).find('.date_tel');
            text = text + "\n922" + moment(ddate[0].innerText, 'DD.MM.YYYY').format('DD') + getGroupInfo(table.row($(send_ext[i]).closest('tr')).index());
        }
        $('#telegram_send').attr('rows', 3 + send_ext.length);
    }

    $('#telegram_send').val(text + '=');
}
function getGroupInfo(row_index, type) {
    var table = $('#send_table').DataTable();
    var text = "";
    var wt_level = table.cell(row_index, 1).nodes().to$().find('input').val();
    var w_change = table.cell(row_index, 2).nodes().to$().find('input').val();
    var w_20 = table.cell(row_index, 3).nodes().to$().find('input').val();
    var w_t = table.cell(row_index, 4).nodes().to$().find('input').val();
    var a_t = table.cell(row_index, 5).nodes().to$().find('input').val();
    var w_fall = table.cell(row_index, 7).nodes().to$().find('input').val();
    var ice = table.cell(row_index, 6).nodes().to$().find('input');
    var ice_h = table.cell(row_index, 8).nodes().to$().find('input').val();
    var snow_h = table.cell(row_index, 8).nodes().to$().find('#snow_h option:selected').val();
    if (wt_level != '') {
        if (wt_level < 0) {
            wt_level = 5000 + Math.abs(wt_level);
        }
        text = text + ' ' + '1' + checkDigits(wt_level, 4);
    }
    if (w_change != '') {
        var change = parseInt(w_change);
        if (change > 0) {
            text = text + ' ' + '2' + checkDigits(change.toString(), 3) + '1';
        }
        else if (change < 0) {
            text = text + ' ' + '2' + checkDigits(Math.abs(change).toString(), 3) + '2';
        }
        else if (change == 0) {
            text = text + ' ' + '20000';
        }
    }
    if (w_20 != '') {
        var two_lev = w_20;
        if (two_lev < 0) {
            two_lev = 5000 + Math.abs(two_lev);
        }
        text = text + ' ' + '3' + checkDigits(two_lev, 4);
    }
    if (w_t != '') {
        var water_t = w_t.replace(',', '.');
        text = text + ' ' + '4' + checkTemp(water_t, 1);
        if (a_t != '') {
            var air_t = a_t.replace(',', '.');
            text = text + checkTemp(air_t, 2);
        }
        else { text = text + '//'; }
    }
    var ice_temp = [];
    for (var j = 0; j < ice.length; j++) {
        if (ice[j].value.length == 2) {
            ice_temp.push(ice[j].value);
        }
        else if (ice[j].value.length == 4) {
            if (ice[j].value == '0000') {
                text = text + ' ' + '6' + ice[j].value;
            }
            else {
                text = text + ' ' + '5' + ice[j].value;
            }
        }
    }
    for (var t = 0; t < ice_temp.length;) {
        if (t != ice_temp.length - 1) {
            text = text + ' ' + '5' + ice_temp[t] + ice_temp[t + 1];
            t = t + 2;
        }
        else {
            text = text + ' ' + '5' + ice_temp[t] + ice_temp[t];
            t = t + 1;
        }
    }
    if (ice_h != null) {
        if (ice_h.length > 0) {
            text = text + ' ' + '7' + checkDigits(ice_h, 3) + snow_h;
        }

    }
    if (w_fall != '') {
        var fall = w_fall.replace(',', '.');
        if (fall < 1 && fall > 0.01 || fall == 0.0) {
            fall = 990 + fall * 10;
        }
        text = text + ' ' + '0' + checkDigits(Math.round(fall).toString(), 3) + '4';
    }
    return text;
}
function sendTelegramTest() {
    var textarea = document.createElement('p');

    textarea.rows = 6;
    textarea.innerText = $('#telegram_send').val();
    textarea.setAttribute("style", "white-space: pre-line; text-align: left;");
    textarea.onkeyup = function () {
        swal.setActionValue({
            confirm: this.value
        });
    };

    swal({
        title: "Телеграмма КН-15",
        content: textarea,
        buttons: ["Отмена", "Отправить"],
    }).then(function (value) {
        if (value && value !== true && value !== '') {

        }

        if (value === true || value === '') {
            var period = $('#tel_period_send option:selected').val();
            var splines = [];
            var all_rows = $('.editable');
            all_rows.each(function () {
                var table = $('#send_table').DataTable();
                var inter = table.row($(this).closest('tr')).index();
                var spline_period = moment(table.cell(inter, 0).nodes().to$().find('.date_tel').text(), "DD.MM.YYYY").format('YYYY-MM-DD 08:00');
                var spl_8 = table.cell(inter, 9).nodes().to$().find('select option:selected').text();
                var ch_8 = table.cell(inter, 10).nodes().to$().find('input').val();
                var spl_20 = table.cell(inter, 11).nodes().to$().find('select option:selected').text();
                var ch_20 = table.cell(inter, 12).nodes().to$().find('input').val();
                var description = table.cell(inter, 13).nodes().to$().find('input').val();
                splines.push({ spline_period, spl_8, ch_8, spl_20, ch_20, description });
            });
            console.log(splines);
            var data = {
                'telegram': textarea.innerText.replace('\n', ' '),
                'adress': '1',
                'date': moment.utc().utcOffset(600).format("YYYY-MM-DD ") + period + ":00",
                'splines': JSON.stringify(splines),
                'post': $('#post_selecter_send option:selected').val()
            };
            $.ajax({
                url: '/hydro/sendkh15',
                method: 'GET',
                data: data,
                success: function (res) {
                    $('#telegram_send').val('');
                    $('.spinner-main').hide();
                    swal('Отправлено', 'Телеграмма отправлена в АСПД.', 'success');
                    $('.sended_check').text('Отправлено');
                },
                error: function (err) {
                    $('.spinner-main').hide();
                    console.log(err);
                    swal('Ошибка', 'Ошибка передачи, обратитесь в ОМО', 'error');
                }
            });
        }
    });
}
function addGroupSender() {
    var table = $('#send_table').DataTable();
    var temp = $('#send_table');
    var index922 = temp.find('.remove-row').length + 1;
    table.row.add({
        "period": '<div class="row 922-send editable"><span class="date_tel">' + moment().add(-index922, 'DAYS').format('DD.MM.YYYY') + '</span></div></br><a class="remove-row" href="javascript:void(0);" style="color:red; opacity:1;">Удалить группу</a>',
        "w_l_8":
            ' <div class=\'form-line\'>' +
            '     <input type=\'text\' class=\'form-control - sm w_l_send reset\' id=\'w_l_8_send\' inputmode=\'numeric\' maxlength=\'4\'>' +
            ' </div>',
        "w_l_change":
            ' <div class=\'form-line\'>' +
            '     <input type=\'text\' class=\'form-control w_l_send reset\' id=\'w_l_change\' inputmode=\'numeric\' style=\'text - align: right; \'>' +
            ' </div>',
        "w_l_20":
            ' <div class=\'form-line\'>' +
            '     <input type=\'text\' class=\'form-control w_l_send reset\' id=\'w_l_20_send\' inputmode=\'numeric\' style=\'text - align: right; \'>' +
            ' </div>',
        "w_t":
            ' <div class=\'form-line\'>' +
            '     <input type=\'text\' class=\'form-control w_t_send reset\' id=\'w_t_send\' inputmode=\'numeric\' style=\'text - align: right; \'>' +
            ' </div>',
        "a_t":
            ' <div class=\'form-line\'>' +
            '     <input type=\'text\' class=\'form-control a_t_send reset\' id=\'a_t_send\' inputmode=\'numeric\' style=\'text - align: right; \'>' +
            ' </div>',
        "ice":
            ' <div class=\'form-line\' id=\'ice_cube_send\'>' +
            '     <input type=\'text\' class=\'form-control ice_send reset\' id=\'ice_send\' inputmode=\'numeric\' style=\'text - align: right; \'>' +
            ' </div>' +
            '<button type=\'button\' class=\'btn btn-success waves-effect add_ice\' onclick=\'add_toIceCube(this);\'>+</button>' +
            '<button type=\'button\' class=\'btn btn-warning waves-effect del_ice\' onclick=\'del_fromIceCube(this);\'>-</button>',
        "ice_h": moment().add(-index922, 'DAYS').format('DD'),
        "fall":
            ' <div class=\'form-line\'>' +
            '     <input type=\'text\' class=\'form-control fall_send reset\' id=\'fall_send\' inputmode=\'numeric\' style=\'text - align: right; \'>' +
            ' </div>',
        "spline_n_8": $('#post_selecter_send').val(),
        "spline_measure_8":
            ' <div class=\'form-line\'>' +
            '     <input type=\'text\' class=\'form-control w_l_send reset spline_8\' id=\'spline_8\' inputmode=\'numeric\' style=\'text - align: right; \' onchange=\'calculateLev(this);\'>' +
            ' </div>',
        "spline_n_20": $('#post_selecter_send').val(),
        "spline_measure_20":
            ' <div class=\'form-line\'>' +
            '     <input type=\'text\' class=\'form-control w_l_send reset spline_20\' id=\'spline_20\' inputmode=\'numeric\' style=\'text - align: right; \' onchange=\'calculateLev(this);\'>' +
            ' </div>',
        "description":
            ' <div class=\'form-line\'>' +
            '     <textarea type=\'text\' class=\'form-control description\' id=\'description\' ></textarea>' +
            ' </div>'
    }).draw();
}
function addSpline() {
    var clone = $('.spline_info.original').clone(true).removeClass('original').addClass('clone');
    clone.find('input').val('').blur();
    clone.find('.spline-add').remove();
    clone.append('<button type="button" class="btn btn-warning spline-delete">Удалить</button>');
    clone.appendTo('.spline-group');
    $('.spline-delete').on('click', function () {
        $(this).closest('.spline_info.clone').remove();
    });
}
function removeSplines() {
    var splines = $('.spline-group');
    splines.find('.spline_info.clone').remove();
}
function calculateLev(element) {
    var id = $(element).attr("id");
    var row = $(element).closest('tr');
    if (id == 'spline_8') {
        var table = $('#send_table').DataTable();
        var temp = row.find('#w_l_8_send');
        var spl = $(element).val();
        var selector = row.find('#splines_8 option:selected').val();
        var w_l_8 = parseInt(selector) + parseInt(spl);
        temp.val(w_l_8);
        var post = $('#post_selecter_send option:selected').val();

        var rows_indexes = [];
        var send_ext = $('.922-send');
        if (send_ext.length != 0) {
            for (var i = 0; i < send_ext.length - 1; i++) {
                rows_indexes.push(table.row($(send_ext[i]).closest('tr')).index());
            }
        }
        var inter = table.row(row).index();
        var last_row = table.row(':last').index();
        if (rows_indexes != null && inter != last_row) {
            var w_l_prev = parseInt(table.cell(inter + 1, 1).nodes().to$().find('input').val());
            var w_ch = Math.abs(w_l_prev - w_l_8);
            if (w_l_8 < w_l_prev) {
                w_ch = -w_ch;
            }
            row.find('#w_l_change').val(w_ch);
        }
        else {
            row.find('#w_l_change').val(getLevelPrev(moment.utc(row.find('.date_tel').text(), 'DD.MM.YYYY').utcOffset(600).format('YYYY-MM-DD 08:00'), temp.val(), 'wl_change', post));
        }


    }
    else {
        temp = row.find('#w_l_20_send');
        spl = $(element).val();
        selector = row.find('#splines_20 option:selected').val();
        temp.val(parseInt(selector) + parseInt(spl));
    }
}
function add_toIceCube(element) {
    var row = $(element).closest('tr');
    var iceice = row.find('.ice_send');
    if (iceice.length < 5) {
        row.find('#ice_cube_send').append('<input type=\'text\' class=\'form-control ice_send reset\' id=\'ice_send\' inputmode=\'numeric\' style=\'text - align: right; \'>');
    }

}
function del_fromIceCube(element) {
    var row = $(element).closest('tr');
    var iceice = row.find('.ice_send');
    if (iceice.length > 1) {
        iceice.last().remove();
    }

}