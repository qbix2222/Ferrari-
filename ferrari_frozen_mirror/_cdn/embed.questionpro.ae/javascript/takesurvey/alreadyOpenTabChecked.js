function initWindowOpenCheck(message, footerClass, isEmbeddedSurvey) {
    function canOpenSurvey() {
        return !window.questionProName
            || (localStorage.getItem("isTabOpen") !== 'true'
                && window.questionProName !== localStorage.getItem("windowName"));
    }

    function appendCompletionToken() {
        if (document.location.href.indexOf("_ct=") < 0
            && $('#completionToken').val()
            && $('#completionToken').val() != "") {
            window.history.replaceState(null, null,
                document.location.href + "&_ct=" + $('#completionToken').val());
        }
    }

    function showInactiveMessage() {
        if ($('#ajaxContainerDiv .survey-body-wrapper.inactive-survey').length <= 0
            && $('#ajaxContainerDiv #completionToken').length > 0) {
            var brandingFooter = $('#ajaxContainerDiv .' + footerClass);
            var inactiveDiv = "<div class=\"survey-body-wrapper\">" +
                "\t<div class=\"error-wrapper\">" +
                "\t\t<div>" + message + ".</div>" +
                "\t</div>" +
                "</div>";
            $('#ajaxContainerDiv').html(inactiveDiv);
            $('#ajaxContainerDiv').append(brandingFooter);
        }
    }

    if (window.self === window.top && window.questionProName !== 'FreeSurveys1' && isLocalStorageSupported()) {
        if (canOpenSurvey()) {
            window.questionProName = Date.now().toString();
            localStorage.setItem("windowName", window.questionProName);
            localStorage.setItem("isTabOpen", "true");
        } else if (window.questionProName !== localStorage.getItem("windowName")) {
            showInactiveMessage();
            return;
        }
        $(window).unbind('storage');
        $(window).on('storage', function () {
            if (window.questionProName !== localStorage.getItem("windowName")) {
                showInactiveMessage();
            }
        });
        window.addEventListener("unload", function () {
            if (window.questionProName === localStorage.getItem("windowName")) {
                localStorage.setItem("isTabOpen", "false");
            }
        });
    }

    appendCompletionToken();
    if (!isEmbeddedSurvey) {
        window.history.pushState(null, "", window.location.href);
        window.onpopstate = function () {
            window.history.pushState(null, "", window.location.href);
        };
    }
}

function isLocalStorageSupported(){
    var test = 'test';
    try {
        localStorage.setItem(test, test);
        localStorage.removeItem(test);
        return true;
    } catch(e) {
        return false;
    }
}

function finishSurvey() {
    if (isLocalStorageSupported()) {
        $(window).unbind('storage');
        if (window.questionProName === localStorage.getItem("windowName")) {
            localStorage.setItem("isTabOpen", "false");
        }
    }
}