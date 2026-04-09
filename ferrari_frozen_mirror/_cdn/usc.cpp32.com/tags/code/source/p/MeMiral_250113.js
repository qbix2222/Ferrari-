/* eslint-disable no-unused-vars */
(function(window,document,location){
  function _btoa(s) {
    var ks = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=",
    o='', u='', sc = String.fromCharCode, i=0, c, c1, c2, c3, e1, e2, e3, e4;
    for (var n=0; n<s.length; n++) {
      c = s.charCodeAt(n);
      if (c < 128) {
        u += sc(c);
      } else if((c > 127) && (c < 2048)) {
        u += sc((c >> 6) | 192) + sc((c & 63) | 128);
      } else {
        u += sc((c >> 12) | 224) + sc(((c >> 6) & 63) | 128) + sc((c & 63) | 128);
      }
    }
    while (i < u.length) {
      c1 = u.charCodeAt(i++); c2 = u.charCodeAt(i++); c3 = u.charCodeAt(i++);
      e1 = c1 >> 2; e2 = ((c1 & 3) << 4) | (c2 >> 4); e3 = ((c2 & 15) << 2) | (c3 >> 6); e4 = c3 & 63;
      if (isNaN(c2)) { e3 = e4 = 64; } else if (isNaN(c3)) { e4 = 64; }
      o += ks.charAt(e1) + ks.charAt(e2) + ks.charAt(e3) + ks.charAt(e4);
    }
    return o;
  }
  var _isarray = Array.isArray || function(a) { return (a instanceof Array); };
  var _isobject = function(a) { return Object.prototype.toString.call(a) == "[object Object]" }
  var _global_init_storage_key = "_EMT_INIT";
  var globalVarName;
  window._emt_tags_global_info = {
    form_info: {
      storeKey: "__emt_ci",
    }
  };

  // 获取emt的id信息，允许提供回调，用于表单提交和id信息获取逻辑执行的先后顺序
  function _get_emt_info(cb) {
    var key = window._emt_tags_global_info.form_info.storeKey;
    // 读取历史存储的数据
    var store = _get_local_storage_data(key, 86400e3) || _get_cookie_data(key, 86400e3);
    if (store) {
      window._emt_tags_global_info.form_info.data = store;
    }
    // 尝试拿最新cookie
    _js('https://u.api.emtana.com/forms/api/info', function (data) {
      if (_isobject(data)) {
        window._emt_tags_global_info.form_info.data = data;
        cb && cb(data);
        _set_local_storage_data(key, data) || _set_cookie_data(key, data);
      }
    });
  }

  function _emt_inits(arr, varName) {
    var emt_init_name = (varName || globalVarName || "emtANA") + "Init";
    if (!window[emt_init_name]) {
      window[emt_init_name] = [];
    }

    if (!_isarray(arr)) {
      arr = [arr];
    }

    var emt_init = window[emt_init_name];
    if (emt_init) {
      for (var i = 0; i < arr.length; i++) {
        var item = arr[i];
        if (typeof item === 'string') {
          emt_init.push(["init." + item]);
        } else if (_isobject(item)) {
          if (item.event) {
            item.event = "init." + item.event;
          }
          emt_init.push(item);
        } else {
          emt_init.push(item);
        }
      }
    }
  }

  function _get_local_storage_data(key, expire) {
    if (window.localStorage && window.localStorage.getItem) {
      var data = window.localStorage.getItem(key);
      try {
        data = JSON.parse(data);
        if (expire) {
          if (data.t + expire >= Date.now()) {
            return data.v;
          }
        } else {
          return data.v;
        }
      } catch {}
    }
  }

  function _get_session_storage_data(key, expire) {
    if (window.sessionStorage) {
      var data = window.sessionStorage.getItem(key);
      try {
        data = JSON.parse(data);
        if (expire) {
          if (data.t + expire >= Date.now()) {
            return data.v;
          }
        } else {
          return data.v;
        }
      } catch {}
    }
  }
  
  function _get_cookie_data(key, expire) {
    var data = _cookie(key);
    try {
      data = JSON.parse(data);
      if (expire) {
        if (data.t + expire >= Date.now()) {
          return data.v;
        }
      } else {
        return data.v;
      }
    } catch {}
  }

  function _set_local_storage_data(key, value) {
    if (window.localStorage && window.localStorage.setItem) {
      window.localStorage.setItem(key, JSON.stringify({
        t: Date.now(),
        v: value
      }));
      return true;
    }
  }

  function _set_session_storage_data(key, value) {
    if (window.sessionStorage) {
      window.sessionStorage.setItem(key, JSON.stringify({
        t: Date.now(),
        v: value
      }));
      return true;
    }
  }
  
  function _set_cookie_data(key, value) {
    return _cookie(key, JSON.stringify({
      t: Date.now(),
      v: value
    }));
  }

  function _cookie(n) {
    var d = new Date(),
      a = arguments,
      l = a.length;
    if (l > 1) {
      var e = a[2] || 0,
        p = a[3] || "/",
        dm = a[4] || 0,
        se = a[5] || 0;
      if (e) {
        d.setTime(d.getTime() + (e * 1E3));
      }
      document.cookie = n + "=" + escape(a[1]) + (e ? ("; expires=" + d.toGMTString()) : "") + ("; path=" + p) + (dm && dm != "none" ? ("; domain=" + dm) : "") + (se ? "; secure" : "");
      return a[1];
    } else {
      var v = document.cookie.match("(?:^|;)\\s*" + n + "=([^;]*)");
      return v ? unescape(v[1]) : ""
    }
  }

  // 表单发送，异常监听，get post尝试
  function _send_form(id, data, account, error_msg_ext, cb) {
    try {
      var flag;
      var error_msg;
      if (_isobject(error_msg_ext)) {
        flag = error_msg_ext.flag;
        error_msg = error_msg_ext.error_msg;
      }

      _xget(id, data, account, function(e) {
        var event = { type: 'success' };
        if (e.type == 'error') {
          var send_error_data = {
            form_id: id, account: account, type: "get",
            flag: flag || "",
            msg: error_msg || "",
            built_in_msg: 'Data String Length: ' + JSON.stringify(data).length,
          }
    
          try {
            var xhr = _xpost(id, data, account);
            xhr.onloadend = function () {
              send_error_data.type = 'post';
              if (xhr.status == 200) {
                try {
                  var res = JSON.parse(xhr.responseText);
                  send_error_data.built_in_msg = xhr.responseText;
                  event.data = res;

                  if (res.code == 0) {
                    handle_success_cb(event);
                  } else {
                    send_error_form(send_error_data);
                    handle_error_cb(event);
                  }
                } catch (e) {
                  handle_error_cb(event);
                }
              } else {
                send_error_data.built_in_msg = 'Status:' + xhr.status + ' \n' + xhr.responseText;
                send_error_form(send_error_data);
                handle_error_cb(event);
              }
            }
          } catch (e) {}

          send_error_form(send_error_data);
        } else {
          handle_success_cb(event)
        }

        function handle_error_cb(event) {
          try {
            event.type = "error";
            cb && cb(event) 
          } catch (e) {}
        }

        function handle_success_cb(event) {
          try {
            event.type = "success";
            cb && cb(event) 
          } catch (e) {}
        }

        function send_error_form(send_error_data) {
          try { _xget('form_error', send_error_data, account); } catch (e) {}
        }
      });
    } catch (e) {}
  }

  function _xpost(id, data, account) {
    data = _form_append_info(data, account);
    var json = '{"form":"'+_btoa(JSON.stringify(data))+'"}';
    var xhr = new XMLHttpRequest();
    xhr.open("POST", 'https://u.api.emtana.com/forms/api/submit/' + id);
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.send(json);
    return xhr;
  }

  function _xget(id, data, account, cb) {
    data = _form_append_info(data, account, { session_info: true });
    var url = 'https://u.api.emtana.com/forms/api/submit/' + id + '?form=' + _btoa_safe(JSON.stringify(data)) + "&_=" + Date.now() + Math.random(0, 10000);
    return _get_img(url, cb);
  }

  function _xpost_wait_info(id, data, account) {
    _get_emt_info(function () {
      _xpost(id, data, account);
    })
  }

  function _get_img(url, cb) {
    var img;
    try {
			img = new Image;
      img.onload = img.onerror = cb;
			img.src = url;
		} catch (e) {
			try {
				img = document.createElement('img');
        img.onload = img.onerror = cb;
        img.src = url;
			} catch (er) {}
		}
    return img;
  }

  function _form_append_info(data, account, filters) {
    if (!_isobject(filters)) {
      filters = {};
    }
    if (account) {
      data.__emt_td_id = account;
    }
    if (!filters.session_info && window._emt_tags_global_info && window._emt_tags_global_info.form_info && window._emt_tags_global_info.form_info.data) {
      var session_info = window._emt_tags_global_info.form_info.data;
      data.uid = session_info.__emt_uid;
      data.conv = session_info.__emt_conv;
      data.uuid = session_info.__emt_uuid;
      data.impuuid = session_info.__emt_imp_uuid;
      data.dpauuid = session_info.__emt_dpa_session_id;
    }
    var ipv6 = _get_global_init_ipv6();
    if (ipv6) {
      data.ipv6 = ipv6;
    }
    var ip_attr_data = _get_global_init_attr_data(account);
    if (ip_attr_data && ip_attr_data.uid) {
      data.ip_attr_uid = ip_attr_data.uid;
    }
    return data;
  }

  function _js(url, cb) {
    var fn = '__emt_' + parseInt(Math.random()*9e9);
    url += (~url.indexOf('?') ? '&' : '?') + 'cb=' + fn + '&_=' + Math.random();
    window[fn] = function(r) {
      try { cb(r); } catch (E) { /*Ignore*/ }
      try { delete window[fn]; e.remove(); } catch (E) { /*Ignore*/ }
    }
    var e=document.createElement('script'); e.async=true; e.src=url;
    var p=document.getElementsByTagName('script')[0]; p.parentNode.insertBefore(e,p);
  }
  function _sources(c, ns, cb) {
    var fn = function(rs) {
      var c = cb; cb = null;
      if (!_isarray(rs)) { rs = rs ? [rs] : []; }
      if (c) { try { c(rs); } catch(e) { /*Ignore*/ } }
    }
    setTimeout(fn, 5000);
    ns = (ns || "").split("|");
    var s = [];
    for (var i = 0; i < ns.length; i++) {
      s.push(_get(ns[i]));
    }
    s = s.join("|");
    // all of ns-values is empty
    s = (s != "||") ? s : "";
    try {
      _js('https://u.api.emtana.com/tags/utm/s?c='+c+'&s='+ s, fn);
    } catch(e){ /*Ignore*/ }
  }
  function _get(ns) {
    var m = location.search.match(new RegExp('[&?]'+ns+'=([^&]+)'));
    return m ? m[1] : '';
  }
  function _$(id) {
    return document.getElementById(id);
  }
  function _$$(cls) {
    return document.getElementsByClassName(cls);
  }
  function _t(el) {
    return el ? el.innerText : '';
  }

  // 轮询查找dom
  function _poll_find_dom(func, handle, options) {
    if (!_isobject(options)) {
      options = {};
    }
    var sleep = options.sleep || 500;
    var count = options.count || 50;
    var dom;
    var n = 1;
    var timeout = window.setTimeout(find_dom, sleep);

    function find_dom() {
      dom = func();
      if (dom) {
        handle(dom);
        window.clearTimeout(timeout);
        return;
      } else if (n < count) {
        n++;
        timeout = window.setTimeout(find_dom, sleep);
      }
    }

    return function () {
      window.clearTimeout(timeout);
    };
  }

  /**
   * 路径转小写，移除末尾 /，根路径/不移除
   */
  function _format_pathname() {
    var path = window.location.pathname.toLowerCase();
    if (path.length < 2) {
      return path;
    }

    var pn_list = path.split('/');
    // 移除路径最后的 /
    if (pn_list[pn_list.length - 1] == '') {
      pn_list = pn_list.slice(0, pn_list.length - 1);
    }

    return pn_list.join('/');
  }
  
  /**
   * 获取url链接参数，优先找location.search，没有则找hash，都没有则null
   */
  function _get_query() {
    var obj = null;
    var search = window.location.search.toLowerCase();

    if (!search) {
      if (window.location.hash && window.location.hash.indexOf('?') !== -1) {
        search = window.location.hash.toLowerCase();
      } else {
        return obj;
      }
    }

    search = search.substr(search.indexOf('?') + 1);
    var params = search.split('&');
    for (var i = 0; i < params.length; i++) {
      var list = params[i].split('=');
      if (list.length) {
        if (!obj) { obj = {}; }
        obj[list.shift()] = list.join('=') || '';
      }
    }

    return obj;
  }
  
  // url校验，返回路径path
  function _check_rule(rules, emtName) {
    var emtANA = window[emtName] || window[globalVarName] || window["emtANA"];
    var query = _get_query();
    var cate = _format_pathname();
    var hashIndex = window.location.hash.indexOf('?');
    var hash = window.location.hash && window.location.hash.substr(0, hashIndex === -1 ? undefined : hashIndex).toLowerCase();
    var host = window.location.host.toLowerCase();

    for (var index = 0; index < rules.length; index++) {
      var item = rules[index];
      if (!item || !item.url) {
        continue;
      }
      var urlList = item.url;
      if (typeof urlList === 'string') {
        urlList = [urlList];
      }

      poll_check_url_list(urlList, item, query, cate, hash, host);
    }
    return cate;

    function check_query(item, query) {
      for (var key in item.query) {
        if (query[key] != item.query[key].toLowerCase()) {
          return false
        }
      }
      return true;
    }

    function poll_check_url_list(urlList, item, query, cate, hash, host) {
      var aid = item.id;
      var orgin_obj = { query: query, url: cate, hash: hash };
      var active_obj = {
        url: item.url,
        hash: item.hash,
        query: item.query,
        id: item.id,
      };

      for (var i = 0; i < urlList.length; i++) {
        active_obj.active_url = urlList[i];

        // host 不一致跳过
        if (item.host && item.host.toLowerCase() != host) {
          continue;
        }

        // 整站
        if (urlList[i] === '*') {
          // emt收人群
          aid && emtANA && emtANA.setAudience(aid);
          // 额外处理，例如转化等
          item.handle && item.handle(orgin_obj, active_obj);
        }
        // 指定url
        else if (cate === urlList[i].toLowerCase()) {
          // 是否对比参数
          if (item.query) {
            // url无参
            if (!query || !check_query(item, query)) {
              return false;
            }
          }

          // hash 比对
          if (item.hash && item.hash.toLowerCase() != hash) {
            return false;
          }

          // emt收人群
          aid && emtANA.setAudience(aid);
          // 额外处理，例如转化等
          item.handle && item.handle(orgin_obj, active_obj);
          return cate;
        }
      }
    }
  }

  /* base64Safe( string, encoding ) */
  function _btoa_safe(str) {
    var baseMap = [
      ['/', '_'],
      ['+', '-'],
      ['=', ''],
    ];

    return _btoa(str).replace(/[+/=]/g, function (c) {
      for (var i = 0; i < baseMap.length; i++) {
        if (baseMap[i][0] == c) {
          return baseMap[i][1];
        }
      }
      return c;
    });
  }

  function _call_global_init_fun(key) {
    var name = '_' + (globalVarName || 'emtANA') + 'Init_Global';
    if (window[name] && window[name][key]) {
      return window[name][key]();
    }
  }

  // 获取缓存数据
  function _get_global_init_storage_data(key, effective_time) {
    var store = _get_local_storage_data(_global_init_storage_key) || _get_cookie_data(_global_init_storage_key);
    if (_isobject(store)) {
      var v = _get_obj_key_data(store, key);
      if (v) {
        if (typeof effective_time == 'number') {
          if (v.ts + effective_time > Date.now()) {
            return v.data;
          }
        } else {
          return v.data;
        }
      }
    }
  }

  function _get_global_init_ipv6() {
    var v6 = _call_global_init_fun('getIpv6');
    if (!v6) {
      v6 = _get_global_init_storage_data('v6', 86400e3);
    }
    return v6;
  }

  function _get_global_init_attr_data(account) {
    var data = _call_global_init_fun('getIpAttrData');
    if (!data) {
      data = _get_global_init_storage_data('attrData.' + account, 864e5);
    }
    return data;
  }

  function _get_obj_key_data(data, key) {
    var v;
    var arr = key.split('.');
    if (arr.length == 1) {
      v = data[key];
    } else {
      var upper_data = data;
      for (var i = 0; i < arr.length; i++) {
        if (upper_data[arr[i]]) {
          upper_data = upper_data[arr[i]];
        } else {
          break;
        }
      }
      if (i == arr.length) {
        v = upper_data;
      }
    }
    return v;
  }

  var _env = window._EMT_UGLOBAL_ENV || {};
  // 临时开启
  _emt_inits([{ event: 'config', system: 1 }]);

  (function (w, d, s, v, p, e) {
  w[v] = w[v] || []; w[v].setAudience = function (id) { w[v].push(['pdmp.audience', id]) };
  e = d.createElement(s); e.async = true; e.src = "https://a.emtana.com/p/js/1941/t.js?v=" + v;
  p = d.getElementsByTagName(s)[0]; p.parentNode.insertBefore(e, p);
})(window, document, "script", "emtANA");

var emtANA = window.emtANA;
emtANA.push(["track.pageview"]);

var form_key_map = {
  Email: 'email',
  FirstName: 'first_name',
  LastName: 'last_name',
  Country: 'country',
  Nationality: 'nationality',
};

_check_rule([
  { host: 'www.ferrariworldabudhabi.com', url: ['/mypayment', '/en/mypayment', '/cn/mypayment'], handle: onPaymentPage },
  { host: 'www.wbworldabudhabi.com', url: ['/mypayment', '/en/mypayment', '/cn/mypayment'], handle: onPaymentPage },
  { host: 'www.seaworldabudhabi.com', url: ['/mypayment', '/en/mypayment', '/cn/mypayment'], handle: onSeaworldabudhabiPayment },
]);

// 页面表单必填项特殊
function onSeaworldabudhabiPayment() {
  form_key_map = {
    Email: 'email',
    ContactEmail: 'contact_email',
    MobileNumber: 'mobile',
    FirstName: 'first_name',
    LastName: 'last_name',
    Country: 'country',
    Nationality: 'nationality',
  };
  onPaymentPage();
}

function onPaymentPage() {
  listenBtnPayNow();

  // 监听左侧付款方式变化，绑定点击事件
  _poll_find_dom(function () {
    var arr = document.querySelectorAll('.payment-items-container-label');
    return arr.length ? arr : null;
  }, function (doms) {
    for (let i = 0; i < doms.length; i++) {
      if (doms[i]) {
        doms[i].addEventListener('click', listenBtnPayNow);
      }
    }
  });
}

function listenBtnPayNow() {
  // 右侧提交按钮监听
  _poll_find_dom(function () {
    var dom1 = document.querySelector('#payfortSubmitBtn button[type=submit]');
    var dom2 = document.querySelector('.right-section .points-pay-btn span');
    return dom1 || dom2;
  }, function (dom) {
    dom.addEventListener('click', onFormSubmit);
  });
}

function onFormSubmit() {
  var form_dom = document.querySelector('#main-content .guest-checkout-wrap .c-form-wrapper form');
  var data = getFormData(form_dom, form_key_map);
  var privacy_check = document.querySelector('#paymentTnC');

  if (!data.pass || !privacy_check.checked || !subFormCheck()) return;
  var revenue = getRevenue();
  if (!revenue) return;

  // 10分钟内不重复上报
  eventThrottle('__emt_conversion_track__', 10 * 60 * 1e3, function () {
    emtANA.push(["track.conversion", 1]);
    emtANA.push(["track.revenue", revenue]);
    return revenue;
  });
}

function subFormCheck() {
  var payfortform = document.querySelector('#payfortForm');
  if (payfortform) {
    var data = getFormData(payfortform, {
      cardNumber: 'card_number',
      validity: 'validity',
      CVV: 'cvv',
    });
    return data.pass;
  }

  return true;
}

function getRevenue() {
  var total_dom = document.querySelector('.cart-total-price-aed');
  if (!total_dom) return;
  var match = total_dom.innerText.match(/[0-9,.]+/);
  if (!match) return;
  var num = match[0];
  return +num.replace(/,/g, '');
}

function getFormData(formDom, fieldMap, opts) {
  opts = opts || {};

  function generateSelectMap(selectDom) {
    var _map = {};
    for (var i = 0; i < selectDom.length; i++) {
      var optDom = selectDom[i];
      if (optDom.value) {
        _map[optDom.value] = optDom.innerText && optDom.innerText.trim();
      }
    }
    return _map;
  }

  var returnData = {
    pass: false,
    data: {},
  };

  if (opts && typeof opts.initData === 'object') {
    for (var k in opts.initData) {
      if (Object.hasOwnProperty.call(opts.initData, k)) {
        returnData.data[k] = opts.initData[k];
      }
    }
  }

  for (var i = 0; i < formDom.length; i++) {
    var item = formDom[i];
    var name = item.name;
    var type = item.type;
    var domTag = item.tagName;
    var id = item.id;
    var fieldInfo = fieldMap[name];
    var field = name;
    var selectMap;
    
    if (fieldInfo === undefined) {
      fieldInfo = fieldMap[id];
      field = id;
    }

    if (fieldInfo === undefined && typeof opts.getKey === 'function') {
      var _k = opts.getKey(item);
      fieldInfo = fieldMap[_k];
      field = _k;
    }

    if (fieldInfo !== undefined) {
      if (typeof fieldInfo === 'boolean') {
        fieldInfo = { field: field, require: fieldInfo };
      }
      else if (typeof fieldInfo !== 'object') {
        fieldInfo = { field: fieldInfo };
      }
    }

    if (!fieldInfo || (!fieldInfo && type === 'hidden')) {
      continue;
    }

    var value = item.value && item.value.trim();
    if (fieldInfo.require !== false && !value) {
      if (opts && typeof opts.getValue === 'function') {
        value = opts.getValue(formDom, item, fieldInfo);
      }

      if (!value) {
        return returnData;
      }
    }

    if (domTag === 'SELECT') {
      selectMap = generateSelectMap(item);
      value = selectMap[value] || value;
      selectMap = null;
    }

    returnData.data[fieldInfo.field] = value;
  }

  returnData.pass = true;
  return returnData;
}

function eventThrottle(key, expire, cb) {
  var storage_data = _get_local_storage_data(key, expire);
  if (storage_data !== undefined) return;
  var value = cb(storage_data);
  _set_local_storage_data(key, value !== undefined ? value : true);
}

})(window,document,location);
