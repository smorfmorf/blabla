function getConfig() {
    return $.getJSON('/config.json');
}


$(document).ready(function (){
    $(".setting-tab").on('click',function (){

        $.when((getConfig()).done(function (data) {
            $('.settings-body').html(`
                    <div class="settings-config">
                        <div class="settings-config__item">
                            <span>webserver_port: </span> 
                            <input disabled id="webserver_port" value="${data.webserver_port}">
                            <div title="изменить" class="edit_config">&#9998;</div>
                            <div title="сохранить" class="save_config">&#128427;</div>
                        </div>
                        <div class="settings-config__item">
                            <span>mail_host: </span> 
                            <input disabled id="mail_host" value="${data.mail_host}">
                            <div title="изменить" class="edit_config">&#9998;</div>
                            <div title="сохранить" class="save_config">&#128427;</div>
                        </div>
                        <div class="settings-config__item">
                            <span>sender_mail: </span> 
                            <input disabled id="sender_mail" value="${data.sender_mail}">
                            <div title="изменить" class="edit_config">&#9998;</div>
                            <div title="сохранить" class="save_config">&#128427;</div>
                        </div>
                        <div class="settings-config__item">
                            <span>smtpServerPort: </span> 
                            <input disabled id="smtpServerPort" value="${data.smtpServerPort}">
                            <div title="изменить" class="edit_config">&#9998;</div>
                            <div title="сохранить" class="save_config">&#128427;</div>
                        </div>
                        <div class="settings-config__item">
                            <span>mail_login: </span> 
                            <input disabled id="mail_login" value="${data.mail_login}">
                            <div title="изменить" class="edit_config">&#9998;</div>
                            <div title="сохранить" class="save_config">&#128427;</div>
                        </div>
                        <div class="settings-config__item">
                            <span>mail_pass: </span> 
                            <input disabled id="mail_pass" value="${data.mail_pass}">
                            <div title="изменить"  class="edit_config">&#9998;</div>
                            <div title="сохранить" class="save_config">&#128427;</div>
                        </div>
                        <div class="settings-config__item">
                            <span>vk_login: </span>
                            <input disabled id="vk_login" value="${data.vk_login}">
                             <div  title="изменить" class="edit_config">&#9998;</div>
                             <div title="сохранить" class="save_config">&#128427;</div>
                        </div>
                        <div class="settings-config__item">
                            <span>vk_pass: </span> 
                            <input disabled id="vk_pass" value="${data.vk_pass}">
                             <div title="изменить"  class="edit_config">&#9998;</div>
                             <div title="сохранить" class="save_config">&#128427;</div>
                        </div>
                        <div class="settings-config__item">
                            <span>header_hydro: </span> 
                            <input disabled id="header_hydro" value="${data.header_hydro}">
                             <div title="изменить"  class="edit_config">&#9998;</div>
                             <div title="сохранить" class="save_config">&#128427;</div>
                        </div>
                        <div class="settings-config__item">
                            <span>header_meteo: </span> 
                            <input disabled id="header_meteo" value="${data.header_meteo}">
                             <div title="изменить"  class="edit_config">&#9998;</div>
                             <div title="сохранить" class="save_config">&#128427;</div>
                        </div> 
                        <div class="settings-config__item">
                            <span>header_alarm: </span> 
                            <input disabled id="header_alarm" value="${data.header_alarm}">
                             <div title="изменить"  class="edit_config">&#9998;</div>
                             <div title="сохранить" class="save_config">&#128427;</div>
                        </div> 
                        <div class="settings-config__item">
                            <span>header_internal: </span> 
                            <input disabled id="header_internal" value="${data.header_internal}">
                             <div title="изменить"  class="edit_config">&#9998;</div>
                             <div title="сохранить" class="save_config">&#128427;</div>
                        </div>
                        <div class="settings-config__item">
                            <span>mail_unimas: </span> 
                            <input disabled id="mail_unimas" value="${data.mail_unimas}">
                             <div title="изменить"  class="edit_config">&#9998;</div>
                             <div title="сохранить" class="save_config">&#128427;</div>
                        </div>
                        <div class="settings-config__item">
                            <span>bulletin_api_key: </span> 
                            <input disabled id="bulletin_api_key" value="${data.bulletin_api_key}">
                             <div title="изменить"  class="edit_config">&#9998;</div>
                             <div title="сохранить" class="save_config">&#128427;</div>
                        </div>
                     </div>`
            );

            $(document).on("click",".edit_config",function (){
                let input = $(this).parent().find('input');
                let save = $(this).parent().find('.save_config');
                $(input).addClass("active");
                $(save).addClass("active");
                $(input).removeAttr("disabled");
                $(this).addClass("disabled");
            })

            $(document).on("click",".save_config",function (){
                let name = $(this).parent().find('span').text();
                let input = $(this).parent().find('input');
                let edit = $(this).parent().find('.edit_config');
                $(input).removeClass("active");
                $(edit).removeClass("disabled");
                $(input).prop("disabled",true);
                $(this).removeClass("active");

                $.each(data, function(key,value) {
                    if(name.includes(key)){
                        data[key] = input.val()
                    } else {
                        data[key] = value
                    }
                });

                $.ajax({
                    url: '/config.json',
                    method: 'PUT',
                    data: JSON.stringify(data),
                    contentType: 'application/json; charset=UTF-8',
                    processData: false
                })
                    .done(resp => {
                    })
                    .fail((jq, status, err) => {
                        console.error('update error:', status, err, jq.responseText);
                        alert('Не удалось сохранить конфиг');
                    });
            })

        }))

    })

})