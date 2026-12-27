window.SITE_CONTENT = {
  profile: {
    name: "Kollimarla Jagadeep",
    initials: "KJ",
    eyebrow: "Hi, I am",
    headline: "Backend-Focused Full-Stack Engineer | Java, Spring Boot, Microservices, Angular",
    title: "Senior Software Engineer",
    employer: "HSBC Software Development",
    location: "Hyderabad, Telangana, India",
    careerStart: "2021-09",
    photo: "assets/img/profile.jpg",
    ogImage: "https://tejajagadeep.github.io/assets/img/og-image.jpg",
    personImage: "https://tejajagadeep.github.io/assets/img/og-image.jpg",
    email: "teja.jagadeep@gmail.com",
    website: "https://tejajagadeep.github.io/",
    linkedin: "https://www.linkedin.com/in/kollimarla-jagadeep/",
    github: "https://github.com/tejajagadeep",
    portfolioRepo: "https://github.com/tejajagadeep/tejajagadeep.github.io",
    resumePdf: "",
    resumeRole: "Senior Software Engineer",
    resumeSpecialty: "Backend-focused Full-Stack (Java, Spring Boot, Angular)",
    resumeSummary:
      "Senior Software Engineer with {years}+ years of experience building Java and Spring Boot microservices and full-stack applications for banking. Cut document data generation by 85-90%, fixed a gateway timeout that had been open for over a year, and resolved 1,000+ production incidents at the root cause. Experienced with Kubernetes on GCP, plus Power Automate and Dataverse integrations. Learn complex systems quickly, explain them clearly and have trained 20+ engineers."
  },

  impact: [
    {
      value: "{years}+",
      label: "years in banking technology"
    },
    {
      value: "85-90%",
      label: "faster document data generation (30s to 2-5s)"
    },
    {
      value: "1,000+",
      label: "production incidents resolved at the root cause"
    },
    {
      value: "70+",
      label: "repositories in the platform I support"
    },
    {
      value: "20+",
      label: "engineers trained"
    },
    {
      value: "1,123",
      label: "DSA problems solved on Scaler"
    }
  ],

  about: {
    title: "About",
    subtitle: "",
    paragraphs: [
      "I am a Senior Software Engineer at HSBC Software Development with {years}+ years of experience building backend services and full-stack applications for banking. My focus is Java and Spring Boot microservices, especially the parts of a system where performance and reliability matter most.",
      "I like understanding how systems work underneath and how their parts connect. I pick up complex platforms quickly (I learned a 70+ repository platform on my own in two weeks), I enjoy the problems others get stuck on, and I fix root causes rather than symptoms. With experience across Angular front ends, Spring Boot microservices and Power Automate integrations, I can follow a problem through the whole stack.",
      "I take ownership of what I build, and teammates come to me for technical guidance and clear explanations of complex concepts; I have trained 20+ engineers. I decided to become a software engineer at seven and never changed course. Next, I want to grow into a Senior Software Architect who designs complete, high-quality solutions."
    ],
    aimingFor: [
      "SDE-2 / SDE-3",
      "Consultant Specialist",
      "Tech Lead"
    ],
    longTermGoal: "Senior Software Architect",
    coreStack: ["Java", "Spring Boot", "Angular", "Microservices", "AWS"]
  },

  skills: {
    title: "Skills",
    subtitle: "Backend-first, with hands-on experience across the full stack. My core five are highlighted.",
    core: ["Java", "Spring Boot", "Angular", "Microservices", "AWS"],
    groups: [
      {
        name: "Backend",
        items: [
          "Java",
          "Spring Boot",
          "Spring Security",
          "Spring Cloud",
          "Microservices",
          "REST APIs",
          "OpenFeign",
          "Resilience4j",
          "Hibernate/JPA",
          "Apache Kafka",
          "Maven"
        ]
      },
      {
        name: "Frontend",
        items: ["Angular", "TypeScript", "JavaScript", "HTML", "CSS"]
      },
      {
        name: "Data",
        items: ["SQL", "MySQL", "MongoDB", "Dataverse"]
      },
      {
        name: "Cloud & DevOps",
        items: [
          "AWS",
          "GCP",
          "Kubernetes",
          "Docker",
          "Jenkins",
          "GitHub Actions",
          "CI/CD",
          "Git",
          "Splunk"
        ]
      },
      {
        name: "Automation",
        items: [
          "Power Automate",
          "Power Apps (Canvas debugging & integration)"
        ]
      },
      {
        name: "Testing & practices",
        items: [
          "JUnit",
          "Mockito",
          "System Design",
          "Design Patterns",
          "DSA",
          "Agile/Scrum",
          "Code Reviews",
          "AI-assisted development",
          "Python",
          "Dart/Flutter"
        ]
      }
    ]
  },

  experience: {
    title: "Experience",
    subtitle: "Building banking technology since 2021, from full-stack delivery to backend platforms and automation.",
    jobs: [
      {
        role: "Senior Software Engineer",
        company: "HSBC Software Development",
        city: "Hyderabad",
        start: "2025-07",
        end: "Present",
        context:
          "Enterprise credit-approval platform (70+ repositories): Spring Boot microservices behind a Power Apps, Dataverse and Power Automate front end, integrated with an IBM i (AS/400) system of record.",
        bullets: [
          "Shipped **enhancements across 6+ repositories and flows**, including a team-built decision-workflow service (recommend, approve, concur, reject, withdraw) and a standalone document-data endpoint. Maintain the external-channel proposal pipeline and the data service in front of the IBM i system.",
          "Cut document data generation from **~30s to 2-5s (85-90% faster)** by consolidating **50+ Dataverse table reads** from the UI into a single API with caching, asynchronous parallel calls and memory-efficient processing.",
          "Achieved **100% approval sync reliability** by fixing a gateway timeout between Dataverse and the IBM i system that had been open for **over a year**, replacing the blocking call with time-bounded asynchronous polling.",
          "Resolved **1,000+ production incidents** at the root cause, working directly with users to unblock failed approvals. Own development and deployments (Jenkins, Kubernetes on GCP).",
          "Build and support Power Automate cloud flows called from Canvas apps (error handling, retries, approvals, child flows, environment variables) and debug the Canvas apps together with the app team.",
          "Learned the platform on my own in **two weeks**, then trained **20+ engineers** on it. Wrote AI assistant skill files for my team covering **70+ repositories** and incident triage, and used them to improve another team's AI agent. Recognised with a **Pat on the Back award, Q1 2026**."
        ],
        tech: [
          "Java 8",
          "Java 21",
          "Spring Boot",
          "OpenFeign",
          "Power Automate",
          "Dataverse",
          "Jenkins",
          "Kubernetes",
          "GCP",
          "Splunk"
        ]
      },
      {
        role: "Full Stack Engineer",
        company: "Cognizant Technology Solutions",
        city: "Hyderabad",
        start: "2021-09",
        end: "2025-07",
        context:
          "Security-token platform for a large banking client: it issues tokens to internal applications, which use them to call each other's APIs.",
        bullets: [
          "Built a Spring Boot automation to detect risky tokens: tokens of decommissioned applications, tokens still used by test applications, and production tokens used in lower environments.",
          "Ran an attestation campaign across **250+ applications** and **~200 application owners**, building a Spring Boot reporting tool that checked the data through APIs instead of slow manual checks and cut processing time by **70%**.",
          "Automated prerequisite checks for tickets, cutting each from **~1 hour to 5 minutes** and saving **100+ hours a month** across **450+ tickets**.",
          "Delivered **8+ web applications** (Angular, Spring Boot, REST APIs) with **85% code coverage**, and made responses **20% faster** through caching and table refactoring.",
          "Contributed to the platform migration and mentored **9 junior developers** on Spring Boot, Git and AWS deployment.",
          "Interviewed **18 candidates (7 hired)** and conducted code reviews in Agile teams."
        ],
        tech: [
          "Java",
          "Spring Boot",
          "Angular",
          "TypeScript",
          "SQL",
          "REST APIs",
          "AWS",
          "Git"
        ]
      },
      {
        role: "Software Engineering Intern",
        company: "Cognizant Technology Solutions",
        city: "Kochi",
        start: "2021-03",
        end: "2021-08",
        context: "",
        bullets: [
          "Built and deployed an application from scratch with cross-functional teams using Java, Spring Boot, SQL, Angular, AWS.",
          "Recognised for completing a case study in **one week**."
        ],
        tech: ["Java", "Spring Boot", "SQL", "Angular", "AWS"]
      }
    ]
  },

  caseStudies: {
    title: "Case studies",
    subtitle: "Real problems I have solved at work, with confidential details removed.",
    items: [
      {
        title: "Ending a year-long gateway timeout",
        highlight: {
          value: "100%",
          label: "Approval sync reliability"
        },
        comparison: {
          beforeLabel: "Before",
          beforeValue: "Blocking call -> timed out (1+ yr)",
          beforePct: 22,
          afterLabel: "After",
          afterValue: "Async polling -> 100% sync",
          afterPct: 100
        },
        flow: [
          "Start operation",
          "Poll status at intervals (<=1 hr)",
          "Continue on success or mark failed"
        ],
        problem:
          "Approval actions had to be written through a gateway to a legacy IBM i system; some steps took far longer than the gateway allowed, so calls timed out and approvals fell out of sync.",
        approach:
          "Replaced the long blocking call with graceful asynchronous polling: start the operation, check its status at intervals for up to one hour, then continue on success or mark it failed for follow-up.",
        result:
          "100% approval sync reliability, closing a problem that had been open for over a year.",
        tech: ["Java", "Spring Boot", "REST", "Power Automate", "Dataverse"],
        articleUrl: ""
      },
      {
        title: "From 30 seconds to 2-5 seconds",
        highlight: {
          value: "85-90%",
          label: "Faster document data (30s to 2-5s)"
        },
        comparison: {
          beforeLabel: "Before",
          beforeValue: "~30s (50+ UI table reads)",
          beforePct: 100,
          afterLabel: "After",
          afterValue: "2-5s (1 Spring Boot API)",
          afterPct: 14
        },
        flow: [
          "Single UI call",
          "Spring Boot API + cache",
          "Parallel Dataverse reads",
          "2-5s PDF data"
        ],
        problem:
          "A low-code app assembled proposal document (PDF) data itself from 50+ Dataverse tables using nested loops, so generation took around 30 seconds.",
        approach:
          "Moved the work into one Spring Boot API with caching, asynchronous parallel calls and memory-efficient processing. The app now makes one call and gets the same output.",
        result: "Generation time dropped to 2-5 seconds (85-90% faster).",
        tech: [
          "Java",
          "Spring Boot",
          "Dataverse Web API",
          "Caching",
          "CompletableFuture"
        ],
        articleUrl: ""
      },
      {
        title: "Making a 70+ repo platform easier to support with AI",
        highlight: {
          value: "70+",
          label: "Repositories covered by AI skills"
        },
        comparison: {
          beforeLabel: "Before",
          beforeValue: "Slow onboarding & manual triage",
          beforePct: 100,
          afterLabel: "After",
          afterValue: "AI skills across 70+ repos (Q1 2026 award)",
          afterPct: 35
        },
        flow: [
          "Learn 70+ repos",
          "Write AI skill & triage files",
          "Improve team & cross-team AI agent"
        ],
        problem:
          "The platform was large and complex, which slowed down onboarding new joiners and triaging incidents.",
        approach:
          "Wrote AI assistant skill files for my team that describe how the repositories work and how to triage production bugs, then used them to improve another team's AI agent.",
        result:
          "Faster delivery and onboarding, recognised with a Pat on the Back award (Q1 2026).",
        tech: ["GitHub Copilot", "AI-assisted development"],
        articleUrl: ""
      },
      {
        title: "Cleaning up security tokens across 250+ apps",
        highlight: {
          value: "70%",
          label: "Faster processing across 250+ apps"
        },
        comparison: {
          beforeLabel: "Before",
          beforeValue: "Manual checks across 250+ apps",
          beforePct: 100,
          afterLabel: "After",
          afterValue: "70% faster via APIs (~200 owners)",
          afterPct: 30
        },
        flow: [
          "Check token data via APIs",
          "Flag stale, test & wrong-env tokens",
          "Attest with ~200 owners"
        ],
        problem:
          "Tokens were still active for decommissioned apps, used by test apps, or used from the wrong environment, and checking 250+ apps by hand would have taken a very long time.",
        approach:
          "Built a Spring Boot tool that checked token data through APIs and generated reports, then ran an attestation campaign with ~200 application owners.",
        result: "70% faster processing and a clear, actionable list of gaps to fix.",
        tech: ["Java", "Spring Boot", "REST APIs"],
        articleUrl: ""
      }
    ]
  },

  writing: {
    title: "Writing",
    subtitle: "Notes and deep dives on backend engineering and problem solving.",
    articles: []
  },

  projects: {
    title: "Projects",
    subtitle: "Projects I build to solve real problems, learn new technologies and show how I approach engineering.",
    featured: [
      {
        name: "Purchase Tracker",
        status: "In daily use",
        image: "assets/img/purchase-tracker.png",
        summary:
          "A personal finance app I built because Play Store apps were full of ads and could not be customised. I use it every day to plan and track my spending.",
        resumeSummary:
          "Offline-first personal finance app for daily spending tracking, reusable templates, JSON backup/restore, and GitHub sync across web and Android.",
        highlights: [
          "Planned vs actual spend and savings",
          "Groups, sub-groups and a calendar of daily totals",
          "Reusable templates for recurring lists",
          "100% offline with JSON backup and restore",
          "Optional GitHub repository sync to keep web and Android (APK) data in sync"
        ],
        tech: ["Flutter", "Dart", "Material 3"],
        codeUrl: "https://github.com/tejajagadeep/purchase-tracker",
        apkUrl: "https://drive.google.com/file/d/1vhADFM6osNEQ6-aTiv8TbtGVl0Pm3EKH/view?usp=sharing",
        demoUrl: "https://tejajagadeep.github.io/purchase-tracker-web/",
        videoUrl: "",
        resumeInclude: true
      },
      {
        name: "Movie App",
        status: "Learning project",
        image: "assets/img/movie-listing.png",
        summary:
          "A microservices system I built to learn Spring Cloud, Kafka, Docker and AWS deployment end to end.",
        resumeSummary:
          "End-to-end microservices platform with JWT API gateway, service discovery, Kafka eventing, MySQL/MongoDB, Zipkin tracing, and Docker on AWS.",
        highlights: [
          "API gateway with JWT validation",
          "Service discovery and central config",
          "Kafka events between services, MySQL and MongoDB",
          "Zipkin tracing, CI/CD with GitHub Actions and Docker to AWS"
        ],
        tech: [
          "Angular",
          "Spring Boot",
          "Spring Cloud",
          "Kafka",
          "MySQL",
          "MongoDB",
          "Docker",
          "AWS"
        ],
        codeUrl: "https://github.com/tejajagadeep/movie-app",
        demoUrl: "",
        videoUrl: "https://youtu.be/j3HoZmhHORE",
        resumeInclude: true
      },
      {
        name: "resilient-async-gateway",
        status: "Coming soon",
        visible: false,
        image: "",
        summary:
          "A public demo of the async request-reply pattern for slow, flaky downstream systems: 202 + polling, retries, circuit breaker, deadlines and a dead-letter topic.",
        highlights: [],
        tech: ["Java 21", "Spring Boot", "Kafka", "PostgreSQL", "Docker"],
        codeUrl: "",
        demoUrl: "",
        videoUrl: "",
        resumeInclude: false
      },
      {
        name: "This portfolio",
        status: "Live",
        image: "assets/img/portfolio-web.png",
        summary:
          "A fast, dependency-free static site in plain HTML, CSS and JavaScript. All content lives in one data file, every section can be toggled, and the printable resume is built from the same content.",
        highlights: [],
        tech: ["HTML", "CSS", "JavaScript", "GitHub Pages"],
        codeUrl: "https://github.com/tejajagadeep/tejajagadeep.github.io",
        demoUrl: "",
        videoUrl: "",
        resumeInclude: false
      }
    ],
    learningLabTitle: "Learning lab - smaller projects I built to practise",
    learningLabBaseUrl: "https://github.com/tejajagadeep/",
    learningLabMoreUrl: "https://github.com/tejajagadeep",
    learningLab: [
      {
        name: "online-banking-app",
        summary: "Full-stack banking practice project",
        tech: ["Spring Boot", "Angular", "MySQL"]
      },
      {
        name: "project-management-portal",
        summary: "Project enrolment and activity management case study",
        tech: ["Java", "Spring Boot"]
      },
      {
        name: "spring-microservice-security",
        summary: "OAuth2 and Spring Security across microservices",
        tech: ["Java 21", "Spring Security"]
      },
      {
        name: "patient-data-processor",
        summary: "Data processing with graphical representation",
        tech: ["Java"]
      },
      {
        name: "excel-to-sql-convertor",
        summary: "Import account details from Excel into a database",
        tech: ["TypeScript", "H2"]
      },
      {
        name: "online-music-player",
        summary: "Search tracks and save favourites",
        tech: ["HTML", "JavaScript"]
      }
    ]
  },

  credentials: {
    title: "Credentials",
    subtitle: "Certifications, recognition, and academic background.",
    certifications: [
      {
        name: "GitHub Copilot (GH-300)",
        issuer: "Microsoft",
        year: "2026",
        inProgress: false,
        url: "https://learn.microsoft.com/en-us/users/kollimarlajagadeep-1061/credentials/95bcae6988fbce70",
        image: ""
      },
      {
        name: "White Belt 2025 - Java Spring API - LMS",
        issuer: "Secure Code Warrior",
        year: "2025",
        inProgress: false,
        url: "https://lnkd.in/p/ghbmUppT",
        image: ""
      },
      {
        name: "Power Apps Developer White Belt Certification",
        issuer: "HSBC",
        year: "2025",
        inProgress: false,
        url: "https://lnkd.in/p/ggXjDJiG",
        image: ""
      },
      {
        name: "Cognizant GenC Next - FSE1 Accreditation",
        issuer: "Cognizant Technology Solutions",
        year: "2022",
        inProgress: false,
        url: "",
        image: ""
      },
      {
        name: "AWS Certified Cloud Practitioner",
        issuer: "Amazon Web Services",
        year: "2023",
        inProgress: false,
        url: "https://lnkd.in/p/g6--jANn",
        image: ""
      },
      {
        name: "Power Platform Fundamentals (PL-900)",
        issuer: "Microsoft",
        year: "",
        inProgress: true,
        url: "",
        image: ""
      }
    ],
    certificationsNote: "Selected highlights shown above — 100+ verified courses and accreditations across platforms.",
    certificationsMoreLabel: "Full list on LinkedIn",
    certificationsMoreUrl: "https://www.linkedin.com/in/kollimarla-jagadeep/details/certifications/",
    achievements: [
      {
        title: "Pat on the Back award",
        detail: "HSBC Software Development, Q1 2026"
      },
      {
        title: "Scaler: 1,123 DSA problems solved",
        detail: "best contest rank 1 of 13 (Oct 2024), 150-day best streak"
      },
      {
        title: "Case study completed in one week",
        detail: "recognised at Cognizant Technology Solutions"
      }
    ],
    resumeAchievements: [
      "Pat on the Back award, HSBC Software Development (Q1 2026)",
      "Scaler: 1,123 DSA problems solved, ranked 1st in a contest (Oct 2024), 150-day streak"
    ],
    education: [
      {
        degree: "B.Tech Bachelor of Technology, Computer Science & Engineering",
        school: "Lovely Professional University",
        period: "Aug 2017 - Mar 2021",
        grade: "CGPA 7.41",
        resumeLine:
          "B.Tech, Computer Science and Engineering - Lovely Professional University, 2021"
      },
      {
        degree: "Intermediate, MPC (Mathematics, Physics, Chemistry)",
        school: "Narayana Junior College, Kukatpally",
        period: "2015-2017",
        grade: "94.3%"
      },
      {
        degree: "10th (SSC)",
        school: "Nagarjuna Talent School, Medchal",
        period: "2014-2015",
        grade: "GPA 9.0"
      }
    ],
    languages: ["English", "Telugu", "Hindi"]
  },

  beyondCode: {
    title: "Beyond code",
    subtitle: "Away from the keyboard I keep things simple: good films, the gym, the open road and gaming.",
    hobbies: [
      {
        icon: "film",
        title: "Films",
        description: "I watch a lot of movies across languages."
      },
      {
        icon: "dumbbell",
        title: "Fitness",
        description: "Working out keeps me focused and disciplined."
      },
      {
        icon: "bike",
        title: "Motorbike rides",
        description: "Riding is how I reset."
      },
      {
        icon: "gamepad",
        title: "Gaming",
        description: "I enjoy gaming to relax, unwind, and explore new challenges and experiences."
      }
    ],
    rides: [],
    stories: []
  },

  contact: {
    eyebrow: "What's next?",
    title: "Let's talk",
    text: "I am always open to conversations about backend roles, system design and challenging engineering problems. Email or LinkedIn is the fastest way to reach me.",
    freelanceNote: "I am also open to selected freelance work."
  },

  footer: {
    builtWith: "Built with HTML, CSS and JavaScript - Hosted on GitHub Pages"
  },

  notFound: {
    code: "404",
    title: "Page not found",
    message: "The page you are looking for does not exist or may have moved.",
    backLabel: "Back to home"
  },

  ui: {
    openToFreelanceBadge: "Open to freelance",
    heroCtaWork: "View my work",
    heroCtaResume: "Resume",
    heroCtaContact: "Contact",
    heroAimingLabel: "Aiming for >",
    impactRegionLabel: "Career impact highlights",
    copyEmailLabel: "Copy email",
    copyEmailCopied: "Copied!",
    copyEmailToast: "Email copied to clipboard",
    copyEmailFallback: "Copy email manually:",
    cmdButtonLabel: "Search",
    cmdTitle: "Command menu",
    cmdPlaceholder: "Jump to section, copy email, theme...",
    cmdEmpty: "No matching commands found.",
    cmdGroupSections: "Jump to section",
    cmdGroupActions: "Actions",
    cmdGroupSocial: "Links",
    cmdActionCopyEmail: "Copy email address",
    cmdActionResume: "Open printable resume",
    cmdActionTheme: "Toggle light / dark theme",
    cmdActionTop: "Jump to top",
    aboutAimingLabel: "What I am aiming for",
    aboutGoalLabel: "Long-term goal",
    aboutStackLabel: "Core stack",
    expShowMore: "Show more",
    expShowLess: "Show less",
    caseStudyBadge: "Case study",
    caseProblemLabel: "Problem",
    caseApproachLabel: "Approach",
    caseResultLabel: "Result",
    caseFlowLabel: "How it works",
    caseArticleLabel: "Read the full story",
    projectCodeLabel: "Code",
    projectApkLabel: "Download APK",
    projectDemoLabel: "Live app",
    projectVideoLabel: "Video",
    lightboxExpandLabel: "Preview",
    certPreviewLabel: "View certificate",
    learningLabMoreLabel: "More on GitHub",
    certificationsTitle: "Certifications",
    certInProgressBadge: "In progress",
    achievementsTitle: "Achievements",
    educationTitle: "Education",
    languagesLabel: "Languages:",
    ridesTitle: "Motorbike rides",
    storiesTitle: "Stories",
    storyBadge: "Wattpad",
    contactEmailBtn: "Email me",
    contactLinkedinBtn: "Connect on LinkedIn",
    switchPanelTitle: "Owner toggle preview",
    switchPanelBtn: "Toggles",
    resumeBackBtn: "Back to site",
    resumeDownloadBtn: "Download PDF",
    resumePrintBtn: "Print / Save as PDF",
    resumeSummaryHeading: "Summary",
    resumeSkillsHeading: "Skills",
    resumeExperienceHeading: "Experience",
    resumeProjectsHeading: "Projects",
    resumeTechLabel: "Tech:",
    resumeDemoLabel: "Live app",
    resumeApkLabel: "Android APK",
    resumeVideoDemoLabel: "Video demo",
    resumeCertsHeading: "Certifications",
    resumeInProgressLabel: "In progress:",
    resumeAchEduHeading: "Achievements & Education",
    backToTopLabel: "Back to top"
  }
};
