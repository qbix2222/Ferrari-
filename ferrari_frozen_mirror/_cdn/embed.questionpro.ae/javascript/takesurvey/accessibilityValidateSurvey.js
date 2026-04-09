const matrixRowValidation = 0;
const matrixColumnValidation = 1;
const matrixRowAndColumnValidation = 2;
const EMPTY_SELECT_SPAN_VALUE = "-1";
const EMPTY_SELECT_SPAN = '';
const RADIO_INPUT_NOT_CHECKED = 0;

function handleFocusOnTargetElement(questionSections) {
    var questionWrapper = getQuestionWrapper();
    var extractedID = getExtractedID(questionWrapper);
    var {
        matchedType,
        matchedSubtype,
        matrixValidationType,
        sectionRows,
        fields
    } = findMatchingTypeAndSubtype(extractedID, questionSections);
    var focusElement = getFocusElement(questionWrapper, matchedType, matchedSubtype, matrixValidationType, sectionRows, fields);
    if (focusElement) {
        addFocusToElement(focusElement);
    }
}

function addFocusToElement(element) {
    addFocusVisibleClass(element[0]);
    element[0].focus();
}

function addFocusVisibleClass(el) {
    if (el.classList.contains('focus-visible')) {
        return;
    }
    el.parentElement.classList.add('focus-visible');
    el.parentElement.setAttribute('data-focus-visible-added', '');
    el.classList.add('focus-visible');
    el.setAttribute('data-focus-visible-added', '');
}

function getQuestionWrapper() {
    return $($('[id^=errorSpan].error:not(.hidden,.vhidden)')[0]).parents('.survey-question-wrapper');
}

function getExtractedID(questionWrapper) {
    return questionWrapper[0].id.replace('QuestionSection_', '');
}

function findMatchingTypeAndSubtype(extractedID, questionSections) {
    var matchedType, matchedSubtype, matrixValidationType, sectionRows, fields;
    for (let i = 0; i < questionSections.length; i++) {
        const section = questionSections[i];
        if (section.firstQuestionID == extractedID) {
            matchedType = section.type;
            matchedSubtype = section.subType;
            matrixValidationType = section.matrixValidationType;
            sectionRows = section.rows;
            fields = section.fields;
            break;
        }
    }
    return {matchedType, matchedSubtype, matrixValidationType, sectionRows, fields};
}

function getErrorSpanIDs(sectionRows) {
    return sectionRows.map(row => `errorSpan_${row.ID}`);
}

function getQuestionID(questionWrapper) {
    return $(questionWrapper).attr('id').split('_')[1];
}

function getErrorSpans(sectionRowIds) {
    return sectionRowIds
        .map(id => document.getElementById(id))
        .filter(element => element !== null);
}

function isAnswerTypeQuestions(matchedType, matchedSubtype) {
    return (
        (question_type.isUniChoice(matchedType) && uniChoice_type.isThumbs(matchedSubtype)) ||
        (question_type.isDate(matchedType) && date_type.isCalendar(matchedSubtype)) ||
        (question_type.isNPS(matchedType) && nps_plus.isNps(matchedSubtype)) ||
        question_type.isReferenceData(matchedType) ||
        question_type.isUnichoiceLookup(matchedType) ||
        question_type.isGaborGranger(matchedType)
    );
}

function getAnswerInput(questionWrapper, inputType) {
    const answerOptions = questionWrapper.find('.answer-container').find('.answer-options');
    const inputSpans = answerOptions.find(inputType + ':visible');
    return inputSpans;
}

function getFirstTextInput(questionWrapper) {
    return questionWrapper.find('.answer-container').find('.answer-options').find('input[type="text"]:visible').first();
}

function getFirstRadioOrCheckboxInputFocusElement(questionWrapper, inputType) {
    const inputSpans = getAnswerInput(questionWrapper, inputType);
    const selectedInput = getSelectedRadioInput(inputSpans);
    if (selectedInput.length === 0) {
        return inputSpans.first();
    } else if (questionWrapper.find('.answer-container').find('.answer-options').find('input[type="text"]:visible').length > 0) {
        return getFirstTextInput(questionWrapper);
    } else if (questionWrapper.find('.answer-container').find('.answer-options').find('textarea:visible').length > 0) {
        return getFirstEmptyTextArea(questionWrapper);
    }
}

function getFirstEmptyTextArea(questionWrapper) {
    const textAreaList = questionWrapper.find('.answer-container').find('.answer-options').find('textarea:visible');
    return $(textAreaList).filter(function () {
        return $(this).val().trim() === "";
    }).first();
}

