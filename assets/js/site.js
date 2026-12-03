(function (global) {
  "use strict";

  var C = global.PORTFOLIO_COMMON;
  var app = document.getElementById("app");
  if (!app || !C) return;

  var TOGGLE_META = {
    impactToggle: "Impact stats",
    aboutToggle: "About",
    skillsToggle: "Skills",
    experienceToggle: "Experience",
    caseStudiesToggle: "Case studies",
    writingToggle: "Writing",
    projectsToggle: "Projects",
    learningLabToggle: "Learning lab",
    credentialsToggle: "Credentials",
    beyondCodeToggle: "Beyond code",
    contactToggle: "Contact",
    photoToggle: "Profile photo",
    cgpaToggle: "Education grades",
    openToFreelanceToggle: "Open to freelance",
    ridesToggle: "Motorbike rides",
    storiesToggle: "Stories"
  };

  var SKILL_ICONS = {
    "Backend": "server",
    "Frontend": "layers",
    "Data": "database",
    "Cloud & DevOps": "cloud",
    "Automation": "zap",
    "Testing & practices": "checkCircle"
  };

  var state = {
    navObserver: null,
    revealObserver: null,
    globalListenersBound: false
  };

  function padTwo(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function uiLabel(content, key, fallback) {
    var u = content && content.ui;
    return u && u[key] ? u[key] : fallback;
  }

  function prefersReducedMotion() {
    return Boolean(
      global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  function isCoreSkill(label, coreList) {
    if (!Array.isArray(coreList)) return false;
    var norm = String(label).trim();
    return coreList.some(function (core) {
      if (norm === core) return true;
      return norm.indexOf(core + " ") === 0 || norm.indexOf(core + "(") === 0;
    });
  }

  function renderChips(items, coreList) {
    var visible = C.visibleItems(
      (items || []).map(function (item) {
        return typeof item === "string" ? { label: item } : item;
      })
    );
    return (
      '<div class="chips">' +
      visible
        .map(function (entry) {
          var label = entry.label || entry.name || "";
          var cls = isCoreSkill(label, coreList) ? "chip chip-core" : "chip";
          return '<span class="' + cls + '">' + C.escapeHtml(label) + "</span>";
        })
        .join("") +
      "</div>"
    );
  }

  function renderSocialLinks(profile) {
    var items = [];
    if (profile.email) {
      items.push({
        label: "Email",
        href: "mailto:" + profile.email,
        icon: "mail",
        external: false
      });
    }
    if (profile.linkedin) {
      items.push({
        label: "LinkedIn",
        href: profile.linkedin,
        icon: "linkedin",
        external: true
      });
    }
    if (profile.github) {
      items.push({
        label: "GitHub",
        href: profile.github,
        icon: "github",
        external: true
      });
    }
    return items
      .map(function (item) {
        var attrs = item.external ? ' target="_blank" rel="noopener noreferrer"' : "";
        return (
          '<a class="icon-btn" href="' +
          C.escapeHtml(item.href) +
          '" aria-label="' +
          C.escapeHtml(item.label) +
          '" title="' +
          C.escapeHtml(item.label) +
          '"' +
          attrs +
          ">" +
          C.svgIcon(item.icon, "", 18) +
          "</a>"
        );
      })
      .join("");
  }

  function renderActionButton(href, icon, label, isExternal, variant) {
    var cls = variant === "primary" ? "btn btn-primary btn-sm" : "btn btn-secondary btn-sm";
    var attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : "";
    return (
      '<a class="' + cls + '" href="' + C.escapeHtml(href) + '"' + attrs + ">" +
      (icon ? C.svgIcon(icon, "", 15) : "") +
      "<span>" + C.escapeHtml(label) + "</span>" +
      "</a>"
    );
  }

  function getActiveSections(config, content) {
    var order = Array.isArray(config.sectionOrder) ? config.sectionOrder : [];
    var toggleMap = {
      about: "aboutToggle",
      skills: "skillsToggle",
      experience: "experienceToggle",
      caseStudies: "caseStudiesToggle",
      writing: "writingToggle",
      projects: "projectsToggle",
      credentials: "credentialsToggle",
      beyondCode: "beyondCodeToggle",
      contact: "contactToggle"
    };

    var navTitles = {
      about: "About",
      skills: "Skills",
      experience: "Experience",
      caseStudies: "Case studies",
      writing: "Writing",
      projects: "Projects",
      credentials: "Credentials",
      beyondCode: "Beyond code",
      contact: "Contact"
    };

    return order
      .filter(function (id) {
        var toggleKey = toggleMap[id];
        if (!toggleKey || !config[toggleKey]) return false;
        if (id === "writing") {
          var articles = content.writing ? C.visibleItems(content.writing.articles) : [];
          return articles.length > 0;
        }
        return Boolean(content[id]);
      })
      .map(function (id, index) {
        return {
          id: id,
          navLabel: (content[id] && content[id].title) || navTitles[id] || id,
          eyebrow: padTwo(index + 1) + ".",
          alt: index % 2 === 1
        };
      });
  }

  function renderHeader(profile, sections, content) {
    var navLinks = sections
      .map(function (sec) {
        return (
          '<a class="nav-link" href="#' +
          C.escapeHtml(sec.id) +
          '" data-nav-target="' +
          C.escapeHtml(sec.id) +
          '">' +
          C.escapeHtml(sec.navLabel) +
          "</a>"
        );
      })
      .join("");

    return (
      '<header class="site-header" id="site-header">' +
      '<div class="container header-inner">' +
      '<a class="brand" href="#top">' +
      '<span class="brand-mark" aria-hidden="true">' + C.escapeHtml(profile.initials || C.getInitials(profile.name)) + "</span>" +
      '<span class="brand-name">' + C.escapeHtml(profile.name) + "</span>" +
      "</a>" +
      '<nav class="nav-desktop" aria-label="Primary navigation">' +
      navLinks +
      "</nav>" +
      '<div class="header-actions">' +
      '<button type="button" class="icon-btn" id="theme-toggle" aria-label="Toggle theme"></button>' +
      '<a class="btn btn-primary btn-sm" href="resume.html">' +
      C.svgIcon("fileText", "", 16) +
      "<span>" + C.escapeHtml(uiLabel(content, "heroCtaResume", "Resume")) + "</span>" +
      "</a>" +
      '<button type="button" class="icon-btn menu-toggle" id="menu-toggle" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu">' +
      C.svgIcon("menu", "", 18) +
      "</button>" +
      "</div>" +
      "</div>" +
      '<div class="mobile-menu" id="mobile-menu">' +
      '<nav class="mobile-nav-list" aria-label="Mobile navigation">' +
      navLinks +
      "</nav>" +
      "</div>" +
      '<div class="scroll-progress" id="scroll-progress" aria-hidden="true"></div>' +
      "</header>"
    );
  }

  function renderHero(profile, config, firstWorkId, content) {
    var initials = C.escapeHtml(profile.initials || C.getInitials(profile.name));
    var showPhoto = Boolean(config.photoToggle && profile.photo);
    var mediaInner = showPhoto
      ? '<img id="hero-photo" src="' + C.escapeHtml(profile.photo) + '" alt="' + C.escapeHtml(profile.name) + '">' +
        '<span class="avatar-initials" id="hero-initials" hidden>' + initials + "</span>"
      : '<span class="avatar-initials">' + initials + "</span>";

    var freelanceBadge = config.openToFreelanceToggle
      ? '<span class="freelance-badge"><span class="freelance-dot" aria-hidden="true"></span>' +
        C.escapeHtml(uiLabel(content, "openToFreelanceBadge", "Open to freelance")) +
        "</span>"
      : "";

    var workHref = firstWorkId ? "#" + firstWorkId : "#projects";

    return (
      '<section class="hero" id="top">' +
      '<div class="hero-backdrop" aria-hidden="true">' +
      '<div class="hero-grid-lines"></div>' +
      '<div class="hero-glow hero-glow-a"></div>' +
      '<div class="hero-glow hero-glow-b"></div>' +
      "</div>" +
      '<div class="container hero-grid">' +
      "<div>" +
      '<p class="hero-eyebrow hero-stagger hero-stagger-1">' + C.escapeHtml(profile.eyebrow || "Hi, I am") + "</p>" +
      '<h1 class="hero-title hero-stagger hero-stagger-2">' + C.escapeHtml(profile.name) + "</h1>" +
      '<p class="hero-headline hero-stagger hero-stagger-3">' + C.escapeHtml(profile.headline) + "</p>" +
      '<div class="hero-meta hero-stagger hero-stagger-3">' +
      '<span class="hero-meta-item">' +
      C.svgIcon("briefcase", "", 17) +
      "<span>" + C.escapeHtml(profile.title) + " at " + C.escapeHtml(profile.employer) + "</span>" +
      "</span>" +
      '<span class="hero-meta-item">' +
      C.svgIcon("pin", "", 17) +
      "<span>" + C.escapeHtml(profile.location) + "</span>" +
      "</span>" +
      "</div>" +
      '<div class="hero-cta-row hero-stagger hero-stagger-4">' +
      '<a class="btn btn-primary" href="' + C.escapeHtml(workHref) + '">' +
      "<span>" + C.escapeHtml(uiLabel(content, "heroCtaWork", "View my work")) + "</span>" +
      C.svgIcon("arrowRight", "", 16) +
      "</a>" +
      '<a class="btn btn-secondary" href="resume.html">' + C.svgIcon("fileText", "", 16) + "<span>" + C.escapeHtml(uiLabel(content, "heroCtaResume", "Resume")) + "</span></a>" +
      '<a class="btn btn-secondary" href="#contact">' + C.escapeHtml(uiLabel(content, "heroCtaContact", "Contact")) + "</a>" +
      "</div>" +
      '<div class="hero-social-row hero-stagger hero-stagger-5">' +
      renderSocialLinks(profile) +
      "</div>" +
      "</div>" +
      '<div class="hero-media hero-stagger-media">' +
      '<div class="avatar-ring"><div class="avatar-frame">' + mediaInner + "</div></div>" +
      freelanceBadge +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function renderImpact(content, config) {
    if (!config.impactToggle) return "";
    var stats = C.visibleItems(content.impact);
    if (!stats.length) return "";
    var careerStart = content.profile.careerStart;

    return (
      '<div class="impact-band" aria-label="Career impact highlights">' +
      '<div class="container">' +
      '<div class="impact-grid">' +
      stats
        .map(function (stat) {
          return (
            '<div class="impact-card card-interactive" data-reveal>' +
            '<div class="impact-value">' + C.formatText(stat.value, careerStart) + "</div>" +
            '<div class="impact-label">' + C.formatText(stat.label, careerStart) + "</div>" +
            "</div>"
          );
        })
        .join("") +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function sectionWrapper(meta, innerHtml) {
    var cls = meta.alt ? "section section-alt" : "section";
    var subtitleHtml = meta.subtitle
      ? '<p class="section-subtitle">' + C.escapeHtml(meta.subtitle) + "</p>"
      : "";

    var headHtml = meta.hideHeader
      ? ""
      : '<div class="section-head" data-reveal>' +
        '<div class="section-eyebrow-row">' +
        '<span class="section-eyebrow">' + C.escapeHtml(meta.eyebrow) + "</span>" +
        '<span class="section-rule" aria-hidden="true"></span>' +
        "</div>" +
        '<h2 class="section-title">' + C.escapeHtml(meta.title) + "</h2>" +
        subtitleHtml +
        "</div>";

    return (
      '<section id="' + C.escapeHtml(meta.id) + '" class="' + cls + '">' +
      '<div class="container">' +
      headHtml +
      innerHtml +
      "</div>" +
      "</section>"
    );
  }

  function renderAbout(sec, content) {
    var about = content.about;
    var careerStart = content.profile.careerStart;
    var paragraphs = C.visibleTexts(about.paragraphs)
      .map(function (p) {
        return "<p>" + C.formatText(p, careerStart) + "</p>";
      })
      .join("");

    var aimingList = C.visibleTexts(about.aimingFor)
      .map(function (item) {
        return "<li>" + C.escapeHtml(item) + "</li>";
      })
      .join("");

    var aside =
      '<aside class="card card-interactive about-aside" data-reveal>' +
      '<div class="about-aside-block">' +
      '<h3 class="about-aside-label">' + C.escapeHtml(uiLabel(content, "aboutAimingLabel", "What I am aiming for")) + "</h3>" +
      '<ul class="about-aside-list">' + aimingList + "</ul>" +
      "</div>" +
      '<div class="about-aside-block">' +
      '<h3 class="about-aside-label">' + C.escapeHtml(uiLabel(content, "aboutGoalLabel", "Long-term goal")) + "</h3>" +
      '<p class="about-aside-value">' + C.escapeHtml(about.longTermGoal) + "</p>" +
      "</div>" +
      '<div class="about-aside-block">' +
      '<h3 class="about-aside-label">' + C.escapeHtml(uiLabel(content, "aboutStackLabel", "Core stack")) + "</h3>" +
      renderChips(about.coreStack, about.coreStack) +
      "</div>" +
      "</aside>";

    return sectionWrapper(
      { id: sec.id, eyebrow: sec.eyebrow, title: about.title || "About", subtitle: about.subtitle, alt: sec.alt },
      '<div class="about-grid"><div class="about-copy" data-reveal>' + paragraphs + "</div>" + aside + "</div>"
    );
  }

  function renderSkills(sec, content) {
    var skills = content.skills;
    var groups = C.visibleItems(skills.groups);
    var cards = groups
      .map(function (group) {
        var iconName = group.icon || SKILL_ICONS[group.name] || "code";
        return (
          '<article class="card card-interactive" data-reveal>' +
          '<div class="skill-group-head">' +
          '<span class="skill-group-icon" aria-hidden="true">' + C.svgIcon(iconName, "", 17) + "</span>" +
          '<h3 class="skill-group-title">' + C.escapeHtml(group.name) + "</h3>" +
          "</div>" +
          renderChips(group.items, skills.core) +
          "</article>"
        );
      })
      .join("");

    return sectionWrapper(
      { id: sec.id, eyebrow: sec.eyebrow, title: skills.title || "Skills", subtitle: skills.subtitle, alt: sec.alt },
      '<div class="skills-grid">' + cards + "</div>"
    );
  }

  function renderExperience(sec, content) {
    var exp = content.experience;
    var careerStart = content.profile.careerStart;
    var jobs = C.visibleItems(exp.jobs);

    var itemsHtml = jobs
      .map(function (job, idx) {
        var bullets = C.visibleTexts(job.bullets);
        var hasExtra = bullets.length > 4;
        var bulletsHtml = bullets
          .map(function (b, bIdx) {
            var cls = bIdx >= 4 ? ' class="exp-bullet-extra"' : "";
            return "<li" + cls + ">" + C.formatText(b, careerStart) + "</li>";
          })
          .join("");

        var dateRange = C.formatMonthYear(job.start) + " - " + C.formatMonthYear(job.end);
        var duration = C.formatDuration(job.start, job.end);
        var dotCls = !job.end || job.end === "Present" ? "timeline-dot timeline-dot-active" : "timeline-dot";
        var contextHtml = job.context
          ? '<p class="exp-context">' + C.escapeHtml(job.context) + "</p>"
          : "";
        var toggleBtn = hasExtra
          ? '<button type="button" class="btn btn-secondary btn-sm exp-toggle-btn" data-exp-toggle="' +
            idx +
            '" aria-expanded="false">' +
            C.escapeHtml(uiLabel(content, "expShowMore", "Show more")) +
            " (" +
            (bullets.length - 4) +
            ")</button>"
          : "";

        return (
          '<article class="timeline-item card card-interactive exp-card" data-exp-card="' + idx + '" data-reveal>' +
          '<span class="' + dotCls + '" aria-hidden="true"></span>' +
          '<div class="exp-header">' +
          "<div>" +
          '<h3 class="exp-role">' + C.escapeHtml(job.role) + "</h3>" +
          '<div class="exp-company">' +
          C.escapeHtml(job.company) +
          (job.city ? " · " + C.escapeHtml(job.city) : "") +
          "</div>" +
          "</div>" +
          '<div class="exp-dates">' +
          C.escapeHtml(dateRange) +
          (duration ? " · " + C.escapeHtml(duration) : "") +
          "</div>" +
          "</div>" +
          contextHtml +
          '<ul class="exp-bullets">' + bulletsHtml + "</ul>" +
          toggleBtn +
          renderChips(job.tech) +
          "</article>"
        );
      })
      .join("");

    return sectionWrapper(
      { id: sec.id, eyebrow: sec.eyebrow, title: exp.title || "Experience", subtitle: exp.subtitle, alt: sec.alt },
      '<div class="timeline">' + itemsHtml + "</div>"
    );
  }

  function renderCaseStudies(sec, content) {
    var cs = content.caseStudies;
    var items = C.visibleItems(cs.items);
    var cards = items
      .map(function (item, idx) {
        var linkHtml = item.articleUrl
          ? renderActionButton(item.articleUrl, "external", uiLabel(content, "caseArticleLabel", "Read the full story"), true)
          : "";

        return (
          '<article class="card card-interactive case-card" data-reveal>' +
          '<div class="case-top">' +
          '<span class="badge">' + C.escapeHtml(uiLabel(content, "caseStudyBadge", "Case study")) + "</span>" +
          '<span class="case-index">' + padTwo(idx + 1) + "</span>" +
          "</div>" +
          '<h3 class="case-title">' + C.escapeHtml(item.title) + "</h3>" +
          '<div><p class="case-block-label">' + C.escapeHtml(uiLabel(content, "caseProblemLabel", "Problem")) + '</p><p class="case-block-text">' + C.escapeHtml(item.problem) + "</p></div>" +
          '<div><p class="case-block-label">' + C.escapeHtml(uiLabel(content, "caseApproachLabel", "Approach")) + '</p><p class="case-block-text">' + C.escapeHtml(item.approach) + "</p></div>" +
          '<div class="case-result"><p class="case-block-label">' + C.escapeHtml(uiLabel(content, "caseResultLabel", "Result")) + '</p><p class="case-block-text">' + C.escapeHtml(item.result) + "</p></div>" +
          '<div class="case-footer">' +
          renderChips(item.tech) +
          (linkHtml ? "<div>" + linkHtml + "</div>" : "") +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    return sectionWrapper(
      { id: sec.id, eyebrow: sec.eyebrow, title: cs.title || "Case studies", subtitle: cs.subtitle, alt: sec.alt },
      '<div class="case-grid">' + cards + "</div>"
    );
  }

  function renderWriting(sec, content) {
    var w = content.writing;
    var articles = C.visibleItems(w.articles);
    if (!articles.length) return "";

    var cards = articles
      .map(function (art) {
        return (
          '<a class="card card-interactive writing-card" href="' +
          C.escapeHtml(art.url || "#") +
          '" target="_blank" rel="noopener noreferrer" data-reveal>' +
          '<div><span class="badge">' + C.escapeHtml(art.platform || "Article") + "</span></div>" +
          '<h3 class="case-title">' + C.escapeHtml(art.title) + "</h3>" +
          (art.date ? '<span class="writing-date">' + C.escapeHtml(art.date) + "</span>" : "") +
          "</a>"
        );
      })
      .join("");

    return sectionWrapper(
      { id: sec.id, eyebrow: sec.eyebrow, title: w.title || "Writing", subtitle: w.subtitle, alt: sec.alt },
      '<div class="writing-grid">' + cards + "</div>"
    );
  }

  function renderProjects(sec, content, config) {
    var proj = content.projects;
    var featured = C.visibleItems(proj.featured);

    var featuredHtml = featured
      .map(function (item) {
        var mediaInner = item.image
          ? '<img src="' + C.escapeHtml(item.image) + '" alt="' + C.escapeHtml(item.name) + '">'
          : '<div class="project-visual-badge">' +
            '<span class="project-visual-icon" aria-hidden="true">' + C.svgIcon("code", "", 22) + "</span>" +
            '<span class="project-initials">' + C.escapeHtml(C.getInitials(item.name)) + "</span>" +
            "</div>";

        var visibleHighlights = C.visibleTexts(item.highlights);
        var highlightsHtml = visibleHighlights.length
          ? '<ul class="project-highlights">' +
            visibleHighlights
              .map(function (h) {
                return "<li>" + C.escapeHtml(h) + "</li>";
              })
              .join("") +
            "</ul>"
          : "";

        var buttons = [];
        if (item.codeUrl) {
          buttons.push(renderActionButton(item.codeUrl, "code", uiLabel(content, "projectCodeLabel", "Code"), true));
        }
        if (item.apkUrl) {
          buttons.push(renderActionButton(item.apkUrl, "download", uiLabel(content, "projectApkLabel", "Download APK"), true));
        }
        if (item.demoUrl) {
          buttons.push(renderActionButton(item.demoUrl, "external", uiLabel(content, "projectDemoLabel", "Demo"), true));
        }
        if (item.videoUrl) {
          buttons.push(renderActionButton(item.videoUrl, "play", uiLabel(content, "projectVideoLabel", "Video"), true));
        }

        return (
          '<article class="card card-interactive project-card" data-reveal>' +
          '<div class="project-media"><div class="project-media-grid" aria-hidden="true"></div>' + mediaInner + "</div>" +
          '<div class="project-top">' +
          '<h3 class="project-title">' + C.escapeHtml(item.name) + "</h3>" +
          (item.status ? '<span class="badge">' + C.escapeHtml(item.status) + "</span>" : "") +
          "</div>" +
          '<p class="project-summary">' + C.escapeHtml(item.summary) + "</p>" +
          highlightsHtml +
          '<div class="project-footer">' +
          renderChips(item.tech) +
          (buttons.length ? '<div class="project-actions">' + buttons.join("") + "</div>" : "") +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    var labHtml = "";
    if (config.learningLabToggle) {
      var labItems = C.visibleItems(proj.learningLab);
      if (labItems.length) {
        var labCards = labItems
          .map(function (lab) {
            var href = lab.url || (proj.learningLabBaseUrl || "") + lab.name;
            return (
              '<a class="card card-interactive lab-card" href="' +
              C.escapeHtml(href) +
              '" target="_blank" rel="noopener noreferrer" data-reveal>' +
              '<div class="lab-card-head">' +
              '<span class="lab-name">' + C.escapeHtml(lab.name) + "</span>" +
              '<span class="lab-arrow" aria-hidden="true">' + C.svgIcon("external", "", 15) + "</span>" +
              "</div>" +
              '<p class="lab-desc">' + C.escapeHtml(lab.summary) + "</p>" +
              renderChips(lab.tech) +
              "</a>"
            );
          })
          .join("");

        var moreLink = proj.learningLabMoreUrl
          ? '<div class="lab-more" data-reveal>' +
            renderActionButton(proj.learningLabMoreUrl, "github", uiLabel(content, "learningLabMoreLabel", "More on GitHub"), true) +
            "</div>"
          : "";

        labHtml =
          '<div class="lab-block">' +
          '<h3 class="lab-title" data-reveal>' + C.escapeHtml(proj.learningLabTitle || "Learning lab") + "</h3>" +
          '<div class="lab-grid">' + labCards + "</div>" +
          moreLink +
          "</div>";
      }
    }

    return sectionWrapper(
      { id: sec.id, eyebrow: sec.eyebrow, title: proj.title || "Projects", subtitle: proj.subtitle, alt: sec.alt },
      '<div class="projects-grid">' + featuredHtml + "</div>" + labHtml
    );
  }

  function renderCredentials(sec, content, config) {
    var cred = content.credentials;

    var allCerts = C.visibleItems(cred.certifications);
    var sortedCerts = allCerts.filter(function (c) { return !c.inProgress; }).concat(
      allCerts.filter(function (c) { return Boolean(c.inProgress); })
    );

    var certsHtml = sortedCerts
      .map(function (cert) {
        var nameNode = cert.url
          ? '<a class="cred-name" href="' + C.escapeHtml(cert.url) + '" target="_blank" rel="noopener noreferrer">' + C.escapeHtml(cert.name) + "</a>"
          : '<span class="cred-name">' + C.escapeHtml(cert.name) + "</span>";
        var statusBadge = cert.inProgress
          ? '<span class="badge badge-muted"><span class="badge-dot" aria-hidden="true"></span>' +
            C.escapeHtml(uiLabel(content, "certInProgressBadge", "In progress")) +
            "</span>"
          : "";
        return (
          "<li>" +
          '<div class="cred-item-head">' + nameNode + statusBadge + "</div>" +
          '<div class="cred-meta">' + C.escapeHtml(cert.issuer) + "</div>" +
          "</li>"
        );
      })
      .join("");

    var achHtml = C.visibleItems(cred.achievements)
      .map(function (ach) {
        return (
          "<li>" +
          '<div class="cred-name">' + C.escapeHtml(ach.title) + "</div>" +
          '<div class="cred-meta">' + C.escapeHtml(ach.detail) + "</div>" +
          "</li>"
        );
      })
      .join("");

    var eduHtml = C.visibleItems(cred.education)
      .map(function (edu) {
        var metaParts = [edu.school, edu.period];
        if (config.cgpaToggle && edu.grade) {
          metaParts.push(edu.grade);
        }
        return (
          "<li>" +
          '<div class="cred-name">' + C.escapeHtml(edu.degree) + "</div>" +
          '<div class="cred-meta">' + C.escapeHtml(metaParts.filter(Boolean).join(" · ")) + "</div>" +
          "</li>"
        );
      })
      .join("");

    var visibleLangs = C.visibleTexts(cred.languages);
    var langsHtml = visibleLangs.length
      ? '<div class="cred-languages"><strong>' +
        C.escapeHtml(uiLabel(content, "languagesLabel", "Languages:")) +
        "</strong> " +
        C.escapeHtml(visibleLangs.join(", ")) +
        "</div>"
      : "";

    var grid =
      '<div class="credentials-grid">' +
      '<article class="card card-interactive" data-reveal>' +
      '<h3 class="cred-card-title">' + C.svgIcon("badgeCheck", "", 19) + "<span>" + C.escapeHtml(uiLabel(content, "certificationsTitle", "Certifications")) + "</span></h3>" +
      '<ul class="cred-list">' + certsHtml + "</ul>" +
      "</article>" +
      '<article class="card card-interactive" data-reveal>' +
      '<h3 class="cred-card-title">' + C.svgIcon("award", "", 19) + "<span>" + C.escapeHtml(uiLabel(content, "achievementsTitle", "Achievements")) + "</span></h3>" +
      '<ul class="cred-list">' + achHtml + "</ul>" +
      "</article>" +
      '<article class="card card-interactive" data-reveal>' +
      '<h3 class="cred-card-title">' + C.svgIcon("graduationCap", "", 19) + "<span>" + C.escapeHtml(uiLabel(content, "educationTitle", "Education")) + "</span></h3>" +
      '<ul class="cred-list">' + eduHtml + "</ul>" +
      langsHtml +
      "</article>" +
      "</div>";

    return sectionWrapper(
      { id: sec.id, eyebrow: sec.eyebrow, title: cred.title || "Credentials", subtitle: cred.subtitle, alt: sec.alt },
      grid
    );
  }

  function renderBeyondCode(sec, content, config) {
    var beyond = content.beyondCode;
    var hobbies = C.visibleItems(beyond.hobbies);
    var hobbyCards = hobbies
      .map(function (h) {
        return (
          '<article class="card card-interactive" data-reveal>' +
          '<span class="hobby-icon">' + C.svgIcon(h.icon || "sparkles", "", 20) + "</span>" +
          '<h3 class="hobby-title">' + C.escapeHtml(h.title) + "</h3>" +
          '<p class="hobby-desc">' + C.escapeHtml(h.description) + "</p>" +
          "</article>"
        );
      })
      .join("");

    var ridesHtml = "";
    if (config.ridesToggle) {
      var rides = C.visibleItems(beyond.rides);
      if (rides.length) {
        ridesHtml =
          '<div class="sub-collection">' +
          '<h3 class="sub-collection-title">' + C.escapeHtml(uiLabel(content, "ridesTitle", "Motorbike rides")) + "</h3>" +
          '<div class="rides-grid">' +
          rides
            .map(function (ride) {
              var ytId = C.escapeHtml(ride.youtubeId);
              var title = C.escapeHtml(ride.title || "Ride video");
              return (
                '<div class="card card-interactive" data-reveal>' +
                '<button type="button" class="ride-thumb-btn" data-youtube-id="' +
                ytId +
                '" data-youtube-title="' +
                title +
                '" aria-label="Play ' +
                title +
                '">' +
                '<img src="https://i.ytimg.com/vi/' +
                ytId +
                '/hqdefault.jpg" alt="' +
                title +
                '">' +
                '<span class="ride-play-pill">' +
                C.svgIcon("play", "", 36) +
                "</span>" +
                "</button>" +
                (ride.title ? '<p class="hobby-desc" style="margin-top:0.65rem;">' + title + "</p>" : "") +
                "</div>"
              );
            })
            .join("") +
          "</div></div>";
      }
    }

    var storiesHtml = "";
    if (config.storiesToggle) {
      var stories = C.visibleItems(beyond.stories);
      if (stories.length) {
        storiesHtml =
          '<div class="sub-collection">' +
          '<h3 class="sub-collection-title">' + C.escapeHtml(uiLabel(content, "storiesTitle", "Stories")) + "</h3>" +
          '<div class="writing-grid">' +
          stories
            .map(function (story) {
              return (
                '<a class="card card-interactive writing-card" href="' +
                C.escapeHtml(story.url) +
                '" target="_blank" rel="noopener noreferrer" data-reveal>' +
                '<div><span class="badge">' + C.escapeHtml(uiLabel(content, "storyBadge", "Wattpad")) + "</span></div>" +
                '<h4 class="case-title">' + C.escapeHtml(story.title) + "</h4>" +
                "</a>"
              );
            })
            .join("") +
          "</div></div>";
      }
    }

    return sectionWrapper(
      { id: sec.id, eyebrow: sec.eyebrow, title: beyond.title || "Beyond code", subtitle: beyond.subtitle, alt: sec.alt },
      '<div class="beyond-grid">' + hobbyCards + "</div>" + ridesHtml + storiesHtml
    );
  }

  function renderContact(sec, content, config) {
    var contact = content.contact;
    var profile = content.profile;
    var freelanceSentence =
      config.openToFreelanceToggle && contact.freelanceNote
        ? " " + contact.freelanceNote
        : "";

    var inner =
      '<div class="contact-box" data-reveal>' +
      '<span class="section-eyebrow" style="margin-bottom:0.65rem;">' + C.escapeHtml(contact.eyebrow || sec.eyebrow) + "</span>" +
      '<h2 class="section-title">' + C.escapeHtml(contact.title || "Let's talk") + "</h2>" +
      '<p class="contact-text">' + C.escapeHtml((contact.text || "") + freelanceSentence) + "</p>" +
      '<div class="contact-actions">' +
      '<a class="btn btn-primary" href="mailto:' + C.escapeHtml(profile.email) + '">' +
      C.svgIcon("mail", "", 17) +
      "<span>" + C.escapeHtml(uiLabel(content, "contactEmailBtn", "Email me")) + "</span></a>" +
      '<a class="btn btn-secondary" href="' +
      C.escapeHtml(profile.linkedin) +
      '" target="_blank" rel="noopener noreferrer">' +
      C.svgIcon("linkedin", "", 17) +
      "<span>" + C.escapeHtml(uiLabel(content, "contactLinkedinBtn", "Connect on LinkedIn")) + "</span></a>" +
      "</div>" +
      "</div>";

    return sectionWrapper({ id: sec.id, hideHeader: true, alt: sec.alt }, inner);
  }

  function renderFooter(content) {
    var year = new Date().getFullYear();
    var profile = content.profile;
    var builtWith = (content.footer && content.footer.builtWith) ||
      "Built with HTML, CSS and JavaScript - Hosted on GitHub Pages";
    var topLabel = uiLabel(content, "backToTopLabel", "Back to top");

    return (
      '<footer class="site-footer">' +
      '<div class="container footer-inner">' +
      "<div>" +
      '<p class="footer-copy">&copy; ' + year + " " + C.escapeHtml(profile.name) + "</p>" +
      '<p class="footer-sub">' + C.escapeHtml(builtWith) + "</p>" +
      "</div>" +
      '<div class="footer-right">' +
      '<div class="hero-social-row">' + renderSocialLinks(profile) + "</div>" +
      '<a class="btn btn-secondary btn-sm" href="#top" aria-label="' + C.escapeHtml(topLabel) + '">' +
      C.svgIcon("arrowUp", "", 15) +
      "<span>" + C.escapeHtml(topLabel) + "</span>" +
      "</a>" +
      "</div>" +
      "</div>" +
      "</footer>"
    );
  }

  function renderSwitchPanel(config, content) {
    if (!config.switchPanelToggle) return "";
    var rows = Object.keys(TOGGLE_META)
      .map(function (key) {
        var checked = config[key] ? " checked" : "";
        return (
          '<label class="switch-row">' +
          "<span>" + C.escapeHtml(TOGGLE_META[key]) + "</span>" +
          '<input type="checkbox" data-config-toggle="' + C.escapeHtml(key) + '"' + checked + ">" +
          "</label>"
        );
      })
      .join("");

    return (
      '<div class="switch-panel-wrap">' +
      '<div class="switch-panel" id="switch-panel" hidden>' +
      '<div class="switch-panel-head">' +
      '<h3 class="switch-panel-title">' + C.escapeHtml(uiLabel(content, "switchPanelTitle", "Owner toggle preview")) + "</h3>" +
      '<button type="button" class="icon-btn" id="switch-panel-close" aria-label="Close toggle panel">' +
      C.svgIcon("close", "", 16) +
      "</button>" +
      "</div>" +
      '<div class="switch-list">' + rows + "</div>" +
      "</div>" +
      '<button type="button" class="btn btn-primary btn-sm" id="switch-panel-open">' +
      C.svgIcon("sliders", "", 16) +
      "<span>" + C.escapeHtml(uiLabel(content, "switchPanelBtn", "Toggles")) + "</span>" +
      "</button>" +
      "</div>"
    );
  }

  function updateScrollDecor() {
    var header = document.getElementById("site-header");
    var bar = document.getElementById("scroll-progress");
    var scrollY = global.scrollY || global.pageYOffset || 0;

    if (header) {
      if (scrollY > 12) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    }

    if (bar) {
      var docHeight = document.documentElement.scrollHeight - global.innerHeight;
      var ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;
      bar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }
  }

  function closeMobileMenu() {
    var mobileMenu = document.getElementById("mobile-menu");
    var menuToggle = document.getElementById("menu-toggle");
    if (!mobileMenu || !menuToggle) return;
    mobileMenu.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.innerHTML = C.svgIcon("menu", "", 18);
  }

  function bindGlobalListenersOnce() {
    if (state.globalListenersBound) return;
    state.globalListenersBound = true;

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMobileMenu();
    });

    var ticking = false;
    global.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        global.requestAnimationFrame(function () {
          updateScrollDecor();
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  function setupObservers(sections) {
    if (state.navObserver) {
      state.navObserver.disconnect();
      state.navObserver = null;
    }
    if (state.revealObserver) {
      state.revealObserver.disconnect();
      state.revealObserver = null;
    }

    var navLinks = Array.prototype.slice.call(document.querySelectorAll("[data-nav-target]"));
    function setActiveNav(id) {
      navLinks.forEach(function (link) {
        if (link.getAttribute("data-nav-target") === id) {
          link.classList.add("active");
        } else {
          link.classList.remove("active");
        }
      });
    }

    if ("IntersectionObserver" in global && sections.length) {
      state.navObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              setActiveNav(entry.target.id);
            }
          });
        },
        { rootMargin: "-25% 0px -60% 0px", threshold: 0 }
      );
      sections.forEach(function (sec) {
        var el = document.getElementById(sec.id);
        if (el) state.navObserver.observe(el);
      });
    }

    var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
    if (!("IntersectionObserver" in global) || prefersReducedMotion()) {
      document.documentElement.classList.remove("js-reveal");
      revealEls.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    document.documentElement.classList.add("js-reveal");
    state.revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            state.revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );

    revealEls.forEach(function (el) {
      state.revealObserver.observe(el);
    });
  }

  function setupInteractions(config, sections, content) {
    C.bindThemeToggle(document.getElementById("theme-toggle"));
    bindGlobalListenersOnce();
    updateScrollDecor();
    setupObservers(sections);

    // Hero photo fallback to initials
    var heroPhoto = document.getElementById("hero-photo");
    var heroInitials = document.getElementById("hero-initials");
    if (heroPhoto && heroInitials) {
      var showInitialsFallback = function () {
        heroPhoto.hidden = true;
        heroInitials.hidden = false;
      };
      heroPhoto.addEventListener("error", showInitialsFallback);
      if (heroPhoto.complete && heroPhoto.naturalWidth === 0) {
        showInitialsFallback();
      }
    }

    // Mobile menu
    var menuToggle = document.getElementById("menu-toggle");
    var mobileMenu = document.getElementById("mobile-menu");
    if (menuToggle && mobileMenu) {
      menuToggle.addEventListener("click", function () {
        var isOpen = mobileMenu.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
        menuToggle.innerHTML = C.svgIcon(isOpen ? "close" : "menu", "", 18);
      });

      mobileMenu.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", closeMobileMenu);
      });
    }

    // Experience Show more / Show less
    document.querySelectorAll("[data-exp-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var idx = btn.getAttribute("data-exp-toggle");
        var card = document.querySelector('[data-exp-card="' + idx + '"]');
        if (!card) return;
        var expanded = card.classList.toggle("expanded");
        var extraCount = card.querySelectorAll(".exp-bullet-extra").length;
        btn.setAttribute("aria-expanded", expanded ? "true" : "false");
        btn.textContent = expanded
          ? uiLabel(content, "expShowLess", "Show less")
          : uiLabel(content, "expShowMore", "Show more") + " (" + extraCount + ")";
      });
    });

    // Subtle pointer spotlight on interactive cards
    if (!prefersReducedMotion()) {
      document.querySelectorAll(".card-interactive").forEach(function (card) {
        card.addEventListener("pointermove", function (e) {
          var rect = card.getBoundingClientRect();
          card.style.setProperty("--mx", (e.clientX - rect.left) + "px");
          card.style.setProperty("--my", (e.clientY - rect.top) + "px");
        });
      });
    }

    // Lazy YouTube-nocookie embed for rides
    document.querySelectorAll("[data-youtube-id]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-youtube-id");
        var title = btn.getAttribute("data-youtube-title") || "Ride video";
        var iframe = document.createElement("iframe");
        iframe.className = "ride-iframe";
        iframe.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?autoplay=1";
        iframe.title = title;
        iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        iframe.allowFullscreen = true;
        btn.replaceWith(iframe);
      });
    });

    // Owner switch panel
    var openBtn = document.getElementById("switch-panel-open");
    var closeBtn = document.getElementById("switch-panel-close");
    var panel = document.getElementById("switch-panel");
    if (openBtn && panel) {
      openBtn.addEventListener("click", function () {
        panel.hidden = !panel.hidden;
      });
    }
    if (closeBtn && panel) {
      closeBtn.addEventListener("click", function () {
        panel.hidden = true;
      });
    }
    document.querySelectorAll("[data-config-toggle]").forEach(function (input) {
      input.addEventListener("change", function () {
        var key = input.getAttribute("data-config-toggle");
        config[key] = input.checked;
        renderApp();
        var reopened = document.getElementById("switch-panel");
        if (reopened) reopened.hidden = false;
      });
    });
  }

  function renderApp() {
    var validation = C.validateSiteData();
    if (!validation.ok) {
      C.renderContentError(app, validation);
      return;
    }

    var config = global.SITE_CONFIG;
    var content = global.SITE_CONTENT;
    var sections = getActiveSections(config, content);

    var workCandidate = sections.find(function (s) {
      return s.id === "projects" || s.id === "caseStudies" || s.id === "experience";
    });
    var firstWorkId = workCandidate ? workCandidate.id : "";

    var renderers = {
      about: function (s) { return renderAbout(s, content); },
      skills: function (s) { return renderSkills(s, content); },
      experience: function (s) { return renderExperience(s, content); },
      caseStudies: function (s) { return renderCaseStudies(s, content); },
      writing: function (s) { return renderWriting(s, content); },
      projects: function (s) { return renderProjects(s, content, config); },
      credentials: function (s) { return renderCredentials(s, content, config); },
      beyondCode: function (s) { return renderBeyondCode(s, content, config); },
      contact: function (s) { return renderContact(s, content, config); }
    };

    var sectionsHtml = sections
      .map(function (sec) {
        return renderers[sec.id] ? renderers[sec.id](sec) : "";
      })
      .join("");

    app.innerHTML =
      renderHeader(content.profile, sections, content) +
      '<main id="main-content">' +
      renderHero(content.profile, config, firstWorkId, content) +
      renderImpact(content, config) +
      sectionsHtml +
      "</main>" +
      renderFooter(content) +
      renderSwitchPanel(config, content);

    setupInteractions(config, sections, content);
  }

  renderApp();
})(window);
