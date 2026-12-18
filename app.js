/* =============================================================
   2026 BILLBOARD KOREA NIGHT : COUNTDOWN — web invitation
   Vanilla JS, no dependencies. All settings live in config.js.
   ============================================================= */
(function () {
  'use strict';

  var CFG = window.INVITE_CONFIG || {};
  var FORM_ENDPOINT = String(CFG.formEndpoint || '').trim();
  var FORM_MODE = String(CFG.formMode || 'json').toLowerCase();
  var EVENT_START = new Date(CFG.eventStart || '2026-12-31T19:00:00+09:00');

  var $ = function (id) { return document.getElementById(id); };

  /* ── 1. countdown ─────────────────────────────────────────── */
  (function countdown() {
    var box = $('countdown');
    if (!box || isNaN(EVENT_START.getTime())) return;

    var days = $('cdDays'), hours = $('cdHours'), mins = $('cdMins'), secs = $('cdSecs'), live = $('cdLive');
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };

    function render() {
      var diff = EVENT_START.getTime() - Date.now();
      if (diff <= 0) {
        box.classList.add('is-live');
        if (live) live.hidden = false;
        return;
      }
      var s = Math.floor(diff / 1000);
      days.textContent = pad(Math.floor(s / 86400));
      hours.textContent = pad(Math.floor((s % 86400) / 3600));
      mins.textContent = pad(Math.floor((s % 3600) / 60));
      secs.textContent = pad(s % 60);
    }

    render();
    setInterval(render, 1000);
  })();

  /* ── 2. scroll reveal ─────────────────────────────────────── */
  (function reveal() {
    var items = document.querySelectorAll('.reveal');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(items, function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });

    /* safety net: never leave a section invisible if the observer misfires */
    window.setTimeout(function () {
      Array.prototype.forEach.call(items, function (el) { el.classList.add('is-visible'); });
    }, 2600);
  })();

  /* ── 3. RSVP sheet ────────────────────────────────────────── */
  var modal = $('rsvpModal');
  if (!modal) return;

  var sheet = modal.querySelector('.rsvp__sheet');
  var openBtn = $('rsvpOpen');
  var form = $('rsvpForm');
  var viewForm = $('rsvpViewForm');
  var viewDone = $('rsvpViewDone');
  var submitBtn = $('rsvpSubmit');
  var notice = $('rsvpNotice');
  var summary = $('rsvpSummary');
  var doneTitle = $('rsvpDoneTitle');
  var doneDesc = $('rsvpDoneDesc');
  var copyBtn = $('rsvpCopy');
  var lastFocus = null;

  var FIELDS = ['affiliation', 'name', 'birthdate', 'phoneLast4'];
  var INPUTS = { affiliation: $('affiliation'), name: $('guestName'), birthdate: $('birthdate'), phoneLast4: $('phoneLast4') };

  function fieldWrap(key) {
    return modal.querySelector('[data-field="' + key + '"]');
  }

  function setInvalid(key, bad, message) {
    var wrap = fieldWrap(key);
    if (!wrap) return;
    wrap.setAttribute('data-invalid', bad ? 'true' : 'false');
    if (bad && message) {
      var p = wrap.querySelector('.field__err');
      if (p) p.textContent = message;
    }
  }

  function clearErrors() {
    FIELDS.forEach(function (k) { setInvalid(k, false); });
  }

  function openSheet(opts) {
    lastFocus = document.activeElement;
    if (!opts || !opts.keepDone) {
      viewForm.hidden = false;
      viewDone.hidden = true;
      hideNotice();
    }
    modal.setAttribute('data-open', 'true');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    window.setTimeout(function () {
      var first = viewForm.hidden ? sheet.querySelector('button') : INPUTS.affiliation;
      if (first && first.focus) first.focus();
    }, 260);
  }

  function closeSheet() {
    modal.setAttribute('data-open', 'false');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  if (openBtn) {
    openBtn.addEventListener('click', function () { openSheet(); });
  }

  modal.addEventListener('click', function (e) {
    if (e.target.closest('[data-close]')) closeSheet();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.getAttribute('data-open') === 'true') closeSheet();

    /* keep keyboard focus inside the sheet while it is open */
    if (e.key === 'Tab' && modal.getAttribute('data-open') === 'true') {
      var focusables = sheet.querySelectorAll('button, input, [href], select, textarea');
      var list = Array.prototype.filter.call(focusables, function (el) {
        return !el.disabled && el.offsetParent !== null && el.tabIndex !== -1;
      });
      if (!list.length) return;
      var first = list[0], last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ── 4. input behaviour ───────────────────────────────────── */
  if (INPUTS.phoneLast4) {
    INPUTS.phoneLast4.addEventListener('input', function () {
      this.value = this.value.replace(/\D/g, '').slice(0, 4);
      setInvalid('phoneLast4', false);
    });
  }

  if (INPUTS.birthdate) {
    INPUTS.birthdate.addEventListener('input', function () {
      this.value = this.value.replace(/[^\d-]/g, '').slice(0, 10);
      setInvalid('birthdate', false);
    });
    INPUTS.birthdate.addEventListener('blur', function () {
      var iso = formatBirthdate(this.value);
      if (iso) this.value = iso;
    });
  }

  ['affiliation', 'name'].forEach(function (key) {
    if (INPUTS[key]) {
      INPUTS[key].addEventListener('input', function () { setInvalid(key, false); });
    }
  });

  /* "910504" / "19910504" / "1991.5.4" -> "1991-05-04" (or "" when invalid) */
  function formatBirthdate(raw) {
    var digits = String(raw || '').replace(/\D/g, '');
    if (digits.length !== 6 && digits.length !== 8) return '';
    var y, m, d;
    if (digits.length === 8) {
      y = Number(digits.slice(0, 4)); m = Number(digits.slice(4, 6)); d = Number(digits.slice(6, 8));
    } else {
      var yy = Number(digits.slice(0, 2));
      y = yy <= new Date().getFullYear() % 100 ? 2000 + yy : 1900 + yy;
      m = Number(digits.slice(2, 4)); d = Number(digits.slice(4, 6));
    }
    if (!isRealDate(y, m, d)) return '';
    return y + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2);
  }

  function isRealDate(y, m, d) {
    if (!y || !m || !d) return false;
    if (y < 1900 || y > new Date().getFullYear()) return false;
    if (m < 1 || m > 12 || d < 1 || d > 31) return false;
    var probe = new Date(y, m - 1, d);
    return probe.getFullYear() === y && probe.getMonth() === m - 1 && probe.getDate() === d;
  }

  /* ── 5. submit ────────────────────────────────────────────── */
  function collect() {
    return {
      affiliation: (INPUTS.affiliation.value || '').trim(),
      name: (INPUTS.name.value || '').trim(),
      birthdate: formatBirthdate(INPUTS.birthdate.value),
      phone_last4: (INPUTS.phoneLast4.value || '').replace(/\D/g, '')
    };
  }

  function validate(payload) {
    clearErrors();
    var firstBad = null;
    function fail(key, message) {
      setInvalid(key, true, message);
      if (!firstBad) firstBad = key;
    }
    if (!payload.affiliation) fail('affiliation', '소속을 입력해 주세요.');
    else if (payload.affiliation.length > 60) fail('affiliation', '소속은 60자 이내로 입력해 주세요.');

    if (!payload.name) fail('name', '이름을 입력해 주세요.');
    else if (payload.name.length > 30) fail('name', '이름은 30자 이내로 입력해 주세요.');

    if (!payload.birthdate) fail('birthdate', '생년월일 6자리 또는 8자리를 정확히 입력해 주세요.');
    else if (Number(payload.birthdate.slice(0, 4)) > new Date().getFullYear() - 10) {
      fail('birthdate', '생년월일을 다시 확인해 주세요.');
    }

    if (!/^\d{4}$/.test(payload.phone_last4)) fail('phoneLast4', '숫자 4자리를 입력해 주세요.');

    return firstBad;
  }

  function showNotice(message, kind) {
    notice.textContent = message;
    notice.setAttribute('data-kind', kind || 'error');
    notice.hidden = false;
  }
  function hideNotice() {
    notice.hidden = true;
    notice.textContent = '';
  }

  function setLoading(on) {
    submitBtn.disabled = on;
    submitBtn.classList.toggle('is-loading', on);
    submitBtn.querySelector('.btn-submit__label').textContent = on ? '보내는 중…' : '참석 신청 보내기';
  }

  /**
   * Send one RSVP to the configured endpoint.
   * Resolves with the endpoint's response (or {}), rejects with an Error
   * carrying .code ("ENDPOINT_NOT_CONFIGURED" | "TIMEOUT" | "HTTP_4xx" | "NETWORK").
   */
  function submitRsvp(payload) {
    if (!FORM_ENDPOINT) {
      var cfgErr = new Error('RSVP endpoint is not configured');
      cfgErr.code = 'ENDPOINT_NOT_CONFIGURED';
      return Promise.reject(cfgErr);
    }

    var headers = { Accept: 'application/json' };
    var opts = { method: 'POST', headers: headers };

    if (FORM_MODE === 'form' || FORM_MODE === 'no-cors') {
      headers['Content-Type'] = 'application/x-www-form-urlencoded;charset=UTF-8';
      opts.body = new URLSearchParams(payload).toString();
    } else {
      headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(payload);
    }
    if (FORM_MODE === 'no-cors') opts.mode = 'no-cors';

    var timer = null;
    if (typeof AbortController !== 'undefined') {
      var controller = new AbortController();
      opts.signal = controller.signal;
      timer = window.setTimeout(function () { controller.abort(); }, 15000);
    }

    return fetch(FORM_ENDPOINT, opts).then(function (res) {
      if (timer) window.clearTimeout(timer);
      if (FORM_MODE === 'no-cors') return { opaque: true };
      if (!res.ok) {
        var httpErr = new Error('Request failed with HTTP ' + res.status);
        httpErr.code = 'HTTP_' + res.status;
        throw httpErr;
      }
      return res.json().catch(function () { return {}; });
    }).catch(function (err) {
      if (timer) window.clearTimeout(timer);
      if (err && err.name === 'AbortError') {
        var timeoutErr = new Error('Request timed out');
        timeoutErr.code = 'TIMEOUT';
        throw timeoutErr;
      }
      if (!err.code) err.code = 'NETWORK';
      throw err;
    });
  }

  var MARK_CHECK = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5 9.5 18 20 6.5"/></svg>';
  var MARK_WARN = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.5v7"/><circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none"/></svg>';

  function showDone(payload, mode) {
    summary.innerHTML = '';    var rows = [
      ['소속', payload.affiliation],
      ['이름', payload.name],
      ['생년월일', payload.birthdate],
      ['핸드폰 뒷 4자리', '****-' + payload.phone_last4]
    ];
    rows.forEach(function (row) {
      var wrap = document.createElement('div');
      var dt = document.createElement('dt');
      var dd = document.createElement('dd');
      dt.textContent = row[0];
      dd.textContent = row[1];
      wrap.appendChild(dt);
      wrap.appendChild(dd);
      summary.appendChild(wrap);
    });

    var mark = modal.querySelector('.done__mark');
    if (mark) {
      mark.classList.toggle('done__mark--warn', mode === 'preview');
      mark.innerHTML = mode === 'preview' ? MARK_WARN : MARK_CHECK;
    }

    if (mode === 'preview') {
      doneTitle.textContent = '아직 접수되지 않았습니다';
      doneDesc.innerHTML = '이 페이지의 참석 신청 전송 주소가 아직 연결되지 않아<br><strong>입력하신 내용은 저장되지 않았습니다.</strong><br>아래 내용을 담당자에게 전달해 주세요.';
      copyBtn.hidden = false;
    } else {
      doneTitle.textContent = '참석 신청이 접수되었습니다';
      doneDesc.innerHTML = '확인 후 다시 연락드리겠습니다.<br>2026년의 마지막 밤에 뵙기를 기대하겠습니다.';
      copyBtn.hidden = true;
      form.reset();
    }

    viewForm.hidden = true;
    viewDone.hidden = false;
    sheet.scrollTop = 0;
    openSheet({ keepDone: true });
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', function () {
      var text = Array.prototype.map.call(summary.querySelectorAll('div'), function (row) {
        return row.querySelector('dt').textContent + ': ' + row.querySelector('dd').textContent;
      }).join('\n') + '\n2026 BILLBOARD KOREA NIGHT : COUNTDOWN — 참석 신청';

      var done = function () {
        copyBtn.textContent = '복사되었습니다';
        window.setTimeout(function () { copyBtn.textContent = '내용 복사'; }, 1800);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) { /* ignore */ }
        document.body.removeChild(ta);
        done();
      }
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    hideNotice();

    var payload = collect();
    /* honeypot: a filled trap field means a bot — show the normal result, send nothing */
    if (($('companyUrl') || {}).value) {
      showDone(payload, 'sent');
      return;
    }

    var firstBad = validate(payload);
    if (firstBad) {
      var input = INPUTS[firstBad];
      if (input) input.focus();
      return;
    }

    var body = {
      affiliation: payload.affiliation,
      name: payload.name,
      birthdate: payload.birthdate,
      phone_last4: payload.phone_last4,
      _event: '2026 BILLBOARD KOREA NIGHT : COUNTDOWN',
      _submitted_at: new Date().toISOString(),
      _page: window.location.href
    };

    setLoading(true);
    submitRsvp(body).then(function () {
      setLoading(false);
      showDone(payload, 'sent');
    }).catch(function (err) {
      setLoading(false);
      if (err.code === 'ENDPOINT_NOT_CONFIGURED') {
        showDone(payload, 'preview');
        return;
      }
      if (err.code === 'TIMEOUT') {
        showNotice('응답이 지연되어 신청을 보내지 못했습니다. 잠시 후 다시 시도해 주세요.');
      } else if (err.code === 'NETWORK') {
        showNotice('네트워크 연결을 확인한 뒤 다시 시도해 주세요.');
      } else {
        showNotice('신청을 보내지 못했습니다 (' + err.code + '). 잠시 후 다시 시도해 주세요.');
      }
    });
  });

  /* open the sheet straight away for kakao/sms deep links: ?rsvp=1 */
  if (/[?&]rsvp=1/.test(window.location.search)) openSheet();

  /* expose for debugging in the console */
  window.COUNTDOWN_INVITE = {
    config: { formEndpoint: FORM_ENDPOINT, formMode: FORM_MODE, eventStart: EVENT_START.toISOString() },
    submitRsvp: submitRsvp,
    openRsvp: openSheet
  };
})();
