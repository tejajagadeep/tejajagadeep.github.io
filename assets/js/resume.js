(function (global) {
  "use strict";

  var C = global.PORTFOLIO_COMMON;
  var root = document.getElementById("resume-app");
  if (!root || !C) return;

  function shortUrl(url) {
    return String(url || "")
      .replace(/^https?:\/\/(www\.)?/, "")
      .replace(/\/$/, "");
  }

  function fitContactLine() {
    var line = document.getElementById("r-contact-line");
    if (!line) return;
    if (global.getComputedStyle(line).flexWrap === "wrap") {
      line.style.fontSize = "";
      return;
    }
    var size = 7.2;
    line.style.fontSize = size + "pt";
    while (line.scrollWidth > line.clientWidth - 6 && size > 5.0) {
      size = Math.round((size - 0.2) * 10) / 10;
      line.style.fontSize = size + "pt";
    }
  }

  function fitToOnePage() {
    var sheet = document.getElementById("resume-sheet");
    var contentEl = document.getElementById("resume-content");
    var isPrint = Boolean(global.matchMedia && global.matchMedia("print").matches);
    if (!sheet || !contentEl || (global.innerWidth <= 820 && !isPrint)) return;

    sheet.style.fontSize = "";
    sheet.style.lineHeight = "";
    contentEl.style.zoom = "";

    // Fit inside A4 printable height (297mm - 20mm top/bottom margins = 277mm, buffer for print font metrics)
    var pxPerMm = contentEl.getBoundingClientRect().width / 190;
    var maxContentHeight = 264 * pxPerMm;
    var size = parseFloat(global.getComputedStyle(sheet).fontSize) * 0.75 || 8.25;
    var lh = 1.28;

    while (contentEl.scrollHeight > maxContentHeight && size > 7.4) {
      size = Math.round((size - 0.2) * 10) / 10;
      lh = Math.max(1.2, Math.round((lh - 0.02) * 100) / 100);
      sheet.style.fontSize = size + "pt";
      sheet.style.lineHeight = String(lh);
    }

    if (contentEl.scrollHeight > maxContentHeight) {
      var scale = Math.max(0.84, Math.floor((maxContentHeight / contentEl.scrollHeight) * 1000) / 1000);
      contentEl.style.zoom = String(scale);
    }
  }

  function renderResume() {
    var validation = C.validateSiteData();
    if (!validation.ok) {
      root.innerHTML = '<div class="resume-stage"><div class="resume-sheet" id="error-sheet"></div></div>';
      C.renderContentError(document.getElementById("error-sheet"), validation);
      return;
    }

    var content = global.SITE_CONTENT;
    var config = global.SITE_CONFIG || {};
    var p = content.profile;
    var u = content.ui || {};
    var careerStart = p.careerStart;

    var downloadBtn = p.resumePdf
      ? '<a class="toolbar-btn" href="' +
        C.escapeHtml(p.resumePdf) +
        '" download>' +
        C.svgIcon("download", "", 15) +
        "<span>" + C.escapeHtml(u.resumeDownloadBtn || "Download PDF") + "</span></a>"
      : "";

    var toolbar =
      '<div class="resume-toolbar">' +
      '<div class="resume-toolbar-inner">' +
      '<a class="toolbar-btn" href="index.html">' +
      C.svgIcon("arrowLeft", "", 15) +
      "<span>" + C.escapeHtml(u.resumeBackBtn || "Back to site") + "</span></a>" +
      '<div class="toolbar-actions">' +
      downloadBtn +
      '<button type="button" class="toolbar-btn toolbar-btn-primary" id="print-resume-btn">' +
      C.svgIcon("printer", "", 15) +
      "<span>" + C.escapeHtml(u.resumePrintBtn || "Print / Save as PDF") + "</span></button>" +
      "</div>" +
      "</div>" +
      "</div>";

    var privateData = global.SITE_PRIVATE || {};
    var phone = privateData.resumePhone || "";
    var contactParts = [
      '<span class="r-contact-item">' + C.svgIcon("pin", "", 11) + "<span>" + C.escapeHtml(p.location) + "</span></span>"
    ];
    if (phone) {
      contactParts.push(
        '<a class="r-contact-item" href="tel:' + C.escapeHtml(phone.replace(/[^+\d]/g, "")) + '">' +
          C.svgIcon("phone", "", 11) +
          "<span>" + C.escapeHtml(phone) + "</span></a>"
      );
    }
    contactParts.push(
      '<a class="r-contact-item" href="mailto:' + C.escapeHtml(p.email) + '">' + C.svgIcon("mail", "", 11) + "<span>" + C.escapeHtml(p.email) + "</span></a>",
      '<a class="r-contact-item" href="' + C.escapeHtml(p.linkedin) + '" target="_blank" rel="noopener noreferrer">' + C.svgIcon("linkedin", "", 11) + "<span>" + C.escapeHtml(shortUrl(p.linkedin)) + "</span></a>",
      '<a class="r-contact-item" href="' + C.escapeHtml(p.github) + '" target="_blank" rel="noopener noreferrer">' + C.svgIcon("github", "", 11) + "<span>" + C.escapeHtml(shortUrl(p.github)) + "</span></a>",
      '<a class="r-contact-item" href="' + C.escapeHtml(p.website) + '" target="_blank" rel="noopener noreferrer">' + C.svgIcon("globe", "", 11) + "<span>" + C.escapeHtml(shortUrl(p.website)) + "</span></a>"
    );
    var contactItems = contactParts.join("");

    var headerHtml =
      '<header class="r-header">' +
      '<h1 class="r-name">' + C.escapeHtml(p.name) + "</h1>" +
      '<p class="r-role">' +
      C.escapeHtml(p.resumeRole || p.title) +
      " &middot; " +
      C.escapeHtml(p.resumeSpecialty || p.headline) +
      "</p>" +
      '<div class="r-contact-line" id="r-contact-line">' + contactItems + "</div>" +
      "</header>";

    var summaryHtml =
      '<section class="r-section">' +
      '<h2 class="r-heading">' + C.escapeHtml(u.resumeSummaryHeading || "Summary") + "</h2>" +
      '<p class="r-summary">' + C.formatText(p.resumeSummary, careerStart) + "</p>" +
      "</section>";

    var skillGroups = C.visibleItems(content.skills && content.skills.groups);
    var skillsHtml =
      '<section class="r-section">' +
      '<h2 class="r-heading">' + C.escapeHtml(u.resumeSkillsHeading || "Skills") + "</h2>" +
      '<div class="r-skills-list">' +
      skillGroups
        .map(function (g) {
          return (
            '<p class="r-skill-line"><span class="r-skill-label">' +
            C.escapeHtml(g.name) +
            ":</span> " +
            C.escapeHtml(C.visibleTexts(g.items).join(", ")) +
            "</p>"
          );
        })
        .join("") +
      "</div>" +
      "</section>";

    var jobs = C.visibleItems(content.experience && content.experience.jobs);
    var expHtml =
      '<section class="r-section">' +
      '<h2 class="r-heading">' + C.escapeHtml(u.resumeExperienceHeading || "Experience") + "</h2>" +
      jobs
        .map(function (job) {
          var dates = C.formatMonthYear(job.start) + " - " + C.formatMonthYear(job.end);
          var dur = C.formatDuration(job.start, job.end);
          var bullets = C.visibleTexts(job.bullets)
            .map(function (b) {
              return "<li>" + C.formatText(b, careerStart) + "</li>";
            })
            .join("");

          return (
            '<article class="r-job">' +
            '<div class="r-job-head">' +
            '<div><span class="r-job-title">' +
            C.escapeHtml(job.role) +
            '</span> <span class="r-job-company">&mdash; ' +
            C.escapeHtml(job.company) +
            (job.city ? ", " + C.escapeHtml(job.city) : "") +
            "</span></div>" +
            '<span class="r-job-dates">' +
            C.escapeHtml(dates) +
            (dur ? " (" + C.escapeHtml(dur) + ")" : "") +
            "</span>" +
            "</div>" +
            (job.context ? '<p class="r-job-context">' + C.escapeHtml(job.context) + "</p>" : "") +
            '<ul class="r-bullets">' + bullets + "</ul>" +
            "</article>"
          );
        })
        .join("") +
      "</section>";

    var resumeProjects = C.visibleItems(content.projects && content.projects.featured).filter(
      function (proj) {
        return proj.resumeInclude === true;
      }
    );
    var projectsHtml =
      '<section class="r-section">' +
      '<h2 class="r-heading">' + C.escapeHtml(u.resumeProjectsHeading || "Projects") + "</h2>" +
      '<div class="r-two-col">' +
      resumeProjects
        .map(function (proj) {
          var links = [];
          if (proj.codeUrl) {
            links.push(
              '<a class="r-inline-link" href="' +
                C.escapeHtml(proj.codeUrl) +
                '" target="_blank" rel="noopener noreferrer">' +
                C.svgIcon("github", "", 11) +
                "<span>" + C.escapeHtml(shortUrl(proj.codeUrl)) + "</span></a>"
            );
          }
          if (proj.demoUrl) {
            links.push(
              '<a class="r-inline-link" href="' +
                C.escapeHtml(proj.demoUrl) +
                '" target="_blank" rel="noopener noreferrer">' +
                C.svgIcon("external", "", 11) +
                "<span>" + C.escapeHtml(u.resumeDemoLabel || "Live demo") + "</span></a>"
            );
          } else if (proj.apkUrl) {
            links.push(
              '<a class="r-inline-link" href="' +
                C.escapeHtml(proj.apkUrl) +
                '" target="_blank" rel="noopener noreferrer">' +
                C.svgIcon("download", "", 11) +
                "<span>" + C.escapeHtml(u.resumeApkLabel || "Android APK") + "</span></a>"
            );
          }
          if (proj.videoUrl) {
            links.push(
              '<a class="r-inline-link" href="' +
                C.escapeHtml(proj.videoUrl) +
                '" target="_blank" rel="noopener noreferrer">' +
                C.svgIcon("play", "", 11) +
                "<span>" + C.escapeHtml(u.resumeVideoDemoLabel || "Video demo") + "</span></a>"
            );
          }
          return (
            "<article>" +
            '<h3 class="r-proj-title">' + C.escapeHtml(proj.name) + "</h3>" +
            '<p class="r-proj-desc">' + C.escapeHtml(proj.resumeSummary || proj.summary) + "</p>" +
            '<p class="r-proj-tech"><strong>' + C.escapeHtml(u.resumeTechLabel || "Tech:") + "</strong> " + C.escapeHtml(C.visibleTexts(proj.tech).join(", ")) + "</p>" +
            '<div class="r-proj-links">' + links.join("") + "</div>" +
            "</article>"
          );
        })
        .join("") +
      "</div>" +
      "</section>";

    var hiddenCerts = Array.isArray(privateData.hideCertifications)
      ? privateData.hideCertifications
      : [];
    var certs = C.visibleItems(content.credentials && content.credentials.certifications).filter(
      function (c) {
        return hiddenCerts.indexOf(c.name) === -1;
      }
    );
    var earnedCerts = certs.filter(function (c) { return !c.inProgress; });
    var inProgressCerts = certs.filter(function (c) { return Boolean(c.inProgress); });

    var certsCol =
      "<div>" +
      '<h2 class="r-heading">' + C.escapeHtml(u.resumeCertsHeading || "Certifications") + "</h2>" +
      '<ul class="r-list-compact">' +
      earnedCerts
        .map(function (c) {
          var nameHtml = c.url
            ? '<a class="r-cert-link" href="' + C.escapeHtml(c.url) + '" target="_blank" rel="noopener noreferrer"><strong>' + C.escapeHtml(c.name) + "</strong></a>"
            : "<strong>" + C.escapeHtml(c.name) + "</strong>";
          var yearSuffix = config.certYearsToggle && c.year
            ? " (" + C.escapeHtml(c.year) + ")"
            : "";
          return "<li>" + nameHtml + " &mdash; " + C.escapeHtml(c.issuer) + yearSuffix + "</li>";
        })
        .join("") +
      "</ul>" +
      (inProgressCerts.length
        ? '<p class="r-in-progress"><strong>' +
          C.escapeHtml(u.resumeInProgressLabel || "In progress:") +
          "</strong> " +
          C.escapeHtml(
            inProgressCerts
              .map(function (c) {
                var yearPart = config.certYearsToggle && c.year ? ", " + c.year : "";
                return c.name + " (" + c.issuer + yearPart + ")";
              })
              .join("; ")
          ) +
          "</p>"
        : "") +
      "</div>";

    var achLines = C.visibleTexts(content.credentials && content.credentials.resumeAchievements);
    var primaryEdu =
      content.credentials &&
      Array.isArray(content.credentials.education) &&
      content.credentials.education[0];
    var eduLine = primaryEdu
      ? primaryEdu.resumeLine || primaryEdu.degree + " - " + primaryEdu.school
      : "";
    var langs = C.visibleTexts(content.credentials && content.credentials.languages);

    var achEduCol =
      "<div>" +
      '<h2 class="r-heading">' + C.escapeHtml(u.resumeAchEduHeading || "Achievements & Education") + "</h2>" +
      '<ul class="r-list-compact">' +
      achLines
        .map(function (line) {
          return "<li>" + C.escapeHtml(line) + "</li>";
        })
        .join("") +
      (eduLine ? "<li>" + C.escapeHtml(eduLine) + "</li>" : "") +
      "</ul>" +
      (langs.length
        ? '<p class="r-languages"><strong>' + C.escapeHtml(u.languagesLabel || "Languages:") + "</strong> " + C.escapeHtml(langs.join(", ")) + "</p>"
        : "") +
      "</div>";

    var bottomHtml =
      '<section class="r-section">' +
      '<div class="r-two-col">' +
      certsCol +
      achEduCol +
      "</div>" +
      "</section>";

    root.innerHTML =
      toolbar +
      '<main class="resume-stage">' +
      '<div class="resume-sheet" id="resume-sheet">' +
      '<div class="resume-content" id="resume-content">' +
      headerHtml +
      summaryHtml +
      skillsHtml +
      expHtml +
      projectsHtml +
      bottomHtml +
      "</div>" +
      "</div>" +
      "</main>";

    var printBtn = document.getElementById("print-resume-btn");
    if (printBtn) {
      printBtn.addEventListener("click", function () {
        fitContactLine();
        fitToOnePage();
        global.print();
      });
    }

    fitContactLine();
    fitToOnePage();
    global.addEventListener("resize", function () {
      fitContactLine();
      fitToOnePage();
    });
    global.addEventListener("beforeprint", function () {
      fitContactLine();
      fitToOnePage();
    });
  }

  renderResume();
})(window);
