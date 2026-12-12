(function () {
  "use strict";

  var THEME_KEY = "pwd_theme_v1";
  var netReqCount = 0;
  var wipeTimerId = null;
  var wipeIntervalId = null;

  function $(id) {
    return document.getElementById(id);
  }

  function escHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function maskPassword(pw) {
    if (!pw) return "";
    if (pw.length <= 3) return "***";
    return pw.slice(0, 2) + "***" + pw.slice(-1);
  }

  function uiText(key, fallback) {
    var dict = window.PWD_UI || {};
    return typeof dict[key] === "string" && dict[key] ? dict[key] : fallback;
  }

  // --- Theme & Header Controls ---
  function getSavedTheme() {
    try {
      var saved = localStorage.getItem(THEME_KEY);
      if (saved === "dark" || saved === "day") return saved;
    } catch (_) {}
    return "day";
  }

  function applyTheme(theme) {
    var mode = theme === "dark" ? "dark" : "day";
    document.documentElement.setAttribute("data-theme", mode);
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch (_) {}

    var sunIcon = $("icon-sun") || $("sunIcon");
    var moonIcon = $("icon-moon") || $("moonIcon");
    if (sunIcon) sunIcon.toggleAttribute("hidden", mode === "day");
    if (moonIcon) moonIcon.toggleAttribute("hidden", mode === "dark");

    var themeBtn = $("theme-toggle") || $("themeBtn");
    if (themeBtn) {
      themeBtn.setAttribute(
        "aria-label",
        mode === "dark"
          ? uiText("themeLight", "Switch to day mode")
          : uiText("themeDark", "Switch to dark mode")
      );
    }
  }

  function initHeader() {
    applyTheme(getSavedTheme());

    var themeBtn = $("theme-toggle") || $("themeBtn");
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        var cur = document.documentElement.getAttribute("data-theme");
        applyTheme(cur === "dark" ? "day" : "dark");
      });
    }

    var langSel = $("lang-switcher") || $("langSelect");
    if (langSel) {
      langSel.addEventListener("change", function () {
        var code = langSel.value || "en";
        var target = code === "en" ? "/" : "/" + code + "/";
        if (window.location.pathname !== target) {
          window.location.href = target;
        }
      });
    }

    var navToggle = $("navToggle") || document.querySelector(".nav-toggle");
    var mainNav = $("mainNav") || document.querySelector(".nav-links, .main-nav");
    if (navToggle && mainNav) {
      navToggle.addEventListener("click", function () {
        var open = mainNav.classList.toggle("open");
        navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }
  }

  // --- Network Counter Badge ---
  function updateNetworkBadges(lastPrefix) {
    var badges = document.querySelectorAll(".privacy-badge, .network-badge, #network-badge");
    badges.forEach(function (badge) {
      badge.classList.toggle("has-net", netReqCount > 0);
      var labelEl = badge.querySelector("[data-net-text]") || badge.querySelector("span:last-child") || badge;
      if (netReqCount === 0) {
        labelEl.textContent = uiText("netZero", "0 Network Requests Sent");
      } else {
        var plural = netReqCount === 1 ? "Network Request Sent" : "Network Requests Sent";
        labelEl.textContent = netReqCount + " " + plural + (lastPrefix ? " (Prefix " + lastPrefix + ")" : "");
      }
    });
  }

  function trackNetworkCall(prefix) {
    netReqCount += 1;
    updateNetworkBadges(prefix);
  }

  // --- Clipboard Copy + Optional 15s Auto-Wipe ---
  function writeClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        fallbackCopy(text);
      });
    }
    fallbackCopy(text);
    return Promise.resolve();
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    } catch (_) {}
  }

  function copyWithAutoWipe(text, btnEl, wipeEnabled) {
    if (!text) return;
    if (wipeTimerId) { clearTimeout(wipeTimerId); wipeTimerId = null; }
    if (wipeIntervalId) { clearInterval(wipeIntervalId); wipeIntervalId = null; }

    var orig = btnEl ? (btnEl.getAttribute("data-orig-label") || btnEl.textContent) : "";
    if (btnEl && !btnEl.getAttribute("data-orig-label")) {
      btnEl.setAttribute("data-orig-label", orig);
    }

    writeClipboard(text).then(function () {
      if (!btnEl) return;
      if (!wipeEnabled) {
        btnEl.textContent = uiText("copied", "Copied!");
        setTimeout(function () { btnEl.textContent = orig; }, 1600);
        return;
      }
      var left = 15;
      btnEl.textContent = uiText("copied", "Copied!") + " (Wipe " + left + "s)";
      wipeIntervalId = setInterval(function () {
        left -= 1;
        if (left > 0) {
          btnEl.textContent = uiText("copied", "Copied!") + " (Wipe " + left + "s)";
        }
      }, 1000);
      wipeTimerId = setTimeout(function () {
        if (wipeIntervalId) { clearInterval(wipeIntervalId); wipeIntervalId = null; }
        writeClipboard("").then(function () {
          btnEl.textContent = uiText("clipboardWiped", "Clipboard Cleared");
          setTimeout(function () { btnEl.textContent = orig; }, 1600);
        });
      }, 15000);
    });
  }

  // --- Shared Matrix & Analysis Renderer ---
  function stateClassForTime(display) {
    if (display === "Centuries" || /year/i.test(display)) return "matrix-time-ok";
    if (/month|day/i.test(display)) return "matrix-time-warn";
    return "matrix-time-err";
  }

  function stateClassForScore(score) {
    if (score >= 3) return "ok";
    if (score === 2) return "warn";
    return "err";
  }

  function renderMatrixTable(tbodyEl, matrix) {
    if (!tbodyEl || !matrix) return;
    var html = "";
    for (var i = 0; i < matrix.length; i++) {
      var row = matrix[i];
      html += "<tr><td><strong>" + escHtml(row.label) + "</strong></td>";
      for (var c = 0; c < row.cells.length; c++) {
        var cell = row.cells[c];
        html += '<td class="' + stateClassForTime(cell.display) + '">' + escHtml(cell.display) + "</td>";
      }
      html += "</tr>";
    }
    tbodyEl.innerHTML = html;
  }

  function renderCheckerResult(pw, res) {
    var bar = $("strength-bar") || document.querySelector(".strength-bar");
    var orb = $("status-orb") || document.querySelector(".status-orb");
    var vTitle = $("verdict-title") || document.querySelector(".verdict-title");
    var vDetail = $("verdict-detail") || document.querySelector(".verdict-detail");

    var state = stateClassForScore(res.score);
    var widthPct = pw.length === 0 ? 0 : [18, 35, 58, 82, 100][res.score];

    if (bar) {
      bar.style.width = widthPct + "%";
      bar.className = "strength-bar" + (pw.length > 0 ? " score-" + res.score : "");
    }
    if (orb) {
      orb.className = "status-orb" + (pw.length > 0 ? " " + state : "");
    }
    if (vTitle) {
      vTitle.className = "verdict-title" + (pw.length > 0 ? " " + state : "");
      vTitle.textContent = pw.length === 0
        ? uiText("readyTitle", "Type or Generate a Password")
        : res.verdict + " (" + res.effectiveEntropy + " Effective Bits)";
    }
    if (vDetail) {
      if (pw.length === 0) {
        vDetail.textContent = uiText("readyDetail", "All strength math runs 100% locally in your browser.");
      } else if (res.warnings.length > 0) {
        vDetail.textContent = res.warnings[0];
      } else {
        vDetail.textContent = "No weak dictionary, keyboard, or date patterns found across " + res.length + " characters.";
      }
    }

    // Pill strip
    var pillSlow = $("pill-slow");
    var pillFast = $("pill-fast");
    var pillOnline = $("pill-online");
    var pillBits = $("pill-bits");
    if (pillSlow) {
      pillSlow.className = "crack-pill state-" + (pw.length ? state : "");
      pillSlow.innerHTML = "Slow KDF (Argon2/bcrypt): <strong>" + escHtml(res.crackTimes.offlineSlow) + "</strong>";
    }
    if (pillFast) {
      var fastState = res.crackTimes.offlineFast === "Centuries" || /year/i.test(res.crackTimes.offlineFast) ? "ok" : "err";
      pillFast.className = "crack-pill" + (pw.length ? " state-" + fastState : "");
      pillFast.innerHTML = "Fast GPU (MD5/SHA-1): <strong>" + escHtml(res.crackTimes.offlineFast) + "</strong>";
    }
    if (pillOnline) {
      pillOnline.innerHTML = "Online (100/hr): <strong>" + escHtml(res.crackTimes.onlineThrottled) + "</strong>";
    }
    if (pillBits) {
      pillBits.innerHTML = "Effective Bits: <strong>" + escHtml(res.effectiveEntropy) + "</strong>";
    }

    // KPI Cards
    if ($("kpi-eff-entropy")) $("kpi-eff-entropy").textContent = res.effectiveEntropy + " bits";
    if ($("kpi-theo-entropy")) $("kpi-theo-entropy").textContent = res.theoreticalEntropy + " bits";
    if ($("kpi-pool")) $("kpi-pool").textContent = String(res.poolSize);
    if ($("kpi-length")) $("kpi-length").textContent = res.length + " chars";
    if ($("kpi-guesses")) $("kpi-guesses").textContent = res.guesses.toLocaleString();
    if ($("kpi-charset-sub")) {
      var cb = res.charBreakdown;
      $("kpi-charset-sub").textContent =
        "a-z:" + cb.lower + " A-Z:" + cb.upper + " 0-9:" + cb.digits + " sym:" + cb.symbols + (cb.unicode ? " uni:" + cb.unicode : "");
    }

    // Pattern badges
    var pList = $("pattern-list");
    if (pList) {
      if (pw.length === 0) {
        pList.innerHTML = '<span class="pattern-chip">Waiting for input</span>';
      } else if (res.patterns.length === 0) {
        pList.innerHTML = '<span class="pattern-chip ok">High-Entropy Unpatterned</span>';
      } else {
        pList.innerHTML = res.patterns.map(function (p) {
          var cls = p === "passphrase-word" ? "ok" : (p === "date" || p === "repeat" ? "warn" : "err");
          return '<span class="pattern-chip ' + cls + '">' + escHtml(p) + "</span>";
        }).join("");
      }
    }

    // Plain-English Findings
    var fList = $("finding-list");
    if (fList) {
      var items = [];
      res.warnings.forEach(function (w) {
        items.push('<div class="finding-item sev-err"><div class="finding-head">Weakness Detected</div><div class="finding-detail">' + escHtml(w) + "</div></div>");
      });
      res.suggestions.forEach(function (s) {
        items.push('<div class="finding-item sev-info"><div class="finding-head">Recommendation</div><div class="finding-detail">' + escHtml(s) + "</div></div>");
      });
      if (pw.length > 0 && items.length === 0) {
        items.push('<div class="finding-item sev-ok"><div class="finding-head">Strong Structure</div><div class="finding-detail">No predictable dictionary, keyboard, sequence, or date weaknesses found.</div></div>');
      }
      fList.innerHTML = items.join("");
    }

    // NIST SP 800-63B Checklist
    var nistList = $("nist-list");
    if (nistList && res.nist) {
      nistList.innerHTML = res.nist.checks.map(function (chk) {
        var cls = chk.pass ? "pass" : "fail";
        var badge = chk.pass ? "PASS" : "FAIL";
        return '<li class="nist-item ' + cls + '"><div><strong>' + escHtml(chk.label) + '</strong><div class="finding-detail">' + escHtml(chk.detail) + '</div></div><span class="nist-badge ' + cls + '">' + badge + "</span></li>";
      }).join("");
    }

    renderMatrixTable($("crack-matrix-body"), res.matrix);
  }

  // --- Tabs ---
  function activateTab(tabName) {
    var btns = document.querySelectorAll("[data-pwd-tab]");
    var panels = document.querySelectorAll("[data-pwd-panel]");
    if (!btns.length || !panels.length) return;
    btns.forEach(function (b) {
      var active = b.getAttribute("data-pwd-tab") === tabName;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
    panels.forEach(function (p) {
      var show = p.getAttribute("data-pwd-panel") === tabName;
      p.toggleAttribute("hidden", !show);
    });
  }

  function initTabs() {
    var btns = document.querySelectorAll("[data-pwd-tab]");
    btns.forEach(function (btn) {
      btn.addEventListener("click", function () {
        activateTab(btn.getAttribute("data-pwd-tab"));
      });
    });
  }

  // --- Checker Workbench Wiring ---
  function initChecker() {
    var input = $("pwd-input");
    if (!input || !window.PwdEngine) return;

    function runAnalysis() {
      var pw = input.value || "";
      var res = window.PwdEngine.analyze(pw);
      renderCheckerResult(pw, res);
      var hibpBox = $("hibp-status");
      if (hibpBox && !pw) hibpBox.setAttribute("hidden", "");
    }

    input.addEventListener("input", runAnalysis);

    var eyeBtn = $("pwd-toggle-vis");
    if (eyeBtn) {
      eyeBtn.addEventListener("click", function () {
        var isPwd = input.getAttribute("type") === "password";
        input.setAttribute("type", isPwd ? "text" : "password");
        eyeBtn.setAttribute("aria-pressed", isPwd ? "true" : "false");
        eyeBtn.textContent = isPwd ? uiText("hide", "Hide") : uiText("show", "Show");
      });
    }

    var pasteBtn = $("pwd-paste-btn");
    if (pasteBtn && navigator.clipboard && navigator.clipboard.readText) {
      pasteBtn.addEventListener("click", function () {
        navigator.clipboard.readText().then(function (txt) {
          if (typeof txt === "string") {
            input.value = txt;
            runAnalysis();
          }
        }).catch(function () {});
      });
    }

    var clearBtn = $("pwd-clear-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        input.value = "";
        runAnalysis();
        input.focus();
      });
    }

    document.querySelectorAll("[data-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        input.value = btn.getAttribute("data-preset") || "";
        activateTab("checker");
        runAnalysis();
      });
    });

    // Opt-in HIBP inside Checker
    var hibpBtn = $("hibp-check-btn");
    var hibpStatus = $("hibp-status");
    if (hibpBtn && hibpStatus) {
      hibpBtn.addEventListener("click", function () {
        var pw = input.value || "";
        if (!pw) {
          hibpStatus.className = "hibp-status";
          hibpStatus.removeAttribute("hidden");
          hibpStatus.textContent = "Enter a password above first before running an opt-in breach check.";
          return;
        }
        hibpBtn.disabled = true;
        hibpStatus.className = "hibp-status";
        hibpStatus.removeAttribute("hidden");
        hibpStatus.textContent = "Hashing SHA-1 locally and querying 5-char prefix via HIBP k-anonymity...";
        window.PwdEngine.checkHibpPwned(pw, trackNetworkCall)
          .then(function (r) {
            hibpStatus.className = "hibp-status " + (r.pwned ? "err" : "ok");
            hibpStatus.textContent = r.pwned
              ? "BREACHED: Found " + r.count.toLocaleString() + " times in known data breaches (Prefix " + r.prefix + "). Change this password immediately."
              : "SAFE (0 Breaches Found): Hash prefix " + r.prefix + " returned zero matches in Have I Been Pwned.";
          })
          .catch(function (err) {
            hibpStatus.className = "hibp-status err";
            hibpStatus.textContent = "HIBP lookup failed (" + err.message + "). Local strength score remains active.";
          })
          .finally(function () {
            hibpBtn.disabled = false;
          });
      });
    }

    runAnalysis();
  }

  // --- Generator & Passphrase Wiring (Shared by Home Tabs + /password-generator/) ---
  function sendPasswordToChecker(val) {
    var input = $("pwd-input");
    if (input) {
      input.value = val;
      activateTab("checker");
      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      try { sessionStorage.setItem("pwd_transfer_v1", val); } catch (_) {}
      window.location.href = "/";
    }
  }

  function wireGeneratorControls(root) {
    if (!window.PwdEngine || !root) return;

    // Random Password Studio
    var lenSlider = root.querySelector("#gen-length");
    var lenVal = root.querySelector("#gen-length-val");
    var genOut = root.querySelector("#gen-output");
    var genBtn = root.querySelector("#gen-pwd-btn");
    var copyPwdBtn = root.querySelector("#gen-copy-btn");
    var sendPwdBtn = root.querySelector("#gen-send-btn");
    var wipePwdChk = root.querySelector("#gen-autowipe");

    function updateGenPwd() {
      if (!genOut) return;
      var len = lenSlider ? Number(lenSlider.value) : 16;
      if (lenVal) lenVal.textContent = String(len);
      var out = window.PwdEngine.generatePassword({
        length: len,
        upper: root.querySelector("#gen-upper") ? root.querySelector("#gen-upper").checked : true,
        lower: root.querySelector("#gen-lower") ? root.querySelector("#gen-lower").checked : true,
        digits: root.querySelector("#gen-digits") ? root.querySelector("#gen-digits").checked : true,
        symbols: root.querySelector("#gen-symbols") ? root.querySelector("#gen-symbols").checked : true,
        excludeAmbiguous: root.querySelector("#gen-ambiguous") ? root.querySelector("#gen-ambiguous").checked : false
      });
      genOut.textContent = out;
      var bitsEl = root.querySelector("#gen-bits");
      if (bitsEl) {
        var res = window.PwdEngine.analyze(out);
        bitsEl.textContent = res.effectiveEntropy + " bits (" + res.crackTimes.offlineSlow + ")";
      }
    }

    if (lenSlider) lenSlider.addEventListener("input", updateGenPwd);
    ["#gen-upper", "#gen-lower", "#gen-digits", "#gen-symbols", "#gen-ambiguous"].forEach(function (sel) {
      var el = root.querySelector(sel);
      if (el) el.addEventListener("change", updateGenPwd);
    });
    if (genBtn) genBtn.addEventListener("click", updateGenPwd);
    if (copyPwdBtn && genOut) {
      copyPwdBtn.addEventListener("click", function () {
        copyWithAutoWipe(genOut.textContent, copyPwdBtn, wipePwdChk ? wipePwdChk.checked : false);
      });
    }
    if (sendPwdBtn && genOut) {
      sendPwdBtn.addEventListener("click", function () {
        sendPasswordToChecker(genOut.textContent);
      });
    }
    if (genOut) updateGenPwd();

    // Passphrase Studio
    var ppWords = root.querySelector("#pp-words");
    var ppWordsVal = root.querySelector("#pp-words-val");
    var ppSep = root.querySelector("#pp-sep");
    var ppCap = root.querySelector("#pp-cap");
    var ppNum = root.querySelector("#pp-num");
    var ppOut = root.querySelector("#pp-output");
    var ppBtn = root.querySelector("#pp-gen-btn");
    var ppCopy = root.querySelector("#pp-copy-btn");
    var ppSend = root.querySelector("#pp-send-btn");
    var ppWipe = root.querySelector("#pp-autowipe");

    function updatePassphrase() {
      if (!ppOut) return;
      var wc = ppWords ? Number(ppWords.value) : 4;
      if (ppWordsVal) ppWordsVal.textContent = String(wc);
      var out = window.PwdEngine.generatePassphrase({
        words: wc,
        separator: ppSep ? ppSep.value : "-",
        capitalize: ppCap ? ppCap.checked : true,
        addNumber: ppNum ? ppNum.checked : false
      });
      ppOut.textContent = out;
      var ppBits = root.querySelector("#pp-bits");
      if (ppBits) {
        var r = window.PwdEngine.analyze(out);
        ppBits.textContent = r.effectiveEntropy + " bits (" + r.crackTimes.offlineSlow + ")";
      }
    }

    if (ppWords) ppWords.addEventListener("input", updatePassphrase);
    [ppSep, ppCap, ppNum].forEach(function (el) {
      if (el) el.addEventListener("change", updatePassphrase);
    });
    if (ppBtn) ppBtn.addEventListener("click", updatePassphrase);
    if (ppCopy && ppOut) {
      ppCopy.addEventListener("click", function () {
        copyWithAutoWipe(ppOut.textContent, ppCopy, ppWipe ? ppWipe.checked : false);
      });
    }
    if (ppSend && ppOut) {
      ppSend.addEventListener("click", function () {
        sendPasswordToChecker(ppOut.textContent);
      });
    }
    if (ppOut) updatePassphrase();

    // PIN Studio
    var pinLen = root.querySelector("#pin-length");
    var pinLenVal = root.querySelector("#pin-length-val");
    var pinAnti = root.querySelector("#pin-antiseq");
    var pinOut = root.querySelector("#pin-output");
    var pinBtn = root.querySelector("#pin-gen-btn");
    var pinCopy = root.querySelector("#pin-copy-btn");

    function updatePin() {
      if (!pinOut) return;
      var pl = pinLen ? Number(pinLen.value) : 6;
      if (pinLenVal) pinLenVal.textContent = String(pl);
      pinOut.textContent = window.PwdEngine.generatePin({
        length: pl,
        antiSequential: pinAnti ? pinAnti.checked : true
      });
    }
    if (pinLen) pinLen.addEventListener("input", updatePin);
    if (pinAnti) pinAnti.addEventListener("change", updatePin);
    if (pinBtn) pinBtn.addEventListener("click", updatePin);
    if (pinCopy && pinOut) {
      pinCopy.addEventListener("click", function () {
        copyWithAutoWipe(pinOut.textContent, pinCopy, false);
      });
    }
    if (pinOut) updatePin();
  }

  // --- Bulk Multi-line Local Auditor ---
  function initBulkAuditor() {
    var area = $("bulk-input");
    var runBtn = $("bulk-audit-btn");
    var sampleBtn = $("bulk-sample-btn");
    var clearBtn = $("bulk-clear-btn");
    var csvBtn = $("bulk-csv-btn");
    var tbody = $("bulk-results-body");
    var summary = $("bulk-summary");
    if (!area || !runBtn || !tbody || !window.PwdEngine) return;

    var lastRows = [];

    function runBulk() {
      var lines = area.value.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
      lastRows = [];
      if (!lines.length) {
        tbody.innerHTML = '<tr><td colspan="6">Enter one password per line to run a 100% local bulk audit.</td></tr>';
        if (summary) summary.textContent = "";
        return;
      }
      var weakCount = 0;
      var html = "";
      for (var i = 0; i < lines.length; i++) {
        var pw = lines[i];
        var res = window.PwdEngine.analyze(pw);
        if (res.score <= 1) weakCount++;
        var masked = maskPassword(pw);
        var patText = res.patterns.length ? res.patterns.join(", ") : "none";
        lastRows.push({
          idx: i + 1,
          masked: masked,
          length: res.length,
          score: res.score,
          verdict: res.verdict,
          bits: res.effectiveEntropy,
          slowCrack: res.crackTimes.offlineSlow,
          patterns: patText,
          nist: res.nist.compliant ? "PASS" : "FAIL"
        });
        var tCls = stateClassForTime(res.crackTimes.offlineSlow);
        var sCls = res.score >= 3 ? "badge-ok" : (res.score === 2 ? "badge-warn" : "badge-err");
        html += "<tr>" +
          "<td><code>" + escHtml(masked) + "</code></td>" +
          "<td>" + res.length + "</td>" +
          '<td><span class="badge ' + sCls + '">' + res.score + "/4 " + escHtml(res.verdict) + "</span></td>" +
          "<td>" + res.effectiveEntropy + " bits</td>" +
          '<td class="' + tCls + '">' + escHtml(res.crackTimes.offlineSlow) + "</td>" +
          "<td>" + escHtml(patText) + "</td>" +
          "</tr>";
      }
      tbody.innerHTML = html;
      if (summary) {
        summary.textContent = lines.length + " audited locally (0 network requests): " + weakCount + " weak/vulnerable, " + (lines.length - weakCount) + " fair/strong.";
      }
    }

    runBtn.addEventListener("click", runBulk);
    if (sampleBtn) {
      sampleBtn.addEventListener("click", function () {
        area.value = "password123\nqwerty2024!\nP@ssw0rd1!\ncorrect-horse-battery-staple";
        runBulk();
      });
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        area.value = "";
        runBulk();
      });
    }
    if (csvBtn) {
      csvBtn.addEventListener("click", function () {
        if (!lastRows.length) runBulk();
        if (!lastRows.length) return;
        var csv = "Index,Masked,Length,Score,Verdict,EffectiveBits,SlowCrackTime,Patterns,NIST\n" +
          lastRows.map(function (r) {
            return [r.idx, '"' + r.masked + '"', r.length, r.score, '"' + r.verdict + '"', r.bits, '"' + r.slowCrack + '"', '"' + r.patterns + '"', r.nist].join(",");
          }).join("\n");
        var blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = "local-password-audit.csv";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      });
    }
  }

  // --- Dedicated Split Page Mount Hooks ---
  function mountGeneratorPage() {
    var host = $("mount-password-generator") || document.querySelector('[data-pwd-mount="generator"]');
    if (!host) return;
    if (!host.querySelector("#gen-output")) {
      host.innerHTML =
        '<div class="workbench-toolbar"><strong>Cryptographic Password, Passphrase &amp; PIN Studio</strong>' +
        '<span class="privacy-badge"><span class="status-dot"></span><span data-net-text>0 Network Requests Sent</span></span></div>' +
        '<div class="forensic-panels">' +
        '<div class="forensic-box"><h3>Random Password</h3>' +
        '<div class="ctrl-box"><label for="gen-length">Length: <span id="gen-length-val">16</span></label>' +
        '<input id="gen-length" class="range-input" type="range" min="8" max="64" value="16"></div>' +
        '<div class="check-grid">' +
        '<label class="check-pill"><input id="gen-upper" type="checkbox" checked> A-Z</label>' +
        '<label class="check-pill"><input id="gen-lower" type="checkbox" checked> a-z</label>' +
        '<label class="check-pill"><input id="gen-digits" type="checkbox" checked> 0-9</label>' +
        '<label class="check-pill"><input id="gen-symbols" type="checkbox" checked> !@#$</label>' +
        '<label class="check-pill"><input id="gen-ambiguous" type="checkbox"> Exclude l/1/O/0</label>' +
        '<label class="check-pill"><input id="gen-autowipe" type="checkbox"> 15s Clipboard Wipe</label></div>' +
        '<div class="gen-output-box"><span id="gen-output" class="gen-output-val"></span><span id="gen-bits" class="badge"></span></div>' +
        '<div class="action-row" style="margin-top:10px">' +
        '<button id="gen-pwd-btn" type="button" class="btn btn-primary btn-sm">Generate New</button>' +
        '<button id="gen-copy-btn" type="button" class="btn btn-secondary btn-sm">Copy</button>' +
        '<button id="gen-send-btn" type="button" class="btn btn-ok btn-sm">Check Strength</button></div></div>' +
        '<div class="forensic-box"><h3>EFF-Style Word Passphrase</h3>' +
        '<div class="ctrl-grid">' +
        '<div class="ctrl-box"><label for="pp-words">Words: <span id="pp-words-val">4</span></label>' +
        '<input id="pp-words" class="range-input" type="range" min="3" max="10" value="4"></div>' +
        '<div class="ctrl-box"><label for="pp-sep">Separator</label>' +
        '<select id="pp-sep" class="select-input"><option value="-">Hyphen (-)</option><option value=".">Dot (.)</option><option value="_">Underscore (_)</option><option value=" ">Space</option></select></div></div>' +
        '<div class="check-grid">' +
        '<label class="check-pill"><input id="pp-cap" type="checkbox" checked> Capitalize</label>' +
        '<label class="check-pill"><input id="pp-num" type="checkbox"> Add Number</label>' +
        '<label class="check-pill"><input id="pp-autowipe" type="checkbox"> 15s Clipboard Wipe</label></div>' +
        '<div class="gen-output-box"><span id="pp-output" class="gen-output-val"></span><span id="pp-bits" class="badge"></span></div>' +
        '<div class="action-row" style="margin-top:10px">' +
        '<button id="pp-gen-btn" type="button" class="btn btn-primary btn-sm">Generate Passphrase</button>' +
        '<button id="pp-copy-btn" type="button" class="btn btn-secondary btn-sm">Copy</button>' +
        '<button id="pp-send-btn" type="button" class="btn btn-ok btn-sm">Check Strength</button></div>' +
        '<h3 style="margin-top:16px">Anti-Sequential PIN</h3>' +
        '<div class="ctrl-box"><label for="pin-length">Digits: <span id="pin-length-val">6</span></label>' +
        '<input id="pin-length" class="range-input" type="range" min="4" max="12" value="6"></div>' +
        '<div class="check-grid"><label class="check-pill"><input id="pin-antiseq" type="checkbox" checked> Anti-Sequential Guard</label></div>' +
        '<div class="gen-output-box"><span id="pin-output" class="gen-output-val"></span>' +
        '<div class="action-row"><button id="pin-gen-btn" type="button" class="btn btn-primary btn-sm">New PIN</button>' +
        '<button id="pin-copy-btn" type="button" class="btn btn-secondary btn-sm">Copy</button></div></div></div></div>';
    }
    wireGeneratorControls(host);
  }

  function mountEntropyCalculatorPage() {
    var host = $("mount-entropy-calculator") || document.querySelector('[data-pwd-mount="entropy"]');
    if (!host || !window.PwdEngine) return;
    if (!host.querySelector("#ent-input")) {
      host.innerHTML =
        '<div class="workbench-toolbar"><strong>Theoretical vs Effective Pattern Entropy + Custom Argon2id Estimator</strong>' +
        '<span class="privacy-badge"><span class="status-dot"></span><span data-net-text>0 Network Requests Sent</span></span></div>' +
        '<div class="pwd-input-wrap"><input id="ent-input" class="pwd-input" type="text" placeholder="Enter password or passphrase to compare pool vs pattern entropy..." autocomplete="off"></div>' +
        '<div class="kpi-grid">' +
        '<div class="kpi-card"><div class="kpi-label">Effective Pattern Entropy</div><div id="ent-eff" class="kpi-val">0 bits</div><div class="kpi-sub">log2(DP guesses)</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Theoretical Pool Entropy</div><div id="ent-theo" class="kpi-val">0 bits</div><div class="kpi-sub">L * log2(R)</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Character Pool (R)</div><div id="ent-pool" class="kpi-val">0</div><div id="ent-len" class="kpi-sub">0 chars</div></div>' +
        '<div class="kpi-card"><div class="kpi-label">Argon2id 1-GPU Rate</div><div id="argon-rate" class="kpi-val">2000 /s</div><div id="argon-vram" class="kpi-sub">Max 512 parallel</div></div></div>' +
        '<div class="ctrl-grid" style="margin-top:14px">' +
        '<div class="ctrl-box"><label for="argon-t">Argon2id Iterations (t): <span id="argon-t-val">3</span></label><input id="argon-t" class="range-input" type="range" min="1" max="20" value="3"></div>' +
        '<div class="ctrl-box"><label for="argon-m">Memory (m MiB): <span id="argon-m-val">64</span></label><input id="argon-m" class="range-input" type="range" min="8" max="1024" step="8" value="64"></div>' +
        '<div class="ctrl-box"><label for="argon-p">Parallelism (p): <span id="argon-p-val">1</span></label><input id="argon-p" class="range-input" type="range" min="1" max="16" value="1"></div></div>' +
        '<div class="table-wrap"><table><thead><tr><th>Attacker Tier</th><th>Guesses/Sec</th><th>Estimated Argon2id Crack Time</th></tr></thead><tbody id="argon-tbody"></tbody></table></div>';
    }

    var inp = host.querySelector("#ent-input");
    var tEl = host.querySelector("#argon-t");
    var mEl = host.querySelector("#argon-m");
    var pEl = host.querySelector("#argon-p");

    function updateEntropy() {
      var pw = inp ? inp.value : "";
      var res = window.PwdEngine.analyze(pw);
      var t = tEl ? Number(tEl.value) : 3;
      var m = mEl ? Number(mEl.value) : 64;
      var p = pEl ? Number(pEl.value) : 1;
      if (host.querySelector("#argon-t-val")) host.querySelector("#argon-t-val").textContent = String(t);
      if (host.querySelector("#argon-m-val")) host.querySelector("#argon-m-val").textContent = String(m);
      if (host.querySelector("#argon-p-val")) host.querySelector("#argon-p-val").textContent = String(p);

      if (host.querySelector("#ent-eff")) host.querySelector("#ent-eff").textContent = res.effectiveEntropy + " bits";
      if (host.querySelector("#ent-theo")) host.querySelector("#ent-theo").textContent = res.theoreticalEntropy + " bits";
      if (host.querySelector("#ent-pool")) host.querySelector("#ent-pool").textContent = String(res.poolSize);
      if (host.querySelector("#ent-len")) host.querySelector("#ent-len").textContent = res.length + " chars";

      var arg = window.PwdEngine.calculateArgon2id(Math.max(1, res.guesses), t, m, p);
      if (host.querySelector("#argon-rate")) host.querySelector("#argon-rate").textContent = arg.rate1Gpu + " /s";
      if (host.querySelector("#argon-vram")) host.querySelector("#argon-vram").textContent = "Max " + arg.maxParallelPerGpu + " parallel / 32GB GPU";
      var tb = host.querySelector("#argon-tbody");
      if (tb) {
        tb.innerHTML = arg.tiers.map(function (tr) {
          return "<tr><td><strong>" + escHtml(tr.tierLabel) + "</strong></td><td>" + tr.ratePerSec.toLocaleString() + "/s</td><td class=\"" + stateClassForTime(tr.display) + "\">" + escHtml(tr.display) + "</td></tr>";
        }).join("");
      }
    }

    if (inp) inp.addEventListener("input", updateEntropy);
    [tEl, mEl, pEl].forEach(function (el) { if (el) el.addEventListener("input", updateEntropy); });
    updateEntropy();
  }

  function mountLeakCheckPage() {
    var host = $("mount-leak-check") || document.querySelector('[data-pwd-mount="leak"]');
    if (!host || !window.PwdEngine) return;
    if (!host.querySelector("#leak-input")) {
      host.innerHTML =
        '<div class="workbench-toolbar"><strong>Opt-In SHA-1 K-Anonymity Leak Check &amp; Local Prefix Verifier</strong>' +
        '<span class="privacy-badge"><span class="status-dot"></span><span data-net-text>0 Network Requests Sent</span></span></div>' +
        '<div class="pwd-input-wrap"><input id="leak-input" class="pwd-input" type="password" placeholder="Type a password to preview its local SHA-1 prefix (0 requests sent)..." autocomplete="off">' +
        '<div class="pwd-input-actions"><button id="leak-vis-btn" type="button" class="pwd-eye-btn">Show</button></div></div>' +
        '<div class="hibp-box"><div class="hibp-row"><div><strong>Local SHA-1 5-Char Prefix: </strong><code id="leak-prefix-preview">--</code>' +
        '<div class="finding-detail">Full SHA-1 suffix stays inside your browser tab and is never transmitted.</div></div>' +
        '<button id="leak-run-btn" type="button" class="btn btn-primary">Check HIBP (Opt-In)</button></div>' +
        '<div id="leak-status" class="hibp-status" hidden></div></div>';
    }

    var inp = host.querySelector("#leak-input");
    var vis = host.querySelector("#leak-vis-btn");
    var pre = host.querySelector("#leak-prefix-preview");
    var btn = host.querySelector("#leak-run-btn");
    var status = host.querySelector("#leak-status");

    if (vis && inp) {
      vis.addEventListener("click", function () {
        var isP = inp.type === "password";
        inp.type = isP ? "text" : "password";
        vis.textContent = isP ? "Hide" : "Show";
      });
    }
    if (inp && pre) {
      inp.addEventListener("input", function () {
        if (!inp.value) { pre.textContent = "--"; return; }
        window.PwdEngine.inspectHibpPrefixLocal(inp.value).then(function (info) {
          pre.textContent = info.prefix + " (Suffix kept local: " + info.suffixPreview + ")";
        });
      });
    }
    if (btn && inp && status) {
      btn.addEventListener("click", function () {
        if (!inp.value) {
          status.className = "hibp-status";
          status.removeAttribute("hidden");
          status.textContent = "Enter a password first before running the opt-in k-anonymity lookup.";
          return;
        }
        btn.disabled = true;
        status.className = "hibp-status";
        status.removeAttribute("hidden");
        status.textContent = "Querying HIBP /range/ with 5-char SHA-1 prefix only...";
        window.PwdEngine.checkHibpPwned(inp.value, trackNetworkCall)
          .then(function (r) {
            status.className = "hibp-status " + (r.pwned ? "err" : "ok");
            status.textContent = r.pwned
              ? "EXPOSED: Appears " + r.count.toLocaleString() + " times in breach records (Prefix " + r.prefix + ")."
              : "CLEAR: Zero breach matches found for hash suffix under prefix " + r.prefix + ".";
          })
          .catch(function (err) {
            status.className = "hibp-status err";
            status.textContent = "Lookup failed: " + err.message;
          })
          .finally(function () { btn.disabled = false; });
      });
    }
  }

  // --- Contact Form ---
  function initContactForm() {
    var form = $("contact-form") || document.querySelector(".contact-form");
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = form.querySelector(".form-status") || $("contact-status");
      if (status) {
        status.removeAttribute("hidden");
        status.textContent = uiText("contactSent", "Thank you. Your message has been recorded locally for review.");
      }
      form.reset();
    });
  }

  function registerSW() {
    if ("serviceWorker" in navigator && window.location.protocol === "https:") {
      navigator.serviceWorker.register("/sw.js").catch(function () {});
    }
  }

  function initAll() {
    initHeader();
    updateNetworkBadges("");
    initTabs();
    initChecker();
    wireGeneratorControls(document);
    initBulkAuditor();
    mountGeneratorPage();
    mountEntropyCalculatorPage();
    mountLeakCheckPage();
    initContactForm();
    registerSW();

    // Handle generator -> checker redirect transfer if coming from /password-generator/
    try {
      var pending = sessionStorage.getItem("pwd_transfer_v1");
      if (pending && $("pwd-input")) {
        sessionStorage.removeItem("pwd_transfer_v1");
        $("pwd-input").value = pending;
        $("pwd-input").dispatchEvent(new Event("input", { bubbles: true }));
      }
    } catch (_) {}
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
