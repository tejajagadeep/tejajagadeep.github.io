(function (global) {
  "use strict";

  var C = global.PORTFOLIO_COMMON;
  var app = document.getElementById("app");
  if (!app || !C) return;

  var TOGGLE_META = {
    impactToggle: {
      label: "Impact stats",
      desc: "Shows the 6-card metrics band below the hero."
    },
    impactCountUpToggle: {
      label: "Impact count-up",
      desc: "Animates metric numbers counting up on scroll (respects reduced motion)."
    },
    heroRolesToggle: {
      label: "Hero aiming-for roles",
      desc: "Shows the cycling 'Aiming for >' target-roles line in the hero."
    },
    commandPaletteToggle: {
      label: "Command menu (Ctrl+K)",
      desc: "Enables the quick-search menu button in the header and Ctrl/Cmd+K shortcut."
    },
    copyEmailToggle: {
      label: "Copy email button",
      desc: "Shows the Copy email button in Contact and command menu with toast feedback."
    },
    aboutToggle: {
      label: "About",
      desc: "Shows the About section (bio and core strengths)."
    },
    skillsToggle: {
      label: "Skills",
      desc: "Shows the grouped Skills section."
    },
    experienceToggle: {
      label: "Experience",
      desc: "Shows the Experience career timeline and expandable bullets."
    },
    caseStudiesToggle: {
      label: "Case studies",
      desc: "Shows the architecture deep-dive Case studies section."
    },
    caseVisualsToggle: {
      label: "Case study visuals",
      desc: "Shows before/after bars and flow diagrams inside each case study."
    },
    writingToggle: {
      label: "Writing",
      desc: "Shows the Writing articles/notes placeholder section."
    },
    projectsToggle: {
      label: "Projects",
      desc: "Shows the featured Projects section."
    },
    projectImagesToggle: {
      label: "Project screenshots",
      desc: "Uses real screenshots with lightbox preview on featured project cards."
    },
    learningLabToggle: {
      label: "Learning lab",
      desc: "Shows secondary Learning Lab cards inside Projects."
    },
    credentialsToggle: {
      label: "Credentials",
      desc: "Shows Certifications, Achievements, Education, and Languages."
    },
    certImagesToggle: {
      label: "Certificate previews",
      desc: "Shows View certificate lightbox buttons when a certificate has an image."
    },
    certYearsToggle: {
      label: "Certification years",
      desc: "Displays earned years on certifications (site and resume)."
    },
    beyondCodeToggle: {
      label: "Beyond code",
      desc: "Shows the Beyond code section."
    },
    contactToggle: {
      label: "Contact",
      desc: "Shows the Contact section and links."
    },
    photoToggle: {
      label: "Profile photo",
      desc: "Shows your hero portrait photo (falls back to initials when off)."
    },
    socialImageToggle: {
      label: "Social preview & Person image",
      desc: "Injects og:image, twitter:image, and JSON-LD Person.image meta tags."
    },
    cgpaToggle: {
      label: "Education grades",
      desc: "Displays academic grades/CGPA on Education entries."
    },
    openToFreelanceToggle: {
      label: "Open to freelance",
      desc: "Shows the freelance badge in Hero and availability note in Contact."
    },
    ridesToggle: {
      label: "Motorbike rides",
      desc: "Shows the motorbike rides strip inside Beyond code."
    },
    storiesToggle: {
      label: "Stories",
      desc: "Shows the personal stories strip inside Beyond code."
    }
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
    countObserver: null,
    waveObserver: null,
    waveRafId: null,
    countRafIds: [],
    roleTimerId: null,
    toastTimerId: null,
    cmdOpen: false,
    cmdAllItems: [],
    cmdFiltered: [],
    cmdActiveIdx: 0,
    cmdLastFocus: null,
    cmdContext: null,
    lightboxOpen: false,
    lightboxLastFocus: null,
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

  function renderHeader(profile, sections, content, config) {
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

    var cmdBtn = config.commandPaletteToggle
      ? '<button type="button" class="cmd-trigger" id="cmd-open-btn" aria-haspopup="dialog" aria-controls="cmd-overlay" aria-keyshortcuts="Control+K Meta+K" aria-label="' +
        C.escapeHtml(uiLabel(content, "cmdTitle", "Command menu")) +
        ' (Ctrl+K)" title="' +
        C.escapeHtml(uiLabel(content, "cmdTitle", "Command menu")) +
        ' (Ctrl+K)">' +
        C.svgIcon("search", "", 15) +
        '<kbd class="cmd-kbd">Ctrl K</kbd>' +
        "</button>"
      : "";

    return (
      '<header class="site-header" id="site-header">' +
      '<div class="container header-inner">' +
      '<a class="brand" href="#top">' +
      '<span class="brand-mark" aria-hidden="true">' + C.escapeHtml(profile.initials || C.getInitials(profile.name)) + "</span>" +
      '<span class="brand-name">' + C.escapeHtml(profile.name) + "</span>" +
      "</a>" +
      '<nav class="nav-desktop" id="nav-desktop" aria-label="Primary navigation">' +
      '<span class="nav-indicator" id="nav-indicator" aria-hidden="true"></span>' +
      navLinks +
      "</nav>" +
      '<div class="header-actions">' +
      cmdBtn +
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
      "</header>"
    );
  }

  function renderHero(profile, config, firstWorkId, content) {
    var initials = C.escapeHtml(profile.initials || C.getInitials(profile.name));
    var showPhoto = Boolean(config.photoToggle && profile.photo);
    var mediaInner = showPhoto
      ? '<img id="hero-photo" src="' + C.escapeHtml(profile.photo) + '" alt="' + C.escapeHtml(profile.name) + '" width="758" height="758" decoding="async" fetchpriority="high">' +
        '<span class="avatar-initials" id="hero-initials" hidden>' + initials + "</span>"
      : '<span class="avatar-initials">' + initials + "</span>";

    var freelanceBadge = config.openToFreelanceToggle
      ? '<span class="freelance-badge"><span class="freelance-dot" aria-hidden="true"></span>' +
        C.escapeHtml(uiLabel(content, "openToFreelanceBadge", "Open to freelance")) +
        "</span>"
      : "";

    var roles = C.visibleTexts(content.about && content.about.aimingFor);
    var rolesHtml = config.heroRolesToggle && roles.length
      ? '<p class="hero-roles hero-stagger hero-stagger-3" aria-label="' +
        C.escapeHtml(uiLabel(content, "heroAimingLabel", "Aiming for >") + " " + roles.join(", ")) +
        '">' +
        '<span class="hero-roles-prefix">' + C.escapeHtml(uiLabel(content, "heroAimingLabel", "Aiming for >")) + "</span>" +
        '<span class="hero-roles-value">' +
        '<span id="hero-roles-text" aria-hidden="true">' +
        C.escapeHtml(prefersReducedMotion() ? roles.join(" · ") : roles[0]) +
        "</span>" +
        (prefersReducedMotion() ? "" : '<span class="hero-roles-cursor" id="hero-roles-cursor" aria-hidden="true">|</span>') +
        "</span>" +
        "</p>"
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
      '<div class="card card-interactive hero-copy-card">' +
      '<div class="hero-copy">' +
      '<p class="hero-eyebrow hero-stagger hero-stagger-1">' + C.escapeHtml(profile.eyebrow || "Hi, I am") + "</p>" +
      '<h1 class="hero-title hero-stagger hero-stagger-2">' + C.escapeHtml(profile.name) + "</h1>" +
      '<p class="hero-headline hero-stagger hero-stagger-3">' + C.escapeHtml(profile.headline) + "</p>" +
      rolesHtml +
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
      "</div>" +
      '<div class="card card-interactive hero-visual-card hero-stagger-media" id="hero-visual-card">' +
      '<canvas class="bento-wave-canvas" id="hero-wave-canvas" aria-hidden="true"></canvas>' +
      '<svg class="hero-sparkle" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2L14.2 9.8L22 12L14.2 14.2L12 22L9.8 14.2L2 12L9.8 9.8Z" fill="currentColor"/></svg>' +
      '<div class="hero-media">' +
      '<div class="avatar-ring"><div class="avatar-frame">' + mediaInner + "</div></div>" +
      freelanceBadge +
      "</div>" +
      "</div>" +
      "</div>" +
      "</section>"
    );
  }

  function impactVisualDecor(idx) {
    if (idx === 0) {
      return (
        '<svg class="impact-spark-svg" viewBox="0 0 180 42" fill="none" aria-hidden="true">' +
        '<path d="M4 34C28 34 38 20 62 24C86 28 102 10 128 14C148 17 160 8 174 5" stroke="url(#bentoWaveGrad)" stroke-width="2.4" stroke-linecap="round"/>' +
        '<path d="M4 34C28 34 38 20 62 24C86 28 102 10 128 14C148 17 160 8 174 5V42H4Z" fill="url(#bentoAreaGrad)" opacity="0.22"/>' +
        '<circle cx="174" cy="5" r="3" fill="#22D3EE"/>' +
        '<defs>' +
        '<linearGradient id="bentoWaveGrad" x1="4" y1="34" x2="174" y2="5" gradientUnits="userSpaceOnUse"><stop stop-color="#818CF8"/><stop offset="1" stop-color="#22D3EE"/></linearGradient>' +
        '<linearGradient id="bentoAreaGrad" x1="89" y1="5" x2="89" y2="42" gradientUnits="userSpaceOnUse"><stop stop-color="#22D3EE"/><stop offset="1" stop-color="#22D3EE" stop-opacity="0"/></linearGradient>' +
        "</defs></svg>"
      );
    }
    if (idx === 1) {
      return (
        '<svg class="impact-drop-svg" viewBox="0 0 220 38" fill="none" aria-hidden="true">' +
        '<path d="M4 10H214" stroke="currentColor" stroke-opacity="0.18" stroke-width="1.5" stroke-dasharray="4 4"/>' +
        '<path d="M4 10C48 10 74 30 126 31C162 32 188 32 214 32" stroke="url(#bentoDropGrad)" stroke-width="2.5" stroke-linecap="round"/>' +
        '<path d="M4 10C48 10 74 30 126 31C162 32 188 32 214 32V38H4Z" fill="url(#bentoDropFill)" opacity="0.2"/>' +
        '<circle cx="214" cy="32" r="3" fill="#22D3EE"/>' +
        '<defs>' +
        '<linearGradient id="bentoDropGrad" x1="4" y1="10" x2="214" y2="32" gradientUnits="userSpaceOnUse"><stop stop-color="#818CF8"/><stop offset="1" stop-color="#22D3EE"/></linearGradient>' +
        '<linearGradient id="bentoDropFill" x1="109" y1="10" x2="109" y2="38" gradientUnits="userSpaceOnUse"><stop stop-color="#22D3EE"/><stop offset="1" stop-color="#22D3EE" stop-opacity="0"/></linearGradient>' +
        "</defs></svg>"
      );
    }
    if (idx === 2) {
      return (
        '<svg class="impact-ring-svg" viewBox="0 0 48 48" fill="none" aria-hidden="true">' +
        '<circle cx="24" cy="24" r="19" stroke="currentColor" stroke-opacity="0.16" stroke-width="4.5"/>' +
        '<circle cx="24" cy="24" r="19" stroke="url(#bentoRingGrad)" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="104 120" transform="rotate(-90 24 24)"/>' +
        '<defs><linearGradient id="bentoRingGrad" x1="5" y1="5" x2="43" y2="43" gradientUnits="userSpaceOnUse"><stop stop-color="#22D3EE"/><stop offset="1" stop-color="#818CF8"/></linearGradient></defs>' +
        "</svg>"
      );
    }
    if (idx === 5) {
      return (
        '<svg class="impact-bars-svg" viewBox="0 0 140 28" fill="none" aria-hidden="true">' +
        '<rect x="2" y="18" width="12" height="8" rx="3" fill="currentColor" fill-opacity="0.22"/>' +
        '<rect x="22" y="14" width="12" height="12" rx="3" fill="currentColor" fill-opacity="0.32"/>' +
        '<rect x="42" y="16" width="12" height="10" rx="3" fill="currentColor" fill-opacity="0.28"/>' +
        '<rect x="62" y="9" width="12" height="17" rx="3" fill="currentColor" fill-opacity="0.45"/>' +
        '<rect x="82" y="11" width="12" height="15" rx="3" fill="currentColor" fill-opacity="0.55"/>' +
        '<rect x="102" y="5" width="12" height="21" rx="3" fill="#818CF8" fill-opacity="0.72"/>' +
        '<rect x="122" y="2" width="12" height="24" rx="3" fill="#22D3EE" fill-opacity="0.9"/>' +
        "</svg>"
      );
    }
    return "";
  }

  function renderImpact(content, config) {
    if (!config.impactToggle) return "";
    var stats = C.visibleItems(content.impact);
    if (!stats.length) return "";
    var careerStart = content.profile.careerStart;
    var yearsStr = String(C.calcYears(careerStart));

    return (
      '<section class="impact-band" aria-label="' + C.escapeHtml(uiLabel(content, "impactRegionLabel", "Career impact highlights")) + '">' +
      '<div class="container">' +
      '<div class="impact-grid">' +
      stats
        .map(function (stat, idx) {
          var rawText = String(stat.value || "").replace(/\{years\}/g, yearsStr);
          var decor = impactVisualDecor(idx);
          var variantCls = idx === 1 ? " impact-card-featured" : idx === 2 ? " impact-card-ring" : "";
          return (
            '<div class="impact-card card-interactive card-tilt' + variantCls + '" data-reveal>' +
            (idx === 2 ? '<div class="impact-ring-head">' + decor + "</div>" : "") +
            '<div class="impact-value" data-count-target="' + C.escapeHtml(rawText) + '">' +
            C.formatText(stat.value, careerStart) +
            "</div>" +
            '<div class="impact-label">' + C.formatText(stat.label, careerStart) + "</div>" +
            (idx !== 2 && decor ? '<div class="impact-decor">' + decor + "</div>" : "") +
            "</div>"
          );
        })
        .join("") +
      "</div>" +
      "</div>" +
      "</section>"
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
          '<article class="card card-interactive card-tilt skill-card" data-reveal>' +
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

  function renderCaseVisuals(item, content) {
    var html = "";

    if (item.highlight && item.highlight.value) {
      html +=
        '<div class="case-highlight">' +
        '<span class="case-highlight-value">' + C.escapeHtml(item.highlight.value) + "</span>" +
        '<span class="case-highlight-label">' + C.escapeHtml(item.highlight.label || "") + "</span>" +
        "</div>";
    }

    if (item.comparison) {
      var cmp = item.comparison;
      var beforePct = Math.max(4, Math.min(100, Number(cmp.beforePct) || 0));
      var afterPct = Math.max(4, Math.min(100, Number(cmp.afterPct) || 0));
      html +=
        '<div class="case-bars" aria-label="Before and after comparison">' +
        '<div class="case-bar-row">' +
        '<div class="case-bar-meta">' +
        '<span class="case-bar-tag">' + C.escapeHtml(cmp.beforeLabel || "Before") + "</span>" +
        '<span class="case-bar-val">' + C.escapeHtml(cmp.beforeValue || "") + "</span>" +
        "</div>" +
        '<div class="case-bar-track"><div class="case-bar-fill case-bar-before" style="width:' + beforePct + '%;"></div></div>' +
        "</div>" +
        '<div class="case-bar-row">' +
        '<div class="case-bar-meta">' +
        '<span class="case-bar-tag case-bar-tag-after">' + C.escapeHtml(cmp.afterLabel || "After") + "</span>" +
        '<span class="case-bar-val case-bar-val-after">' + C.escapeHtml(cmp.afterValue || "") + "</span>" +
        "</div>" +
        '<div class="case-bar-track"><div class="case-bar-fill case-bar-after" style="width:' + afterPct + '%;"></div></div>' +
        "</div>" +
        "</div>";
    }

    var flowSteps = C.visibleTexts(item.flow);
    if (flowSteps.length) {
      html +=
        '<div class="case-flow">' +
        '<p class="case-block-label">' + C.escapeHtml(uiLabel(content, "caseFlowLabel", "How it works")) + "</p>" +
        '<div class="case-flow-steps">' +
        flowSteps
          .map(function (step, stepIdx) {
            var arrow = stepIdx < flowSteps.length - 1
              ? '<span class="case-flow-arrow" aria-hidden="true">' + C.svgIcon("arrowRight", "", 13) + "</span>"
              : "";
            return '<span class="case-flow-step">' + C.escapeHtml(step) + "</span>" + arrow;
          })
          .join("") +
        "</div>" +
        "</div>";
    }

    return html;
  }

  function renderCaseStudies(sec, content, config) {
    var cs = content.caseStudies;
    var items = C.visibleItems(cs.items);
    var showVisuals = config.caseVisualsToggle !== false;
    var cards = items
      .map(function (item, idx) {
        var linkHtml = item.articleUrl
          ? renderActionButton(item.articleUrl, "external", uiLabel(content, "caseArticleLabel", "Read the full story"), true)
          : "";
        var visualsHtml = showVisuals ? renderCaseVisuals(item, content) : "";

        return (
          '<article class="card card-interactive case-card" data-reveal>' +
          '<div class="case-top">' +
          '<span class="badge">' + C.escapeHtml(uiLabel(content, "caseStudyBadge", "Case study")) + "</span>" +
          '<span class="case-index">' + padTwo(idx + 1) + "</span>" +
          "</div>" +
          '<h3 class="case-title">' + C.escapeHtml(item.title) + "</h3>" +
          visualsHtml +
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
          '<a class="card card-interactive card-tilt writing-card" href="' +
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
        var usePhoto = Boolean(config.projectImagesToggle && item.image);
        var fallbackBadge =
          '<div class="project-visual-badge">' +
          '<span class="project-visual-icon" aria-hidden="true">' + C.svgIcon("code", "", 22) + "</span>" +
          '<span class="project-initials">' + C.escapeHtml(C.getInitials(item.name)) + "</span>" +
          "</div>";

        var mediaInner = usePhoto
          ? '<button type="button" class="project-media-btn" data-lightbox-src="' +
            C.escapeHtml(item.image) +
            '" data-lightbox-title="' +
            C.escapeHtml(item.name) +
            '" data-lightbox-caption="' +
            C.escapeHtml(item.status || "") +
            '" aria-label="' +
            C.escapeHtml(uiLabel(content, "lightboxExpandLabel", "Preview") + ": " + item.name) +
            '">' +
            '<img src="' +
            C.escapeHtml(item.image) +
            '" alt="' +
            C.escapeHtml(item.name + " screenshot") +
            '" loading="lazy" decoding="async">' +
            '<span class="project-zoom-pill" aria-hidden="true">' +
            C.svgIcon("maximize", "", 14) +
            "<span>" + C.escapeHtml(uiLabel(content, "lightboxExpandLabel", "Preview")) + "</span>" +
            "</span>" +
            "</button>" +
            '<div class="project-fallback-wrap" hidden>' + fallbackBadge + "</div>"
          : fallbackBadge;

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
        if (item.demoUrl) {
          buttons.push(renderActionButton(item.demoUrl, "external", uiLabel(content, "projectDemoLabel", "Live demo"), true, "primary"));
        }
        if (item.apkUrl) {
          buttons.push(renderActionButton(item.apkUrl, "download", uiLabel(content, "projectApkLabel", "Download APK"), true));
        }
        if (item.videoUrl) {
          buttons.push(renderActionButton(item.videoUrl, "play", uiLabel(content, "projectVideoLabel", "Video"), true));
        }

        return (
          '<article class="card card-interactive card-tilt project-card" data-reveal>' +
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
              '<a class="card card-interactive card-tilt lab-card" href="' +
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
          ? '<a class="cred-name cred-link" href="' +
            C.escapeHtml(cert.url) +
            '" target="_blank" rel="noopener noreferrer">' +
            "<span>" + C.escapeHtml(cert.name) + "</span>" +
            C.svgIcon("external", "cred-link-icon", 13) +
            "</a>"
          : '<span class="cred-name">' + C.escapeHtml(cert.name) + "</span>";
        var showYear = Boolean(config.certYearsToggle && cert.year);
        var yearBadge = showYear
          ? '<span class="badge badge-muted cred-year">' + C.escapeHtml(cert.year) + "</span>"
          : "";
        var statusBadge = cert.inProgress
          ? '<span class="badge badge-muted"><span class="badge-dot" aria-hidden="true"></span>' +
            C.escapeHtml(uiLabel(content, "certInProgressBadge", "In progress")) +
            "</span>"
          : "";
        var certImgBtn = config.certImagesToggle && cert.image
          ? '<button type="button" class="btn btn-secondary btn-sm cert-preview-btn" data-lightbox-src="' +
            C.escapeHtml(cert.image) +
            '" data-lightbox-title="' +
            C.escapeHtml(cert.name) +
            '" data-lightbox-caption="' +
            C.escapeHtml(cert.issuer + (showYear ? " (" + cert.year + ")" : "")) +
            '">' +
            C.svgIcon("image", "", 13) +
            "<span>" + C.escapeHtml(uiLabel(content, "certPreviewLabel", "View certificate")) + "</span>" +
            "</button>"
          : "";
        return (
          "<li>" +
          '<div class="cred-item-head">' + nameNode + yearBadge + statusBadge + "</div>" +
          '<div class="cred-meta">' + C.escapeHtml(cert.issuer) + "</div>" +
          (certImgBtn ? '<div class="cred-cert-actions">' + certImgBtn + "</div>" : "") +
          "</li>"
        );
      })
      .join("");

    var certsNoteHtml = cred.certificationsNote || cred.certificationsMoreUrl
      ? '<div class="cred-footer-note">' +
        (cred.certificationsNote ? '<p class="cred-note-text">' + C.escapeHtml(cred.certificationsNote) + "</p>" : "") +
        (cred.certificationsMoreUrl
          ? '<a class="cred-more-link" href="' +
            C.escapeHtml(cred.certificationsMoreUrl) +
            '" target="_blank" rel="noopener noreferrer">' +
            "<span>" + C.escapeHtml(cred.certificationsMoreLabel || "View all on LinkedIn") + "</span>" +
            C.svgIcon("external", "", 13) +
            "</a>"
          : "") +
        "</div>"
      : "";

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
      '<article class="card card-interactive cred-card cred-card-certs" data-reveal>' +
      '<h3 class="cred-card-title">' + C.svgIcon("badgeCheck", "", 19) + "<span>" + C.escapeHtml(uiLabel(content, "certificationsTitle", "Certifications")) + "</span></h3>" +
      '<ul class="cred-list">' + certsHtml + "</ul>" +
      certsNoteHtml +
      "</article>" +
      '<article class="card card-interactive cred-card cred-card-ach" data-reveal>' +
      '<h3 class="cred-card-title">' + C.svgIcon("award", "", 19) + "<span>" + C.escapeHtml(uiLabel(content, "achievementsTitle", "Achievements")) + "</span></h3>" +
      '<ul class="cred-list">' + achHtml + "</ul>" +
      "</article>" +
      '<article class="card card-interactive cred-card cred-card-edu" data-reveal>' +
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
          '<article class="card card-interactive card-tilt hobby-card" data-reveal>' +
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
                '<a class="card card-interactive card-tilt writing-card" href="' +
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

    var copyContactBtn = config.copyEmailToggle && profile.email
      ? '<button type="button" class="btn btn-secondary" data-copy-email>' +
        C.svgIcon("copy", "", 17) +
        "<span>" + C.escapeHtml(uiLabel(content, "copyEmailLabel", "Copy email")) + "</span></button>"
      : "";

    var inner =
      '<div class="contact-box card-interactive" data-reveal>' +
      '<div class="contact-copy">' +
      '<span class="section-eyebrow" style="margin-bottom:0.65rem;">' + C.escapeHtml(contact.eyebrow || sec.eyebrow) + "</span>" +
      '<h2 class="section-title">' + C.escapeHtml(contact.title || "Let's talk") + "</h2>" +
      '<p class="contact-text">' + C.escapeHtml((contact.text || "") + freelanceSentence) + "</p>" +
      "</div>" +
      '<div class="contact-actions">' +
      '<a class="btn btn-primary" href="mailto:' + C.escapeHtml(profile.email) + '">' +
      C.svgIcon("mail", "", 17) +
      "<span>" + C.escapeHtml(uiLabel(content, "contactEmailBtn", "Email me")) + "</span></a>" +
      copyContactBtn +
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

  function renderCommandPalette(config, content) {
    if (!config.commandPaletteToggle) return "";
    var title = uiLabel(content, "cmdTitle", "Command menu");
    var placeholder = uiLabel(content, "cmdPlaceholder", "Jump to section, copy email, theme...");
    return (
      '<div class="cmd-overlay" id="cmd-overlay" hidden>' +
      '<div class="cmd-dialog" role="dialog" aria-modal="true" aria-labelledby="cmd-title">' +
      '<div class="cmd-head">' +
      '<h2 id="cmd-title" class="sr-only">' + C.escapeHtml(title) + "</h2>" +
      '<span class="cmd-search-icon" aria-hidden="true">' + C.svgIcon("search", "", 18) + "</span>" +
      '<input type="text" id="cmd-input" class="cmd-input" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="cmd-results" aria-label="' +
      C.escapeHtml(title) +
      '" placeholder="' +
      C.escapeHtml(placeholder) +
      '" autocomplete="off" spellcheck="false">' +
      '<button type="button" class="icon-btn cmd-close-btn" id="cmd-close" aria-label="Close command menu">' +
      C.svgIcon("close", "", 16) +
      "</button>" +
      "</div>" +
      '<div id="cmd-status" class="sr-only" aria-live="polite"></div>' +
      '<div id="cmd-results" class="cmd-results" role="listbox" aria-labelledby="cmd-title"></div>' +
      '<div class="cmd-foot" aria-hidden="true">' +
      '<span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>' +
      '<span><kbd>↵</kbd> Select</span>' +
      '<span><kbd>Esc</kbd> Close</span>' +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function renderLightbox() {
    return (
      '<div class="lightbox-overlay" id="lightbox-overlay" hidden>' +
      '<div class="lightbox-dialog" role="dialog" aria-modal="true" aria-labelledby="lightbox-title">' +
      '<div class="lightbox-head">' +
      '<div>' +
      '<h2 class="lightbox-title" id="lightbox-title"></h2>' +
      '<p class="lightbox-caption" id="lightbox-caption" hidden></p>' +
      "</div>" +
      '<button type="button" class="icon-btn" id="lightbox-close" aria-label="Close preview">' +
      C.svgIcon("close", "", 18) +
      "</button>" +
      "</div>" +
      '<div class="lightbox-body">' +
      '<img class="lightbox-img" id="lightbox-img" src="" alt="">' +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  function renderCopyToast() {
    return '<div class="copy-toast" id="copy-toast" role="status" aria-live="polite" hidden></div>';
  }

  function renderSwitchPanel(config, content) {
    if (!config.switchPanelToggle) return "";
    var rows = Object.keys(TOGGLE_META)
      .map(function (key) {
        var meta = TOGGLE_META[key];
        var checked = config[key] ? " checked" : "";
        return (
          '<label class="switch-row">' +
          '<span class="switch-copy">' +
          '<span class="switch-label">' + C.escapeHtml(meta.label) + "</span>" +
          '<span class="switch-desc">' + C.escapeHtml(meta.desc) + "</span>" +
          "</span>" +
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

    if (scrollY < 140) {
      document.querySelectorAll("[data-nav-target].active").forEach(function (link) {
        link.classList.remove("active");
      });
      var indicator = document.getElementById("nav-indicator");
      if (indicator) indicator.style.opacity = "0";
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

  function showCopyToast(message, emailFallback) {
    var toast = document.getElementById("copy-toast");
    if (!toast) return;
    if (state.toastTimerId) {
      global.clearTimeout(state.toastTimerId);
      state.toastTimerId = null;
    }

    if (emailFallback) {
      toast.innerHTML =
        '<div class="copy-toast-inner">' +
        C.svgIcon("mail", "", 16) +
        "<span>" + C.escapeHtml(message) + "</span>" +
        '<input type="text" class="copy-toast-input" value="' + C.escapeHtml(emailFallback) + '" readonly aria-label="Email address">' +
        "</div>";
      toast.hidden = false;
      var input = toast.querySelector(".copy-toast-input");
      if (input) {
        input.focus();
        input.select();
      }
      state.toastTimerId = global.setTimeout(function () {
        toast.hidden = true;
      }, 6500);
      return;
    }

    toast.innerHTML =
      '<div class="copy-toast-inner">' +
      C.svgIcon("check", "", 16) +
      "<span>" + C.escapeHtml(message) + "</span>" +
      "</div>";
    toast.hidden = false;
    state.toastTimerId = global.setTimeout(function () {
      toast.hidden = true;
    }, 2600);
  }

  function legacyCopyText(text) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function copyEmailAddress(content, triggerBtn) {
    var email = content && content.profile && content.profile.email;
    if (!email) return;

    var confirmText = uiLabel(content, "copyEmailToast", "Email copied to clipboard") + " (" + email + ")";
    var fallbackLabel = uiLabel(content, "copyEmailFallback", "Copy email manually:");
    var copiedLabel = uiLabel(content, "copyEmailCopied", "Copied!");
    var defaultLabel = uiLabel(content, "copyEmailLabel", "Copy email");

    function markSuccess() {
      showCopyToast(confirmText, "");
      if (triggerBtn) {
        triggerBtn.innerHTML = C.svgIcon("check", "", 15) + "<span>" + C.escapeHtml(copiedLabel) + "</span>";
        triggerBtn.classList.add("is-copied");
        global.setTimeout(function () {
          if (!document.body.contains(triggerBtn)) return;
          triggerBtn.innerHTML = C.svgIcon("copy", "", 15) + "<span>" + C.escapeHtml(defaultLabel) + "</span>";
          triggerBtn.classList.remove("is-copied");
        }, 2000);
      }
    }

    function markFallback() {
      showCopyToast(fallbackLabel, email);
    }

    if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
      global.navigator.clipboard.writeText(email).then(
        markSuccess,
        function () {
          if (legacyCopyText(email)) {
            markSuccess();
          } else {
            markFallback();
          }
        }
      );
      return;
    }

    if (legacyCopyText(email)) {
      markSuccess();
    } else {
      markFallback();
    }
  }

  function startRoleTyping(roles) {
    if (state.roleTimerId) {
      global.clearTimeout(state.roleTimerId);
      state.roleTimerId = null;
    }
    var textEl = document.getElementById("hero-roles-text");
    if (!textEl || !roles || !roles.length || prefersReducedMotion()) return;
    if (roles.length === 1) {
      textEl.textContent = roles[0];
      return;
    }

    var roleIdx = 0;
    var charIdx = roles[0].length;
    var deleting = true;

    function tick() {
      if (!document.body.contains(textEl)) return;
      var current = roles[roleIdx];

      if (deleting) {
        charIdx -= 1;
        textEl.textContent = current.slice(0, Math.max(0, charIdx));
        if (charIdx <= 0) {
          deleting = false;
          roleIdx = (roleIdx + 1) % roles.length;
          state.roleTimerId = global.setTimeout(tick, 280);
        } else {
          state.roleTimerId = global.setTimeout(tick, 32);
        }
      } else {
        charIdx += 1;
        textEl.textContent = current.slice(0, charIdx);
        if (charIdx >= current.length) {
          deleting = true;
          state.roleTimerId = global.setTimeout(tick, 1750);
        } else {
          state.roleTimerId = global.setTimeout(tick, 62);
        }
      }
    }

    state.roleTimerId = global.setTimeout(tick, 1750);
  }

  function buildCommandItems(config, sections, content) {
    var items = [];
    var profile = content.profile;
    var secGroup = uiLabel(content, "cmdGroupSections", "Jump to section");
    var actGroup = uiLabel(content, "cmdGroupActions", "Actions");
    var linkGroup = uiLabel(content, "cmdGroupSocial", "Links");

    items.push({
      id: "cmd-top",
      group: secGroup,
      label: uiLabel(content, "cmdActionTop", "Jump to top"),
      keywords: "top hero home",
      icon: "arrowUp",
      run: function () {
        global.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      }
    });

    sections.forEach(function (sec) {
      items.push({
        id: "cmd-sec-" + sec.id,
        group: secGroup,
        label: sec.eyebrow + " " + sec.navLabel,
        keywords: sec.id + " " + sec.navLabel,
        icon: "arrowRight",
        run: function () {
          var target = document.getElementById(sec.id);
          if (target) {
            target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
          }
        }
      });
    });

    if (config.copyEmailToggle && profile.email) {
      items.push({
        id: "cmd-copy-email",
        group: actGroup,
        label: uiLabel(content, "cmdActionCopyEmail", "Copy email address") + " (" + profile.email + ")",
        keywords: "copy email mail contact " + profile.email,
        icon: "copy",
        run: function () {
          copyEmailAddress(content, null);
        }
      });
    }

    items.push({
      id: "cmd-resume",
      group: actGroup,
      label: uiLabel(content, "cmdActionResume", "Open printable resume"),
      keywords: "resume cv pdf print",
      icon: "fileText",
      run: function () {
        global.location.href = "resume.html";
      }
    });

    items.push({
      id: "cmd-theme",
      group: actGroup,
      label: uiLabel(content, "cmdActionTheme", "Toggle light / dark theme"),
      keywords: "theme dark light mode appearance",
      icon: document.documentElement.classList.contains("dark") ? "sun" : "moon",
      run: function () {
        var btn = document.getElementById("theme-toggle");
        if (btn) btn.click();
      }
    });

    if (profile.email) {
      items.push({
        id: "cmd-mailto",
        group: linkGroup,
        label: "Email: " + profile.email,
        keywords: "email mailto contact",
        icon: "mail",
        run: function () {
          global.location.href = "mailto:" + profile.email;
        }
      });
    }
    if (profile.linkedin) {
      items.push({
        id: "cmd-linkedin",
        group: linkGroup,
        label: "LinkedIn",
        keywords: "linkedin profile social",
        icon: "linkedin",
        run: function () {
          global.open(profile.linkedin, "_blank", "noopener,noreferrer");
        }
      });
    }
    if (profile.github) {
      items.push({
        id: "cmd-github",
        group: linkGroup,
        label: "GitHub",
        keywords: "github repos code",
        icon: "github",
        run: function () {
          global.open(profile.github, "_blank", "noopener,noreferrer");
        }
      });
    }

    return items;
  }

  function renderCommandResults() {
    var listEl = document.getElementById("cmd-results");
    var inputEl = document.getElementById("cmd-input");
    var statusEl = document.getElementById("cmd-status");
    if (!listEl || !inputEl) return;

    var content = state.cmdContext ? state.cmdContext.content : {};
    var query = inputEl.value.trim().toLowerCase();
    state.cmdFiltered = state.cmdAllItems.filter(function (item) {
      if (!query) return true;
      return (item.label + " " + item.keywords + " " + item.group).toLowerCase().indexOf(query) !== -1;
    });

    if (state.cmdActiveIdx >= state.cmdFiltered.length) {
      state.cmdActiveIdx = 0;
    }

    if (!state.cmdFiltered.length) {
      var emptyMsg = uiLabel(content, "cmdEmpty", "No matching commands found.");
      listEl.innerHTML = '<div class="cmd-empty">' + C.escapeHtml(emptyMsg) + "</div>";
      inputEl.removeAttribute("aria-activedescendant");
      if (statusEl) statusEl.textContent = emptyMsg;
      return;
    }

    var html = "";
    var lastGroup = "";
    state.cmdFiltered.forEach(function (item, idx) {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        html += '<div class="cmd-group-label" role="presentation">' + C.escapeHtml(item.group) + "</div>";
      }
      var isActive = idx === state.cmdActiveIdx;
      var optId = "cmd-opt-" + idx;
      html +=
        '<button type="button" id="' + optId + '" class="cmd-option' + (isActive ? " is-active" : "") + '"' +
        ' role="option" aria-selected="' + (isActive ? "true" : "false") + '" data-cmd-idx="' + idx + '">' +
        '<span class="cmd-option-icon" aria-hidden="true">' + C.svgIcon(item.icon, "", 16) + "</span>" +
        '<span class="cmd-option-label">' + C.escapeHtml(item.label) + "</span>" +
        "</button>";
    });

    listEl.innerHTML = html;
    inputEl.setAttribute("aria-activedescendant", "cmd-opt-" + state.cmdActiveIdx);
    if (statusEl) {
      statusEl.textContent = state.cmdFiltered.length + (state.cmdFiltered.length === 1 ? " result" : " results");
    }

    var activeEl = document.getElementById("cmd-opt-" + state.cmdActiveIdx);
    if (activeEl && activeEl.scrollIntoView) {
      activeEl.scrollIntoView({ block: "nearest" });
    }
  }

  function openCommandPalette() {
    var ctx = state.cmdContext;
    var overlay = document.getElementById("cmd-overlay");
    var inputEl = document.getElementById("cmd-input");
    if (!ctx || !ctx.config.commandPaletteToggle || !overlay || !inputEl) return;

    closeMobileMenu();
    state.cmdLastFocus = document.activeElement;
    state.cmdOpen = true;
    state.cmdAllItems = buildCommandItems(ctx.config, ctx.sections, ctx.content);
    state.cmdActiveIdx = 0;
    inputEl.value = "";
    inputEl.setAttribute("aria-expanded", "true");
    overlay.hidden = false;
    renderCommandResults();
    inputEl.focus();
  }

  function closeCommandPalette(restoreFocus) {
    var overlay = document.getElementById("cmd-overlay");
    var inputEl = document.getElementById("cmd-input");
    if (!overlay || !state.cmdOpen) return;
    state.cmdOpen = false;
    overlay.hidden = true;
    if (inputEl) inputEl.setAttribute("aria-expanded", "false");
    if (restoreFocus && state.cmdLastFocus && typeof state.cmdLastFocus.focus === "function") {
      state.cmdLastFocus.focus();
    }
    state.cmdLastFocus = null;
  }

  function executeCommandItem(idx) {
    var item = state.cmdFiltered[idx];
    if (!item) return;
    closeCommandPalette(false);
    item.run();
  }

  function openLightbox(src, title, caption) {
    var overlay = document.getElementById("lightbox-overlay");
    var imgEl = document.getElementById("lightbox-img");
    var titleEl = document.getElementById("lightbox-title");
    var captionEl = document.getElementById("lightbox-caption");
    var closeBtn = document.getElementById("lightbox-close");
    if (!overlay || !imgEl || !titleEl || !src) return;

    state.lightboxLastFocus = document.activeElement;
    state.lightboxOpen = true;
    imgEl.src = src;
    imgEl.alt = title || "Preview image";
    titleEl.textContent = title || "Preview";
    if (captionEl) {
      if (caption) {
        captionEl.textContent = caption;
        captionEl.hidden = false;
      } else {
        captionEl.textContent = "";
        captionEl.hidden = true;
      }
    }
    overlay.hidden = false;
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox(restoreFocus) {
    var overlay = document.getElementById("lightbox-overlay");
    var imgEl = document.getElementById("lightbox-img");
    if (!overlay || !state.lightboxOpen) return;
    state.lightboxOpen = false;
    overlay.hidden = true;
    if (imgEl) imgEl.removeAttribute("src");
    if (restoreFocus && state.lightboxLastFocus && typeof state.lightboxLastFocus.focus === "function") {
      state.lightboxLastFocus.focus();
    }
    state.lightboxLastFocus = null;
  }

  function bindGlobalListenersOnce() {
    if (state.globalListenersBound) return;
    state.globalListenersBound = true;

    document.addEventListener("keydown", function (e) {
      var key = e.key ? e.key.toLowerCase() : "";
      if ((e.ctrlKey || e.metaKey) && key === "k") {
        if (state.lightboxOpen) closeLightbox(false);
        if (state.cmdContext && state.cmdContext.config.commandPaletteToggle) {
          e.preventDefault();
          if (state.cmdOpen) {
            closeCommandPalette(true);
          } else {
            openCommandPalette();
          }
        }
        return;
      }

      if (e.key === "Escape") {
        if (state.lightboxOpen) {
          e.preventDefault();
          closeLightbox(true);
          return;
        }
        if (state.cmdOpen) {
          e.preventDefault();
          closeCommandPalette(true);
          return;
        }
        closeMobileMenu();
      }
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

    global.addEventListener(
      "resize",
      function () {
        var indicator = document.getElementById("nav-indicator");
        var activeDesktop = document.querySelector(".nav-desktop .nav-link.active");
        if (!indicator) return;
        if (!activeDesktop || !activeDesktop.offsetWidth) {
          indicator.style.opacity = "0";
          return;
        }
        indicator.style.opacity = "1";
        indicator.style.width = activeDesktop.offsetWidth + "px";
        indicator.style.transform = "translateX(" + activeDesktop.offsetLeft + "px)";
      },
      { passive: true }
    );
  }

  function animateCountElement(el) {
    var target = el.getAttribute("data-count-target");
    if (!target || el.getAttribute("data-counted") === "1") return;
    el.setAttribute("data-counted", "1");

    var tokens = [];
    var regex = /\d[\d,]*(?:\.\d+)?/g;
    var lastIndex = 0;
    var match;
    while ((match = regex.exec(target)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({ type: "text", value: target.slice(lastIndex, match.index) });
      }
      var rawNum = match[0];
      var numVal = parseFloat(rawNum.replace(/,/g, ""));
      var dotIdx = rawNum.indexOf(".");
      var decimals = dotIdx >= 0 ? rawNum.length - dotIdx - 1 : 0;
      tokens.push({
        type: "num",
        target: numVal,
        hasComma: rawNum.indexOf(",") >= 0,
        decimals: decimals
      });
      lastIndex = regex.lastIndex;
    }
    if (lastIndex < target.length) {
      tokens.push({ type: "text", value: target.slice(lastIndex) });
    }

    if (!tokens.some(function (t) { return t.type === "num"; })) return;

    var duration = 850;
    var start = null;

    function formatNum(val, token) {
      var rounded = token.decimals > 0
        ? val.toFixed(token.decimals)
        : String(Math.round(val));
      if (!token.hasComma) return rounded;
      var parts = rounded.split(".");
      parts[0] = Number(parts[0]).toLocaleString("en-US");
      return parts.join(".");
    }

    function step(ts) {
      if (start === null) start = ts;
      var progress = Math.min(1, (ts - start) / duration);
      var eased = 1 - Math.pow(1 - progress, 3);

      if (progress >= 1) {
        el.textContent = target;
        return;
      }

      el.textContent = tokens
        .map(function (t) {
          return t.type === "num" ? formatNum(t.target * eased, t) : t.value;
        })
        .join("");

      var rafId = global.requestAnimationFrame(step);
      state.countRafIds.push(rafId);
    }

    var firstRaf = global.requestAnimationFrame(step);
    state.countRafIds.push(firstRaf);
  }

  function setupObservers(sections, config) {
    if (state.navObserver) {
      state.navObserver.disconnect();
      state.navObserver = null;
    }
    if (state.revealObserver) {
      state.revealObserver.disconnect();
      state.revealObserver = null;
    }
    if (state.countObserver) {
      state.countObserver.disconnect();
      state.countObserver = null;
    }
    if (state.countRafIds.length) {
      state.countRafIds.forEach(function (id) {
        global.cancelAnimationFrame(id);
      });
      state.countRafIds = [];
    }

    var navLinks = Array.prototype.slice.call(document.querySelectorAll("[data-nav-target]"));
    var navIndicator = document.getElementById("nav-indicator");

    function updateNavIndicator(activeLink) {
      if (!navIndicator) return;
      if (!activeLink || !activeLink.offsetWidth) {
        navIndicator.style.opacity = "0";
        return;
      }
      navIndicator.style.opacity = "1";
      navIndicator.style.width = activeLink.offsetWidth + "px";
      navIndicator.style.transform = "translateX(" + activeLink.offsetLeft + "px)";
    }

    function setActiveNav(id) {
      var activeDesktopLink = null;
      navLinks.forEach(function (link) {
        if (link.getAttribute("data-nav-target") === id) {
          link.classList.add("active");
          if (link.closest(".nav-desktop")) activeDesktopLink = link;
        } else {
          link.classList.remove("active");
        }
      });
      updateNavIndicator(activeDesktopLink);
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

    var reducedMotion = prefersReducedMotion();
    var countEls = Array.prototype.slice.call(document.querySelectorAll("[data-count-target]"));
    if (config.impactCountUpToggle && !reducedMotion && "IntersectionObserver" in global && countEls.length) {
      state.countObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCountElement(entry.target);
              state.countObserver.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -5% 0px", threshold: 0.2 }
      );
      countEls.forEach(function (el) {
        state.countObserver.observe(el);
      });
    }

    var revealEls = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
    if (typeof WeakMap === "function") {
      var groupCounters = new WeakMap();
      revealEls.forEach(function (el) {
        var parent = el.parentElement;
        if (!parent) return;
        var count = groupCounters.get(parent) || 0;
        groupCounters.set(parent, count + 1);
        if (count > 0) {
          el.style.setProperty("--reveal-delay", Math.min(count * 55, 220) + "ms");
        }
      });
    }

    if (!("IntersectionObserver" in global) || reducedMotion) {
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
      { rootMargin: "0px 0px -2% 0px", threshold: 0.01 }
    );

    revealEls.forEach(function (el) {
      state.revealObserver.observe(el);
    });
  }

  function initHeroWaveCanvas() {
    if (state.waveRafId) {
      global.cancelAnimationFrame(state.waveRafId);
      state.waveRafId = null;
    }
    if (state.waveObserver) {
      state.waveObserver.disconnect();
      state.waveObserver = null;
    }

    var canvas = document.getElementById("hero-wave-canvas");
    var hostCard = document.getElementById("hero-visual-card");
    if (!canvas || !hostCard || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var reduced = prefersReducedMotion();
    var width = 0;
    var height = 0;
    var pointerX = 0.5;
    var pointerY = 0.5;
    var targetX = 0.5;
    var targetY = 0.5;
    var inView = true;
    var phase = 0;

    function resize() {
      var rect = hostCard.getBoundingClientRect();
      width = Math.max(240, Math.round(rect.width));
      height = Math.max(220, Math.round(rect.height));
      var dpr = Math.min(global.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    hostCard.addEventListener("pointermove", function (e) {
      var rect = hostCard.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = (e.clientX - rect.left) / rect.width;
      targetY = (e.clientY - rect.top) / rect.height;
    });

    hostCard.addEventListener("pointerleave", function () {
      targetX = 0.5;
      targetY = 0.5;
    });

    function drawFrame() {
      var isDark = document.documentElement.classList.contains("dark");
      pointerX += (targetX - pointerX) * 0.06;
      pointerY += (targetY - pointerY) * 0.06;

      ctx.clearRect(0, 0, width, height);

      var rows = 13;
      var cols = 30;
      var baseY = height * 0.72;
      var tiltShift = (pointerY - 0.5) * 26;

      for (var r = 0; r < rows; r++) {
        var depth = r / (rows - 1);
        var spreadY = baseY + (depth - 0.45) * height * 0.46 + tiltShift * (1 - depth);
        var alphaBase = (0.14 + depth * 0.58) * (isDark ? 1 : 0.72);

        for (var c = 0; c < cols; c++) {
          var t = c / (cols - 1);
          var x = -10 + t * (width + 20);
          var wave =
            Math.sin(t * 5.2 + phase + r * 0.45 + (pointerX - 0.5) * 2.2) * (14 + depth * 10) +
            Math.cos(t * 3.1 - phase * 0.75 + r * 0.35) * (8 + depth * 6);
          var y = spreadY + wave;

          // Violet (129, 140, 248) on left blending cleanly into Cyan (34, 211, 238) on right
          var mix = Math.min(1, Math.max(0, t * 0.85 + depth * 0.2));
          var red = Math.round(129 + (34 - 129) * mix);
          var green = Math.round(140 + (211 - 140) * mix);
          var blue = Math.round(248 + (238 - 248) * mix);
          var radius = 0.9 + depth * 1.15;

          ctx.fillStyle = "rgba(" + red + "," + green + "," + blue + "," + alphaBase.toFixed(2) + ")";
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function loop() {
      state.waveRafId = null;
      if (!document.body.contains(canvas)) return;
      if (inView && !document.hidden) {
        phase += 0.018;
        drawFrame();
        state.waveRafId = global.requestAnimationFrame(loop);
      }
    }

    resize();
    drawFrame();

    if ("ResizeObserver" in global) {
      var ro = new ResizeObserver(function () {
        resize();
        drawFrame();
      });
      ro.observe(hostCard);
    }

    if (reduced) return;

    if ("IntersectionObserver" in global) {
      state.waveObserver = new IntersectionObserver(
        function (entries) {
          inView = Boolean(entries[0] && entries[0].isIntersecting);
          if (inView && !state.waveRafId) {
            state.waveRafId = global.requestAnimationFrame(loop);
          }
        },
        { threshold: 0.05 }
      );
      state.waveObserver.observe(hostCard);
    } else {
      state.waveRafId = global.requestAnimationFrame(loop);
    }
  }

  function setupInteractions(config, sections, content) {
    C.bindThemeToggle(document.getElementById("theme-toggle"));
    bindGlobalListenersOnce();
    updateScrollDecor();
    setupObservers(sections, config);
    initHeroWaveCanvas();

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

    // Refined pointer spotlight and gentle 3D tilt on fine pointers
    var finePointer = Boolean(
      global.matchMedia && global.matchMedia("(hover: hover) and (pointer: fine)").matches
    );
    if (!prefersReducedMotion() && finePointer) {
      document.querySelectorAll(".card-interactive").forEach(function (card) {
        var canTilt = card.classList.contains("card-tilt");
        var rafPending = false;
        var lastX = 0;
        var lastY = 0;

        card.addEventListener("pointermove", function (e) {
          lastX = e.clientX;
          lastY = e.clientY;
          if (rafPending) return;
          rafPending = true;
          global.requestAnimationFrame(function () {
            rafPending = false;
            var rect = card.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            var x = lastX - rect.left;
            var y = lastY - rect.top;
            card.style.setProperty("--mx", x.toFixed(1) + "px");
            card.style.setProperty("--my", y.toFixed(1) + "px");
            if (canTilt) {
              var nx = (x / rect.width - 0.5) * 2;
              var ny = (y / rect.height - 0.5) * 2;
              card.style.setProperty("--tilt-x", (-ny * 1.4).toFixed(2) + "deg");
              card.style.setProperty("--tilt-y", (nx * 1.4).toFixed(2) + "deg");
            }
          });
        });

        card.addEventListener("pointerleave", function () {
          if (canTilt) {
            card.style.setProperty("--tilt-x", "0deg");
            card.style.setProperty("--tilt-y", "0deg");
          }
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

    // Copy email buttons
    document.querySelectorAll("[data-copy-email]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        copyEmailAddress(content, btn);
      });
    });

    // Hero aiming-for typing roles
    var roles = C.visibleTexts(content.about && content.about.aimingFor);
    if (config.heroRolesToggle && roles.length) {
      startRoleTyping(roles);
    } else if (state.roleTimerId) {
      global.clearTimeout(state.roleTimerId);
      state.roleTimerId = null;
    }

    // Command palette interactions
    state.cmdContext = { config: config, sections: sections, content: content };
    state.cmdOpen = false;
    var cmdOpenBtn = document.getElementById("cmd-open-btn");
    var cmdOverlay = document.getElementById("cmd-overlay");
    var cmdCloseBtn = document.getElementById("cmd-close");
    var cmdInput = document.getElementById("cmd-input");
    var cmdResults = document.getElementById("cmd-results");

    if (cmdOpenBtn) {
      cmdOpenBtn.addEventListener("click", openCommandPalette);
    }
    if (cmdCloseBtn) {
      cmdCloseBtn.addEventListener("click", function () {
        closeCommandPalette(true);
      });
    }
    if (cmdOverlay) {
      cmdOverlay.addEventListener("click", function (e) {
        if (e.target === cmdOverlay) closeCommandPalette(true);
      });
      cmdOverlay.addEventListener("keydown", function (e) {
        if (e.key === "Tab" && cmdInput && cmdCloseBtn) {
          var active = document.activeElement;
          if (e.shiftKey && active === cmdInput) {
            e.preventDefault();
            cmdCloseBtn.focus();
          } else if (!e.shiftKey && active === cmdCloseBtn) {
            e.preventDefault();
            cmdInput.focus();
          }
        }
      });
    }
    if (cmdInput) {
      cmdInput.addEventListener("input", function () {
        state.cmdActiveIdx = 0;
        renderCommandResults();
      });
      cmdInput.addEventListener("keydown", function (e) {
        var total = state.cmdFiltered.length;
        if (!total) return;
        if (e.key === "ArrowDown") {
          e.preventDefault();
          state.cmdActiveIdx = (state.cmdActiveIdx + 1) % total;
          renderCommandResults();
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          state.cmdActiveIdx = (state.cmdActiveIdx - 1 + total) % total;
          renderCommandResults();
        } else if (e.key === "Home") {
          e.preventDefault();
          state.cmdActiveIdx = 0;
          renderCommandResults();
        } else if (e.key === "End") {
          e.preventDefault();
          state.cmdActiveIdx = total - 1;
          renderCommandResults();
        } else if (e.key === "Enter") {
          e.preventDefault();
          executeCommandItem(state.cmdActiveIdx);
        }
      });
    }
    if (cmdResults) {
      cmdResults.addEventListener("click", function (e) {
        var opt = e.target.closest("[data-cmd-idx]");
        if (!opt) return;
        var idx = parseInt(opt.getAttribute("data-cmd-idx"), 10);
        if (!isNaN(idx)) executeCommandItem(idx);
      });
    }

    // Project screenshot error fallback
    document.querySelectorAll(".project-media-btn img").forEach(function (imgEl) {
      var onImgFail = function () {
        var btn = imgEl.closest(".project-media-btn");
        var mediaWrap = imgEl.closest(".project-media");
        var fallback = mediaWrap ? mediaWrap.querySelector(".project-fallback-wrap") : null;
        if (btn) btn.hidden = true;
        if (fallback) fallback.hidden = false;
      };
      imgEl.addEventListener("error", onImgFail);
      if (imgEl.complete && imgEl.naturalWidth === 0) {
        onImgFail();
      }
    });

    // Lightbox triggers & modal
    state.lightboxOpen = false;
    document.querySelectorAll("[data-lightbox-src]").forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        openLightbox(
          trigger.getAttribute("data-lightbox-src"),
          trigger.getAttribute("data-lightbox-title"),
          trigger.getAttribute("data-lightbox-caption")
        );
      });
    });

    var lightboxOverlay = document.getElementById("lightbox-overlay");
    var lightboxClose = document.getElementById("lightbox-close");
    if (lightboxClose) {
      lightboxClose.addEventListener("click", function () {
        closeLightbox(true);
      });
    }
    if (lightboxOverlay) {
      lightboxOverlay.addEventListener("click", function (e) {
        if (e.target === lightboxOverlay) closeLightbox(true);
      });
    }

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

  function syncSocialPreviewMetadata(config, content) {
    if (!config.socialImageToggle || !content.profile) return;
    var ogImg = content.profile.ogImage;
    var personImg = content.profile.personImage || ogImg;
    var head = document.head;
    if (!head || !ogImg) return;

    function upsertMeta(attrName, attrValue, contentVal) {
      var selector = 'meta[' + attrName + '="' + attrValue + '"]';
      var el = head.querySelector(selector);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attrName, attrValue);
        head.appendChild(el);
      }
      el.setAttribute("content", contentVal);
    }

    upsertMeta("property", "og:image", ogImg);
    upsertMeta("name", "twitter:card", "summary_large_image");
    upsertMeta("name", "twitter:image", ogImg);

    var jsonLdEl = document.getElementById("person-jsonld");
    if (jsonLdEl && personImg) {
      try {
        var data = JSON.parse(jsonLdEl.textContent);
        data.image = personImg;
        jsonLdEl.textContent = JSON.stringify(data, null, 2);
      } catch (e) {
        // ignore invalid JSON-LD
      }
    }
  }

  function renderApp() {
    var validation = C.validateSiteData();
    if (!validation.ok) {
      C.renderContentError(app, validation);
      return;
    }

    var config = global.SITE_CONFIG;
    var content = global.SITE_CONTENT;
    syncSocialPreviewMetadata(config, content);
    var sections = getActiveSections(config, content);

    var workCandidate = sections.find(function (s) {
      return s.id === "projects" || s.id === "caseStudies" || s.id === "experience";
    });
    var firstWorkId = workCandidate ? workCandidate.id : "";

    var renderers = {
      about: function (s) { return renderAbout(s, content); },
      skills: function (s) { return renderSkills(s, content); },
      experience: function (s) { return renderExperience(s, content); },
      caseStudies: function (s) { return renderCaseStudies(s, content, config); },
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
      '<div class="scroll-progress" id="scroll-progress" aria-hidden="true"></div>' +
      renderHeader(content.profile, sections, content, config) +
      '<main id="main-content">' +
      renderHero(content.profile, config, firstWorkId, content) +
      renderImpact(content, config) +
      sectionsHtml +
      "</main>" +
      renderFooter(content) +
      renderSwitchPanel(config, content) +
      renderCommandPalette(config, content) +
      renderLightbox() +
      renderCopyToast();

    setupInteractions(config, sections, content);
  }

  renderApp();
})(window);
