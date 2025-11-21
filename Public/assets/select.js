
    (function ($) {
    $.fn.multiselect = function (opts) {
        var defaults = {
            placeholder: 'Выберите...',
            searchPlaceholder: 'Поиск...',
            selectAllText: 'Выбрать все',
            clearAllText: 'Снять все',
            selectedText: 'Выбрано: {n}',
            emptyText: 'Ничего не найдено',
            maxLabelItems: 3
        };
        var settings = $.extend({}, defaults, opts);

        return this.each(function () {
            var $select = $(this);
            $select.addClass('jqms-hidden');

            var name = ($select.attr('name') || 'ms');
            var $wrap = $('<div class="jqms"></div>');
            var $btn = $('<button type="button" class="jqms-btn"></button>');
            var $menu = $('<div class="jqms-menu"></div>');
            var $search = $('<input type="text" class="jqms-search" placeholder="' + settings.searchPlaceholder + '">');
            var $actions = $('<div class="jqms-actions"></div>');
            var $btnAll = $('<button type="button" class="jqms-select-all">' + settings.selectAllText + '</button>');
            var $btnClear = $('<button type="button" class="jqms-clear">' + settings.clearAllText + '</button>');
            var $list = $('<ul class="jqms-list"></ul>');
            var $empty = $('<div class="jqms-empty">' + settings.emptyText + '</div>');

            $actions.append($btnAll, $btnClear);
            $menu.append($search, $actions, $list, $empty);
            $wrap.append($btn, $menu);
            $select.after($wrap);

            var valueToCheckbox = Object.create(null);

            function safeIdPart(s) { return String(s || '').replace(/\W+/g, '-'); }

            function addItem($container, opt) {
                var $opt = $(opt);
                var text = $opt.text();
                var value = opt.value;
                var selected = opt.selected;
                var disabled = opt.disabled;

                var $li = $('<li class="jqms-item"></li>')
                    .data('text', String(text).toLowerCase())
                    .data('value', String(value || '').toLowerCase());

                var id = 'jqms-' + safeIdPart(name) + '-' + safeIdPart(value);
                var $label = $('<label/>').attr('for', id);
                var $cb = $('<input type="checkbox" class="jqms-cb">')
                    .attr('id', id)
                    .val(value)
                    .prop('checked', selected)
                    .prop('disabled', disabled);

                valueToCheckbox[value] = $cb;
                $label.append($cb).append(document.createTextNode(' ' + text));
                $li.append($label);
                $container.append($li);
            }

            // Построение списка по optgroup/option
            $select.children().each(function () {
                var tag = this.tagName.toLowerCase();
                if (tag === 'optgroup') {
                    var $og = $(this);
                    var label = $og.attr('label') || '';
                    var $group = $('<li class="jqms-group"></li>');
                    var $gLabel = $('<div class="jqms-group-label"></div>').text(label);
                    var $gList = $('<ul class="jqms-options"></ul>');
                    $og.children('option').each(function () { addItem($gList, this); });
                    $group.append($gLabel, $gList);
                    $list.append($group);
                } else if (tag === 'option') {
                    addItem($list, this);
                }
            });

            function updateCaption() {
                var sel = $select.find('option:selected');
                var count = sel.length;
                if (count === 0) {
                    $btn.text(settings.placeholder);
                } else if (count <= settings.maxLabelItems) {
                    var labels = sel.map(function () { return $(this).text(); }).get().join(', ');
                    $btn.text(labels);
                } else {
                    $btn.text(settings.selectedText.replace('{n}', count));
                }
            }

            function refreshFromSelect() {
                $select.find('option').each(function () {
                    var v = this.value;
                    var $cb = valueToCheckbox[v];
                    if ($cb) $cb.prop('checked', this.selected);
                });
                updateCaption();
            }

            function applyToSelect(values, checked) {
                var changed = false;
                $select.find('option').each(function () {
                    if (values.indexOf(this.value) !== -1 && !this.disabled) {
                        if (this.selected !== checked) {
                            this.selected = checked;
                            changed = true;
                        }
                    }
                });
                if (changed) $select.trigger('change');
                updateCaption();
            }

            $wrap.on('change', 'input.jqms-cb', function () {
                var v = this.value;
                var checked = this.checked;
                var opt = $select.find('option').filter(function () { return this.value === v; })[0];
                if (opt && !opt.disabled) {
                    opt.selected = checked;
                    $select.trigger('change');
                    updateCaption();
                }

                if(checked==true){
                    $(this).parent().parent().addClass('checked-station')
                } else{
                    $(this).parent().parent().removeClass('checked-station')
                }
            });

            $btnAll.on('click', function () {
                var values = $list.find('input.jqms-cb:visible:not(:disabled)').map(function () { return this.value; }).get();
                values.forEach(function (v) { var $cb = valueToCheckbox[v]; if ($cb) $cb.prop('checked', true); });
                applyToSelect(values, true);
                $(".jqms-item").each(function (){
                    $(this).addClass('checked-station')
                })


            });
            $btnClear.on('click', function () {
                var values = $list.find('input.jqms-cb:visible:not(:disabled)').map(function () { return this.value; }).get();
                values.forEach(function (v) { var $cb = valueToCheckbox[v]; if ($cb) $cb.prop('checked', false); });
                applyToSelect(values, false);
                $(".jqms-item").each(function (){
                    $(this).removeClass('checked-station')
                })
            });

            function runSearch() {
                var q = $search.val().trim().toLowerCase();
                var anyVisible = false;

                $list.find('.jqms-group').each(function () {
                    var groupVisible = false;
                    $(this).find('.jqms-item').each(function () {
                        var match = !q || (($(this).data('text') || '').indexOf(q) !== -1) || (($(this).data('value') || '').indexOf(q) !== -1);
                        $(this).toggle(match);
                        if (match) groupVisible = true, anyVisible = true;
                    });
                    $(this).toggle(groupVisible);
                });

                $list.children('.jqms-item').each(function () {
                    var match = !q || (($(this).data('text') || '').indexOf(q) !== -1) || (($(this).data('value') || '').indexOf(q) !== -1);
                    $(this).toggle(match);
                    if (match) anyVisible = true;
                });

                $empty.toggle(!anyVisible);
            }
            $search.on('input', runSearch);


            $btn.on('click', function (e) {
                e.stopPropagation();
                $('.jqms-menu').not($menu).hide();
                $('.jqms').not($wrap).removeClass('open');

                $menu.toggle();
                $wrap.toggleClass('open');
                if ($menu.is(':visible')) $search.trigger('focus');
            });
            $(document).on('mousedown.jqms', function (e) {
                if (!$wrap.is(e.target) && $wrap.has(e.target).length === 0) {
                    $menu.hide();
                    $wrap.removeClass('open');
                }
            });

            $select.on('change.jqms', refreshFromSelect);

            // Инициализация
            updateCaption();
            runSearch();
        });
    };
})(jQuery);

    $(function () {
        $('#postsgroup').multiselect({
            placeholder: 'Выберите посты',
            searchPlaceholder: 'Поиск по коду/названию...',
            selectAllText: 'Выбрать все (видимые)',
            clearAllText: 'Снять все (видимые)',
            selectedText: 'Выбрано: {n}',
            emptyText: 'Ничего не найдено',
            maxLabelItems: 3
        });
    });

    const POSTS_COOKIE = 'postsgroup_preset';

    // Утилиты для cookie
    function setCookie(name, value, days = 365) {
        var maxAge = days * 24 * 60 * 60;
        document.cookie = name + '=' + encodeURIComponent(value)
            + '; path=/; max-age=' + maxAge + '; samesite=lax';
    }
    function getCookie(name) {
        var parts = document.cookie ? document.cookie.split('; ') : [];
        for (var i = 0; i < parts.length; i++) {
            var pair = parts[i].split('=');
            var key = pair.shift();
            var val = pair.join('=');
            if (key === name) return decodeURIComponent(val);
        }
        return null;
    }
    function deleteCookie(name) {
        document.cookie = name + '=; Max-Age=0; path=/; samesite=lax';
    }

    // Сохранение набора
    function savePresetBull() {
        var $sel = $('#postsgroup');
        var values = $sel.val() || [];

        // Fallback: если по какой-то причине нет значений в <select>,
        // попробуем считать из кнопки .jqms-btn (если используете кастомный jqms).
        if (!values.length) {
            // Ищем кнопку рядом с селектом (если он обёрнут jqms)
            var $btn = $sel.next('.jqms').find('.jqms-btn');
            if (!$btn.length) $btn = $('.jqms-btn').first();
            if ($btn.length) {
                var text = $btn.text();
                // Вытянем пятизначные коды (05001 и т.п.) из текста
                var codes = text.match(/\b\d{5}\b/g) || [];
                values = codes;
            }
        }

        // Сохраняем как JSON-массив (надёжнее, чем строка с запятыми)
        setCookie(POSTS_COOKIE, JSON.stringify(values));

        // Для наглядности можно сохранить подпись (не обязательно)
        var caption = (values || []).map(function (v) {
            return $sel.find('option[value="' + v + '"]').text() || v;
        }).join(', ');
        setCookie(POSTS_COOKIE + '_caption', caption);

    }

    function restorePresetBull() {
        var dayinfo = getCookie('dayinfo');
        var dayinfo_array = "";
        if(dayinfo){
            dayinfo_array = dayinfo.split(',');
        }
        console.log("dayinfo_array ",dayinfo_array)
        if (!dayinfo_array) return;
        var select = $('#postsgroup');
        select.val(dayinfo_array);

        $('.jqms-group').each(function (){
            let index = $(this).find('.jqms-cb').val();
            dayinfo_array.map((item)=>{
                if(index == item){
                    $(this).find('.jqms-item').addClass('checked-station')
                }
            })
        })

        select.trigger('change');

    }

    $(function () {
        // Восстановим набор из cookie при загрузке
        restorePresetBull();

        // Пример: получение данных по клику (опционально)
        $('#get_bull_t').on('click', function () {
            var selected = $('#postsgroup').val() || [];
        });
    });


    $(function (){
        $('.bull-day').on('click', function () {
            var raw = getCookie('dayinfo');

            if(stations!=''){
                raw = stations;
            }
            $('.jqms-btn').html(raw)
        });
    })