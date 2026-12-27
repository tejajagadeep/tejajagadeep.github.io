(function (global) {
  "use strict";

  var MONTHS = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function parseYearMonth(ym) {
    if (!ym || ym === "Present") return null;
    var parts = String(ym).split("-");
    var year = parseInt(parts[0], 10);
    if (isNaN(year)) return null;
    var month = parts.length > 1 ? parseInt(parts[1], 10) : 1;
    if (isNaN(month) || month < 1 || month > 12) month = 1;
    return { year: year, month: month, hasMonth: parts.length > 1 };
  }

  function calcYears(careerStart) {
    var parsed = parseYearMonth(careerStart);
    if (!parsed) return 0;
    var now = new Date();
    var years = now.getFullYear() - parsed.year;
    if (now.getMonth() + 1 < parsed.month) {
      years -= 1;
    }
    return Math.max(1, years);
  }

  function formatText(text, careerStart) {
    if (text === null || text === undefined) return "";
    var str = String(text);
    if (careerStart) {
      str = str.replace(/\{years\}/g, String(calcYears(careerStart)));
    }
    var escaped = escapeHtml(str);
    return escaped.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  }

  function visibleItems(list) {
    if (!Array.isArray(list)) return [];
    return list
      .map(function (item, idx) {
        return { item: item, idx: idx };
      })
      .filter(function (entry) {
        return entry.item !== null && entry.item !== undefined && entry.item.visible !== false;
      })
      .sort(function (a, b) {
        var ao = typeof a.item.order === "number" ? a.item.order : Infinity;
        var bo = typeof b.item.order === "number" ? b.item.order : Infinity;
        if (ao !== bo) return ao - bo;
        return a.idx - b.idx;
      })
      .map(function (entry) {
        return entry.item;
      });
  }

  function visibleTexts(list) {
    return visibleItems(list).map(function (entry) {
      if (typeof entry === "string") return entry;
      return entry.text || entry.label || entry.name || "";
    });
  }

  function formatMonthYear(ym) {
    if (!ym || ym === "Present") return "Present";
    var parsed = parseYearMonth(ym);
    if (!parsed) return escapeHtml(ym);
    if (!parsed.hasMonth) return String(parsed.year);
    return MONTHS[parsed.month - 1] + " " + parsed.year;
  }

  function formatDuration(startYm, endYm) {
    var start = parseYearMonth(startYm);
    if (!start) return "";
    var now = new Date();
    var end = endYm && endYm !== "Present"
      ? parseYearMonth(endYm)
      : { year: now.getFullYear(), month: now.getMonth() + 1 };
    if (!end) return "";

    var totalMonths = (end.year - start.year) * 12 + (end.month - start.month) + 1;
    if (totalMonths < 1) totalMonths = 1;

    var yrs = Math.floor(totalMonths / 12);
    var mos = totalMonths % 12;
    var parts = [];
    if (yrs > 0) parts.push(yrs + (yrs === 1 ? " yr" : " yrs"));
    if (mos > 0) parts.push(mos + (mos === 1 ? " mo" : " mos"));
    return parts.join(" ");
  }

  function getInitials(name) {
    if (!name) return "";
    var words = String(name).trim().split(/\s+/);
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  }

  var ICON_PATHS = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>',
    pin: '<path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    linkedin: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronUp: '<path d="m18 15-6-6-6 6"/>',
    fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
    printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
    arrowLeft: '<path d="m12 19-7-7 7-7M19 12H5"/>',
    arrowRight: '<path d="M5 12h14m-7-7 7 7-7 7"/>',
    film: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M7 4v16M17 4v16M2 12h20M2 8h5M2 16h5M17 8h5M17 16h5"/>',
    gamepad: '<line x1="6" y1="11" x2="10" y2="11"/><line x1="8" y1="9" x2="8" y2="13"/><line x1="15" y1="12" x2="15.01" y2="12"/><line x1="18" y1="10" x2="18.01" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/>',
    dumbbell: '<path d="M6.5 6.5h2v11h-2zM15.5 6.5h2v11h-2zM3.5 9h3v6h-3zM17.5 9h3v6h-3zM8.5 12h7"/>',
    bike: '<circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6a1 1 0 1 0 0-2 1 1 0 0 0 0 2zm-3 11.5V14l-3-3 4-3 2 3h3"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
    graduationCap: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
    badgeCheck: '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>',
    sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
    alertCircle: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
    arrowUp: '<path d="m18 15-6-6-6 6"/>',
    server: '<rect x="2" y="3" width="20" height="8" rx="2"/><rect x="2" y="13" width="20" height="8" rx="2"/><path d="M6 7h.01M6 17h.01"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    sparkles: '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    maximize: '<path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
    command: '<path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/>'
  };

  function svgIcon(name, className, size) {
    var path = ICON_PATHS[name] || "";
    var sz = size || 18;
    var cls = className ? ' class="' + escapeHtml(className) + '"' : "";
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + sz + '" height="' + sz + '"' +
      ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"' +
      ' stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"' + cls + ">" +
      path +
      "</svg>"
    );
  }

  function getPreferredTheme() {
    try {
      var saved = global.localStorage.getItem("theme");
      if (saved === "light") return "light";
    } catch (e) {
      // ignore storage errors
    }
    return "dark";
  }

  function applyTheme(theme) {
    var root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    var meta = document.getElementById("theme-color-meta");
    if (meta) {
      meta.setAttribute("content", theme === "dark" ? "#070C18" : "#F8FAFC");
    }
  }

  function updateThemeButton(btn) {
    if (!btn) return;
    var isDark = document.documentElement.classList.contains("dark");
    btn.innerHTML = svgIcon(isDark ? "sun" : "moon", "icon", 18);
    btn.setAttribute("aria-label", isDark ? "Switch to light theme" : "Switch to dark theme");
    btn.setAttribute("title", isDark ? "Switch to light theme" : "Switch to dark theme");
  }

  function bindThemeToggle(btn) {
    if (!btn) return;
    updateThemeButton(btn);
    btn.addEventListener("click", function () {
      var next = document.documentElement.classList.contains("dark") ? "light" : "dark";
      applyTheme(next);
      try {
        global.localStorage.setItem("theme", next);
      } catch (e) {
        // ignore storage errors
      }
      updateThemeButton(btn);
    });
  }

  function validateSiteData() {
    if (global.SITE_CONFIG_ERROR) {
      return { ok: false, file: "content/config.js", message: global.SITE_CONFIG_ERROR };
    }
    if (global.SITE_CONTENT_ERROR) {
      return { ok: false, file: "content/content.js", message: global.SITE_CONTENT_ERROR };
    }
    if (!global.SITE_CONFIG || typeof global.SITE_CONFIG !== "object") {
      return {
        ok: false,
        file: "content/config.js",
        message: "window.SITE_CONFIG is missing or invalid. Check content/config.js for syntax errors."
      };
    }
    if (!global.SITE_CONTENT || typeof global.SITE_CONTENT !== "object") {
      return {
        ok: false,
        file: "content/content.js",
        message: "window.SITE_CONTENT is missing or invalid. Check content/content.js for syntax errors."
      };
    }
    if (!global.SITE_CONTENT.profile || !global.SITE_CONTENT.profile.name) {
      return {
        ok: false,
        file: "content/content.js",
        message: "Required field profile.name is missing in content/content.js."
      };
    }
    return { ok: true };
  }

  function renderContentError(container, validation) {
    if (!container) return;
    container.innerHTML =
      '<div class="content-error" role="alert">' +
      '<div class="content-error-icon">' + svgIcon("alertCircle", "", 24) + "</div>" +
      '<div>' +
      "<h2>Content error</h2>" +
      "<p>Could not load portfolio data from <code>" + escapeHtml(validation.file) + "</code>.</p>" +
      '<p class="content-error-detail">' + escapeHtml(validation.message) + "</p>" +
      "</div>" +
      "</div>";
  }

  global.PORTFOLIO_COMMON = {
    escapeHtml: escapeHtml,
    calcYears: calcYears,
    formatText: formatText,
    visibleItems: visibleItems,
    visibleTexts: visibleTexts,
    formatMonthYear: formatMonthYear,
    formatDuration: formatDuration,
    getInitials: getInitials,
    svgIcon: svgIcon,
    getPreferredTheme: getPreferredTheme,
    applyTheme: applyTheme,
    bindThemeToggle: bindThemeToggle,
    validateSiteData: validateSiteData,
    renderContentError: renderContentError
  };
})(window);