function getDropdownFocusElement(questionWrapper) {
    if (questionWrapper.find('.answer-container').find('.answer-options').find('select').val() === EMPTY_SELECT_SPAN_VALUE) {
        return questionWrapper.find('.answer-container').find('.answer-options').first().find('button:visible');
    } else if (questionWrapper.find('.answer-container').find('.answer-options').find('input[type="text"]:visible').length > 0) {
        return getFirstTextInput(questionWrapper);
    } else if (questionWrapper.find('.answer-container').find('.answer-options').find('textarea:visible').length > 0) {
        return getFirstEmptyTextArea(questionWrapper);
    }
}

function getFocusElement(questionWrapper, matchedType, matchedSubtype, matrixValidationType, sectionRows, fields) {
    if ((question_type.isUniChoice(matchedType) && uniChoice_type.isRadio(matchedSubtype)) ||
        (question_type.isUniChoice(matchedType) && uniChoice_type.isImage(matchedSubtype)) ||
        (question_type.isUniChoice(matchedType) && uniChoice_type.isSmiley(matchedSubtype))) {
        return getFirstRadioOrCheckboxInputFocusElement(questionWrapper, 'input[type="radio"]');
    } else if ((question_type.isMultiChoice(matchedType) && multiChoice_type.isCheckbox(matchedSubtype)) ||
        (question_type.isMultiChoice(matchedType) && multiChoice_type.isImage(matchedSubtype))) {
        return getFirstRadioOrCheckboxInputFocusElement(questionWrapper, 'input[type="checkbox"]');
    } else if (question_type.isUniChoice(matchedType) && uniChoice_type.isDropdown(matchedSubtype)) {
        return getDropdownFocusElement(questionWrapper);
    } else if (isAnswerTypeQuestions(matchedType, matchedSubtype)) {
        return questionWrapper.find('.answer-container').find('.answer-options').first().find('input:visible').first();
    } else if (question_type.isText(matchedType)) {
        return getTextQuestionFocusElement(matchedSubtype, sectionRows);
    } else if (question_type.isContactInfo(matchedType)) {
        return getContactInfoFocusElement(sectionRows);
    } else if (question_type.isMatrix(matchedType)) {
        return getMatrixQuestionFocusElement(matchedSubtype, questionWrapper, matrixValidationType, sectionRows);
    } else if (question_type.isCustomNumericValidator(matchedType)) {
        return getCustomNumericValidatorFocusElement(fields);
    } else if (question_type.isMultiTierLookup(matchedType)) {
        return getMultiTierLookupFocusElement(questionWrapper);
    } else if (question_type.isDate(matchedType) && date_type.isDateTime(matchedSubtype)) {
        return getSelectDropdownFocusElement(questionWrapper);
    } else if (question_type.isRankOrder(matchedType) && rank_order_type.isDropDown(matchedSubtype)) {
        return getRankOrderFocusElement(questionWrapper);
    } else if (question_type.isConstantSum(matchedType)) {
        return getConstantSumFocusElement(questionWrapper);
    } else if (question_type.isVanWestendorp(matchedType)) {
        return getVanWestendorpFocusElement(sectionRows);
    } else if (question_type.isTubePulse(matchedType)) {
        return getTubePulseFocusElement(matchedSubtype, questionWrapper);
    } else if (question_type.isConjoint(matchedType)) {
        return questionWrapper.find('.answer-container').find('tr[role="radiogroup"]').find('input:visible').first();
    } else if (question_type.isMaxDiff(matchedType)) {
        return getMaxDiffFocusElement(questionWrapper);
    } else if (question_type.isSideBySideMatrix(matchedType)) {
        return getSideBySideMatrixFocusElement(matchedSubtype, sectionRows)
    } else if (question_type.isPanelRecruitment(matchedType)) {
        return getPanelRecruitmentFocusElement(sectionRows);
    } else {
        return null;
    }
}

function getSideBySideMatrixFocusElement(matchedSubtype, sectionRows) {
    if (!sectionRows) {
        return null;
    }
    const questionRowIDs = getQuestionRowIDs(sectionRows);
    const questionRows = getQuestionRows(questionRowIDs);
    if (side_by_side_matrix_type.isRadio(matchedSubtype) || side_by_side_matrix_type.isDivideByAttribute(matchedSubtype)) {
        return getRadioOrDivideSBSFocusElement(questionRows);
    } else if (side_by_side_matrix_type.isDropDown(matchedSubtype)) {
        return getDropDownSBSFocusElement(questionRows);
    }
    return null;
}

