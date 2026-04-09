function startBinding(show, hide) {
    hideSection(hide);
    showSection(show);

}

function showSection(show,mode) {
    if (mode == 1) {
        $(show).find(".QuestionSectionVisibility").attr("value","visible");
        $(show).find('.text-slider-question .hidden').find('input[type=radio]').prop('checked', true);
        $(show).show();
        handleSeperator(show,"show");
    } else {
        for( var index in show){

            $(show[index]).show();
            handleSeperator(show[index],"show");
        }
    }
}

function resetNumericSliderValues(hide) {
    $(hide).find('.numeric-slider-question').find(".ui-slider").slider('option', 'value', 0);
    $(hide).find('.numeric-slider-question').find('.text-slide-value').html("");
    $(hide).find('.numeric-slider-question').find('.newSliderScaleValueBox').html("-");
    $(hide).find('.budget-scale-question').find(".ui-slider").slider('option', 'value', 0);
    $(hide).find('.BudgetCss').find(".ui-slider").slider('option', 'value', 0);
    $(hide).find('.budget-scale-question').find('.text-slide-value').html("");
    $(hide).find('.BudgetCss').find('.newSliderScaleValueBox').html("-");
}

function triggerOnChangeForRadioAndCheckboxInputIfChecked(hide) {
    var elements = $(hide).find('input[type=radio], input[type=checkbox]');
    for (var index = 0; index < elements.length; index++) {
        if ($(elements[index]).prop('checked')) {
            $(elements[index]).prop('checked', false).trigger('change');
        }
    }
}

function hideSection(hide, mode) {
    function resetDropdownValuesOnHide() {
        $(hide).find('select').not('.RankOrderTable select').each(function () {
            var dropdown = $(this);
            if (!dropdown.is(':visible')) {
                return;
            }
            if (dropdown.find('option[value="-1"]').length > 0) {
                dropdown.val('-1');
            } else {
                dropdown.val('');
            }
            //this check is to support old takesurvey where selectpicker is not used for dropdowns
            if (typeof dropdown.selectpicker === 'function') {
                dropdown.trigger('change').selectpicker('refresh');
            }
        });
    }

    if (mode == 1) {
        $(hide).find(".QuestionSectionVisibility").attr("value","hidden");
        resetDropdownValuesOnHide();
        $(hide).find('.RankOrderTable select').val('').trigger('change');
        triggerOnChangeForRadioAndCheckboxInputIfChecked(hide);
        $(hide).find('input[type=text]').val('').trigger('propertychange');
        $(hide).find('textarea').val('').trigger('propertychange');
        $(hide).find('input:hidden[name^=r_]').val('').trigger('change');
        $(hide).find('.gallery').append($('.rankbox .ui-state-default'));
        $(hide).find('.ui-sortable.first-child').append($('.ui-sortable.second-child .ui-sortable-handle'));
        resetNumericSliderValues(hide);
        $(hide).find('input[type=hidden].hidden-input-value').val('').trigger('change');
        $(hide).find('div[id^=smoothed] .clearButton a').trigger('click');
        $(hide).hide();
        handleSeperator(hide,"hide");
        hideSubmitWrapper();
    } else {
        for( var index in hide){
            /*if(checkDiv(hide[index])){
                continue;
            }*/
            $(hide[index]).find(".QuestionSectionVisibility").attr("value","hidden");
            resetDropdownValuesOnHide();
            $(hide[index]).hide();
            handleSeperator(hide[index],"hide");
        }
    }
}

function hideSubmitWrapper() {
    var lastVisibleSection = $('.survey-inside-wrapper .survey-question-wrapper:visible').last();
    if ($('.survey-body-wrapper').hasClass('ts-sqpp-main') && lastVisibleSection.find('.ok-btn').is(':visible')) {
        $('.survey-submit-wrapper').hide();
    }
}

function checkDiv(div){
    if($(div).find(".QuestionError").html()){
        return $(div).find(".QuestionError").html();
    }else {
        var sectionChild;
        var result = false;
        if ($(div).find("input").not("input[type='hidden']").size() !=0) {
            sectionChild = $(div).find("input").not("input[type='hidden']");
            for (var count in sectionChild) {
                if (sectionChild[count].type == "text") {
                    if($(sectionChild[count]).val() != "")
                        result = true;
                }
                if(sectionChild[count].checked)
                    result = true;
            }
        }else if($(div).find("select").size() != 0){
            sectionChild = $(div).find("select");
            for(var count in sectionChild)
                if($(sectionChild).val() != -1)
                    result = true;
        }
        return result;
    }
}

function handleSeperator(div, mode){
    var seperatorclass = ".seperator_"+div.id.substring(16);
    if($(seperatorclass)){
        if(mode == "hide") {
            $(seperatorclass).hide()
        }
        else{
            $(seperatorclass).show()
        }
    }

}