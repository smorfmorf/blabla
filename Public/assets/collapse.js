$(function () {

    function syncTriggers($target, expanded) {
        var tid = '#' + ($target.attr('id') || '');
        if (!tid || tid === '#') return;

        $('[data-toggle="collapse"]').filter('[href="' + tid + '"], [data-target="' + tid + '"]')
            .attr('aria-expanded', expanded ? 'true' : 'false')
            .toggleClass('collapsed', !expanded);
    }

    function collapseDown($target) {
        $target.stop(true, true).slideDown(200, function () {
            $target.addClass('in')
                .attr('aria-expanded', 'true')
                .css('height', 'auto');
            syncTriggers($target, true);
        });
    }

    function collapseUp($target) {
        $target.stop(true, true).slideUp(200, function () {
            $target.removeClass('in')
                .attr('aria-expanded', 'false')
                .css('height', '');
            syncTriggers($target, false);
        });
    }

    function setState($target, expanded) {
        if (expanded) {
            $target.addClass('in').attr('aria-expanded', 'true').show();
        } else {
            $target.removeClass('in').attr('aria-expanded', 'false').hide();
        }
        syncTriggers($target, expanded);
    }

    // Инициализация: приводим состояние к классу "in"
    $('[data-toggle="collapse"]').each(function () {
        var $trigger = $(this);
        var sel = $trigger.attr('data-target') || $trigger.attr('href');
        if (!sel) return;
        var $target = $(sel);
        if (!$target.length) return;
        var expanded = $target.hasClass('in');
        setState($target, expanded);
    });

    // Клик по триггеру
    $(document).on('click', '[data-toggle="collapse"]', function (e) {
        e.preventDefault();

        var $trigger = $(this);
        var sel = $trigger.attr('data-target') || $trigger.attr('href');
        if (!sel || sel.charAt(0) !== '#') return;

        var $target = $(sel);
        if (!$target.length) return;

        var isOpen = $target.hasClass('in') && $target.is(':visible');

        // Если указан data-parent — закрываем остальные внутри него
        var parentSel = $trigger.attr('data-parent');
        if (parentSel) {
            var $parent = $(parentSel);
            $parent.find('.panel-collapse.in').not($target).each(function () {
                collapseUp($(this));
            });
        }

        // Переключаем текущий
        if (isOpen) {
            collapseUp($target);
        } else {
            collapseDown($target);
        }
    });

    // Необязательно: крестик в заголовке сворачивает панель
    $(document).on('click', '.panel-heading .close', function (e) {
        e.preventDefault();
        var $panel = $(this).closest('.panel');
        var $target = $panel.find('.panel-collapse').first();
        if ($target.length) collapseUp($target);
    });

});