function getDropDownSBSFocusElement(questionRows) {
    for (var i = 0; i < questionRows.length; i++) {
        if ($(questionRows[i]).find('select').val() === EMPTY_SELECT_SPAN_VALUE) {
            return $(questionRows[i]).find('button');
        }
    }
    return null;
}

function getRadioOrDivideSBSFocusElement(questionRows) {
    for (var i = 0; i < questionRows.length; i++) {
        if ($(questionRows[i]).find('td input:checked').length === RADIO_INPUT_NOT_CHECKED) {
            return $(questionRows[i]).find('td input:visible').first();
        }
    }
    return null;
}

function getQuestionRows(sectionRowIds) {
    return sectionRowIds
        .map(id => document.getElementById(id))
        .filter(element => element !== null);
}

function getQuestionRowIDs(sectionRows) {
    var allIds = sectionRows.flatMap(row => [row.ID, ...row.columns.map(column => column.ID)]);
    var uniqueIds = [...new Set(allIds)];
    var questionRowIDs = uniqueIds.map(id => `questionRow${id}`);
    return questionRowIDs;
}

function getMaxDiffFocusElement(questionWrapper) {
    const maxDiffRows = questionWrapper.find('.answer-container').find('table tbody tr');
    const maxDiffLeftRowsChecked = maxDiffRows.find('td.ctrl-left input:checked').length;
    const maxDiffRightRowsChecked = maxDiffRows.find('td.ctrl-right input:checked').length;
    if (maxDiffLeftRowsChecked === RADIO_INPUT_NOT_CHECKED) {
        return maxDiffRows.find('td.ctrl-left').first().find('input:visible');
    } else if (maxDiffLeftRowsChecked > RADIO_INPUT_NOT_CHECKED && maxDiffRightRowsChecked === RADIO_INPUT_NOT_CHECKED) {
        return maxDiffRows.find('td.ctrl-right').first().find('input:visible');
    }
    return null;
}

function getPanelRecruitmentFocusElement(sectionRows) {
    if (sectionRows) {
        const sectionRowIds = getErrorSpanIDs(sectionRows);
        const errorSpans = getErrorSpans(sectionRowIds);
        return $(errorSpans).filter(function () {
            return $(this).text().trim() !== "";
        }).first()
            .siblings('.input-wrapper')
            .find('input:visible');
    }
    return null;
}

function getTubePulseFocusElement(matchedSubtype, questionWrapper) {
    if (tubepulse_type.isSlider(matchedSubtype)) {
        return getTubePulseSliderFocusElement(questionWrapper);
    } else if (tubepulse_type.isCuePoint(matchedSubtype)) {
        return getTubePulseCuePointFocusElement(questionWrapper)
    }
    return null;
}

function getTubePulseSliderFocusElement(questionWrapper) {
    return questionWrapper.find('.answer-container').find('.video-slider-wrapper').find('a:visible').first();
}

function getTubePulseCuePointFocusElement(questionWrapper) {
    const question_id = getQuestionID(questionWrapper);
    if (questionWrapper.find('#commentDiv_' + question_id).is(':visible')) {
        return questionWrapper.find('.answer-container').find('.answer-options').find('.input-wrapper')
            .find('textarea:visible').first();
    }
    return getTubePulseSliderFocusElement(questionWrapper);
}

function getVanWestendorpFocusElement(sectionRows) {
    if (sectionRows) {
        const sectionRowIds = getErrorSpanIDs(sectionRows);
        const errorSpans = getErrorSpans(sectionRowIds);
        return $(errorSpans).filter(function () {
            return $(this).text().trim() !== "";
        }).first().siblings('.input-ps-wrapper').find('.input-wrapper').find('input:visible').first();
    }
    return null;
}

function getConstantSumFocusElement(questionWrapper) {
    const textSpans = questionWrapper.find('.answer-container')
        .find('.input-wrapper').find('input:visible');
    const emptyTestSpans = textSpans.filter(function () {
        return $(this).val() === EMPTY_SELECT_SPAN;
    });
    if (emptyTestSpans.length > 0) {
        return emptyTestSpans.first();
    } else if (isErrorPresentDueToTotalSum(questionWrapper)) {
        return questionWrapper.find('.answer-container')
            .find('.input-wrapper').find('input:visible').first();
    }
    return null;
}

function isErrorPresentDueToTotalSum(questionWrapper) {
    const question_id = getQuestionID(questionWrapper);
    const errorSpanID = getErrorSpanIDs([{ID: question_id}])
    const errorSpan = getErrorSpans(errorSpanID);
    return $(errorSpan).text() !== EMPTY_SELECT_SPAN;
}

