
if(typeof _cls_config === "undefined") _cls_config = {};


//case 59382

(function() {

  // Set the default value.
  _cls_config.enabledByChance = 0.1;

  // List of URL bases for which the config should be set to 1.
  const urlList = [
    // English URLs
    "https://www.ferrariworldabudhabi.com/en/booking",
    "https://www.ferrariworldabudhabi.com/en/mypayment",
    "https://www.ferrariworldabudhabi.com/en/RenewPassPayment",
    "https://www.ferrariworldabudhabi.com/en/Confirmation-Summary",
    "https://www.ferrariworldabudhabi.com/en/payment-error",
    "https://www.ferrariworldabudhabi.com/en/Upgrade",
    "https://www.ferrariworldabudhabi.com/en/buy-annual-pass",
    "https://www.ferrariworldabudhabi.com/en/tickets",

    // Arabic URLs
    "https://www.ferrariworldabudhabi.com/ar/booking",
    "https://www.ferrariworldabudhabi.com/ar/mypayment",
    "https://www.ferrariworldabudhabi.com/ar/RenewPassPayment",
    "https://www.ferrariworldabudhabi.com/ar/Confirmation-Summary",
    "https://www.ferrariworldabudhabi.com/ar/payment-error",
    "https://www.ferrariworldabudhabi.com/ar/Upgrade",
    "https://www.ferrariworldabudhabi.com/ar/buy-annual-pass",
    "https://www.ferrariworldabudhabi.com/ar/tickets"
  ];

  // Obtain the current full URL.
  const currentUrl = window.location.href;

  // Check if the current URL starts with any one of the URL prefixes.
  const shouldEnable = urlList.some(urlPrefix => currentUrl.startsWith(urlPrefix));

  // Override the configuration if the URL matches.
  if (shouldEnable) {
    _cls_config.enabledByChance = 1;
  }

})();


_cls_config.domIncludeCSSSelector=true;

/* BEGIN ajax */
_cls_config.ajaxRecordMetadata="never";
_cls_config.ajaxRecordRequestBody="never";
_cls_config.ajaxRecordRequestHeaders="and(tld,statusgte(400))";
_cls_config.ajaxRecordResponseBody="never";
_cls_config.ajaxRecordResponseHeaders="and(tld,statusgte(400))";
_cls_config.interceptAjax=true;
_cls_config.ajaxRecordStats="always";
/* END ajax */

/*BEGIN MASKING*/

//Value Masking (INPUT)
_cls_config.valueMaskingMode = "whitelist";
_cls_config.maskWhitelistValueById = []; //Everything is masked EXCEPT FOR listed inputs that match an Id , This is only applied when valueMaskingMode is set to 'whitelist'
_cls_config.maskBlacklistValueById = []; //Only listed inputs with a matching Id are masked , This is only applied when valueMaskingMode is set to 'blacklist'.
_cls_config.maskWhitelistValueByClass = []; //Everything is masked EXCEPT FORlisted inputs that match a class , This is only applied when valueMaskingMode is set to 'whitelist'.
_cls_config.maskBlacklistValueByClass = []; //Only listed inputs with a matching Class are masked , This is only applied when valueMaskingMode is set to 'blacklist'.
_cls_config.valueWhitelistMaskSimpleSelector = [
".counter",
".couponcodeinput-2step",
".Noofguests",
".promoCode",
".adult_counter",
".junior_counter",
".email-2"
]; //EVERYTHING is masked EXCEPT FOR this list of selectors , This is only applied when valueMaskingMode is set to 'whitelist'.
_cls_config.valueBlacklistMaskSimpleSelector = []; //Only listed inputs with a matching selector are masked. , This is only applied when valueMaskingMode is set to 'blacklist'.

//DOM Masking
_cls_config.domMaskingMode = "blacklist";
_cls_config.domWhitelistMaskContentById = []; //ALL text is masked EXCEPT FOR this list of Ids. This supports a single wildcard, such as *. This is only applied when domMaskingMode is set to 'whitelist'.
_cls_config.domBlacklistMaskContentById = []; //ONLY text matched to this list of Ids is masked. This supports a single wildcard, such as *. This is only applied when domMaskingMode is set to 'blacklist'.
_cls_config.domWhitelistMaskContentByClass = []; //ALL text is masked EXCEPT FOR this list of classes. This supports a single wildcard, such as *. This is only applied when domMaskingMode is set to 'whitelist'.
_cls_config.domBlacklistMaskContentByClass = []; //ONLY text matched to this list of classes is masked. This supports a single wildcard, such as *. This is only applied when domMaskingMode is set to 'blacklist'.
_cls_config.domWhitelistMaskSimpleSelector = []; //ALL text is masked, EXCEPT FORthe listed selectors. This is only applied when domMaskingMode is set to 'whitelist'.
_cls_config.domBlacklistMaskSimpleSelector = []; //ONLY text matched to this list of selectors is masked.This is only applied when domMaskingMode is set to 'blacklist'.

/*END MASKING*/

/* OOTB */
_cls_config.iframesAutoInject=true;
_cls_config.recordMouseMoves=true; 
_cls_config.recordScrolls=true;
_cls_config.recordHovers=true;
_cls_config.clientAttributesEnabled=true;
_cls_config.clientAttributeMaxLength=500;
_cls_config.collectStruggles=true;
/* END OF OOTB*/

/* BEGIN page performance */
_cls_config.resourceTimingRecordEnabled=true;
_cls_config.resourceTimingRecordEnabledByChance=0.05;
_cls_config.webVitalsRecordEnabled=true;
/* END page performance */
 
/* BEGIN exposure */
_cls_config.recordScrollReach=true;
/* END exposure */
 
/* BEGIN form tracking IM */
_cls_config.domFormAnalysisReporting=true;
_cls_config.domFormValidationTracking=true;
/* END form tracking IM */
 
/* BEGIN window property */
_cls_config.pageAttributesEnabled=true;
/* END window property */

/*Ignore QTY Selector - 183364*/
_cls_config.struggleRageClickIgnoreBySelector=["button.increase-btn", "button.decrease-btn"];

_cls_config.initDetectorOnInteractive = true;
_cls_config.detectorPath = 'https://cdn.gbqofs.com/sv/b/';