function getRankOrderFocusElement(questionWrapper) {
    const visibleSelectSpans = questionWrapper.find('.answer-container').find('.answer-options')
        .find('.select-wrapper').find('select:visible');
    const emptySelectSpans = visibleSelectSpans.filter(function () {
        return $(this).find('option:selected').val() === EMPTY_SELECT_SPAN;
    });
    if (emptySelectSpans.length > 0) {
        return emptySelectSpans.first().siblings('button:visible');
    } else if (questionWrapper.find('.answer-container').find('.answer-options').find('textarea:visible').length > 0) {
        return getFirstEmptyTextArea(questionWrapper);
    }
    return null;
}

function getTextQuestionFocusElement(matchedSubtype, sectionRows) {
    if (text_type.isCommentBox(matchedSubtype)) {
        return getCommentBoxFocusElement(sectionRows);
    } else if (text_type.isSingleRowCommentWide(matchedSubtype) || text_type.isEmail(matchedSubtype) ||
        text_type.isStopWatch(matchedSubtype) || text_type.isBarCode(matchedSubtype) ||
        text_type.isQRCode(matchedSubtype)) {
        return getInputBasedTextTypeQuestionFocusElement(sectionRows);
    }
    return null;
}

function getMatrixQuestionFocusElement(matchedSubtype, questionWrapper, matrixValidationType, sectionRows) {
    if (matrix_type.isSingleSelect(matchedSubtype) || matrix_type.isMultiSelect(matchedSubtype)) {
        return getSingleAndMultiSelectFocusElement(questionWrapper, matrixValidationType);
    } else if (matrix_type.isStarRating(matchedSubtype)) {
        return getStarRatingFocusElement(sectionRows);
    } else if (matrix_type.isPushToSocial(matchedSubtype)) {
        return getPushToSocialFocusElement(sectionRows);
    } else if (matrix_type.isImageRating(matchedSubtype)) {
        return getImageRatingFocusElement(sectionRows);
    } else if (matrix_type.isTextSlider(matchedSubtype) || matrix_type.isNumericSlider(matchedSubtype)) {
        return getSliderFocusElement(sectionRows);
    }
    return null;
}

function getSelectDropdownFocusElement(questionWrapper) {
    const visibleSelectSpans = questionWrapper.find('.answer-container').find('.answer-options')
        .find('.select-wrapper').find('select:visible');
    const emptySelectSpans = visibleSelectSpans.filter(function () {
        return $(this).find('option:selected').val() === EMPTY_SELECT_SPAN_VALUE;
    });
    if (emptySelectSpans.length > 0) {
        return emptySelectSpans.first().siblings('button:visible');
    }
    return null;
}

function getMultiTierLookupFocusElement(questionWrapper) {
    if (isDropdownTypeMultiTierLookup(questionWrapper)) {
        return getSelectDropdownFocusElement(questionWrapper);
    } else {
        const visibleTextSpans = questionWrapper.find('.answer-container').find('.answer-options')
            .find('.input-wrapper').find('input:visible');
        const emptyTestSpans = visibleTextSpans.filter(function () {
            return $(this).val() === "";
        });
        if (emptyTestSpans.length > 0) {
            return emptyTestSpans.first();
        }
        return null;
    }
}

function isDropdownTypeMultiTierLookup(questionWrapper) {
    return questionWrapper.find('.answer-container.dynamic-lookup-question.dropdown').length > 0;
}

function getImageRatingFocusElement(sectionRows) {
    if (sectionRows) {
        const sectionRowIds = getErrorSpanIDs(sectionRows);
        const errorSpans = getErrorSpans(sectionRowIds);
        return $(errorSpans).filter(function () {
            return $(this).text().trim() !== "";
        }).first().siblings('.control-selection').find('.select-wrapper').find('button:visible').first();
    }
    return null;
}

function getCustomNumericValidatorFocusElement(fields) {
    if (fields) {
        const allSpans = document.querySelectorAll("span[id^='errorSpan_']");
        const matchingSpans = Array.from(allSpans).filter(span =>
            fields.some(fieldId => span.id.includes(fieldId))
        );
        return $(matchingSpans).filter(function () {
            return $(this).text().trim() !== "";
        }).first().siblings('.input-wrapper').find('input:visible').first();
    }
    return null;
}

function getStarRatingFocusElement(sectionRows) {
    if (sectionRows) {
        const sectionRowIds = getErrorSpanIDs(sectionRows);
        const errorSpans = getErrorSpans(sectionRowIds);
        return $(errorSpans).filter(function () {
            return $(this).text().trim() !== "";
        }).first().siblings('.control-selection').find('.star-rating').find('input:visible').first();
    }
    return null;
}

function getSliderFocusElement(sectionRows) {
    if (sectionRows) {
        const sectionRowIds = getSliderDisplayValueDivIDs(sectionRows);
        const sliderValueDivs = getSliderDivs(sectionRowIds);
        return $(sliderValueDivs).filter(function () {
            return $(this).text().trim() === "";
        }).first().siblings().find('a:visible').first();
    }
    return null;
}

function getSliderDisplayValueDivIDs(sectionRows) {
    return sectionRows.map(row => `sliderDisplayValue_${row.ID}`);
}

function getSliderDivs(sectionRowIds) {
    return sectionRowIds
        .map(id => document.getElementById(id))
        .filter(element => element !== null);
}

function getPushToSocialFocusElement(sectionRows) {
    if (!sectionRows) {
        return null;
    }
    const sectionRowIds = getErrorSpanIDs(sectionRows);
    const errorSpans = getErrorSpans(sectionRowIds);
    const inputSpans = getInputSpans(errorSpans);
    const selectedRadioInput = getSelectedRadioInput(inputSpans);
    if (selectedRadioInput.length > 0) {
        const targetDiv = getTargetDivFromSelectedInput(selectedRadioInput[0]);
        return getFirstVisibleTextArea(targetDiv);
    }
    return inputSpans.first();
}

function getFirstVisibleTextArea(targetDiv) {
    return $(targetDiv).find('textarea:visible').first();
}

function getTargetDivFromSelectedInput(selectedInput) {
    const sectionId = selectedInput.name.split('_')[1];
    const starValue = selectedInput.value;
    const targetDivId = `de_${sectionId}_${starValue}`;
    return document.querySelector(`#${targetDivId}`);
}

function getSelectedRadioInput(inputSpans) {
    return Array.from(inputSpans).filter(span => span.checked);
}

function getInputSpans(errorSpans) {
    return $(errorSpans).filter(function () {
        return $(this).text().trim() !== "";
    }).first().siblings('.control-selection').find('.star-rating').find('input:visible');
}

function getCommentBoxFocusElement(sectionRows) {
    if (sectionRows) {
        const sectionRowIds = getErrorSpanIDs(sectionRows);
        const errorSpans = getErrorSpans(sectionRowIds);
        return $(errorSpans).filter(function () {
            return $(this).text().trim() !== "";
        }).first()
            .siblings('.answer-container').find('.answer-options')
            .find('textarea:visible');
    }
    return null;
}

function getInputBasedTextTypeQuestionFocusElement(sectionRows) {
    if (sectionRows) {
        const sectionRowIds = getErrorSpanIDs(sectionRows);
        const errorSpans = getErrorSpans(sectionRowIds);
        return $(errorSpans).filter(function () {
            return $(this).text().trim() !== "";
        }).first()
            .siblings('.answer-container').find('.answer-options')
            .find('input:visible');
    }
    return null;
}

function getContactInfoFocusElement(sectionRows) {
    if (sectionRows) {
        const sectionRowIds = getErrorSpanIDs(sectionRows);
        const errorSpans = getErrorSpans(sectionRowIds);
        return $(errorSpans).filter(function () {
            return $(this).text().trim() !== "";
        }).first()
            .siblings('.input-wrapper')
            .find('input:visible');
    }
    return null;
}

function getSingleAndMultiSelectFocusElement(questionWrapper, matrixValidationType) {
    if (matrixValidationType == matrixRowValidation) {
        return getFirstVisibleInputInRowError(questionWrapper);
    } else if (matrixValidationType == matrixColumnValidation) {
        return getFirstVisibleInputInColumnError(questionWrapper);
    } else if (matrixValidationType == matrixRowAndColumnValidation) {
        return getFirstVisibleInputInRowOrColumnError(questionWrapper);
    }
    return null;
}

function getFirstVisibleInputInRowError(questionWrapper) {
    return questionWrapper.find('.answer-container')
        .find('tbody')
        .find('tr.has-error')
        .first()
        .find('input:visible')
        .first();
}

function getFirstVisibleInputInColumnError(questionWrapper) {
    return questionWrapper.find('.answer-container')
        .find('tbody')
        .find('td.has-error')
        .first()
        .find('input:visible')
        .first();
}

function getFirstVisibleInputInRowOrColumnError(questionWrapper) {
    if (questionWrapper.find('.answer-container').find('tbody').find('tr.has-error').length > 0) {
        return getFirstVisibleInputInRowError(questionWrapper);
    } else if (questionWrapper.find('.answer-container').find('tbody').find('td.has-error').length > 0) {
        return getFirstVisibleInputInColumnError(questionWrapper);
    }
    return null;
}