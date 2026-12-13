window.SITE_CONFIG = {
  // Feature & section toggles (every switch name ends in Toggle)

  // Shows or hides the 6-card Impact metrics band right below the hero.
  impactToggle: true,
  // Animates numbers in the Impact metrics band counting up on scroll (static when reduced motion is enabled).
  impactCountUpToggle: true,
  // Shows or hides the About section (background bio and core strengths).
  aboutToggle: true,
  // Shows or hides the Skills section (grouped technical skills and tools).
  skillsToggle: true,
  // Shows or hides the Experience timeline section (roles, context, expandable bullets, and tech tags).
  experienceToggle: true,
  // Shows or hides the Case studies deep-dive section.
  caseStudiesToggle: true,
  // Shows or hides the before/after comparison bars and "How it works" flow diagrams inside case study cards.
  caseVisualsToggle: true,
  // Shows or hides the Projects section (featured engineering projects).
  projectsToggle: true,
  // Displays real project screenshots with click-to-zoom lightbox on featured project cards instead of abstract previews.
  projectImagesToggle: true,
  // Shows or hides the Credentials section (certifications, achievements, education, and languages).
  credentialsToggle: true,
  // Shows a "View certificate" lightbox preview button on certifications that have an image path set.
  certImagesToggle: true,
  // Shows the earned year next to certifications on both the portfolio site and the printable resume.
  certYearsToggle: false,
  // Shows or hides the Beyond code section.
  beyondCodeToggle: true,
  // Shows or hides the Contact section and links.
  contactToggle: true,
  // Shows or hides the Learning Lab secondary project cards inside the Projects section.
  learningLabToggle: true,
  // Displays the hero profile photo (falls back to initials monogram when off or missing).
  photoToggle: true,
  // Shows the "Aiming for >" cycling target-roles line in the hero (static when reduced motion is enabled).
  heroRolesToggle: true,
  // Enables the Ctrl+K / Cmd+K quick-search command menu in the header for sections, actions, and social links.
  commandPaletteToggle: true,
  // Shows the "Copy email" button in Contact (and adds Copy email to the command menu) with a confirmation toast.
  copyEmailToggle: true,

  // Shows or hides the Writing articles/notes section (placeholder section).
  writingToggle: false,
  // Shows or hides the motorbike rides strip inside the Beyond code section.
  ridesToggle: false,
  // Shows or hides the personal stories strip inside the Beyond code section.
  storiesToggle: false,
  // Displays academic grades/CGPA on education entries in the Credentials section.
  cgpaToggle: false,
  // Displays the "Open to freelance" badge in the hero and the freelance note in the Contact section.
  openToFreelanceToggle: false,
  // Injects social og:image, twitter:image (large image card), and JSON-LD Person.image tags once og-image.jpg is ready.
  socialImageToggle: false,
  // Shows the floating bottom-right "Toggles" owner preview drawer to test toggles live in the browser.
  switchPanelToggle: false,

  // Render order for numbered main sections
  sectionOrder: [
    "about",
    "skills",
    "experience",
    "caseStudies",
    "writing",
    "projects",
    "credentials",
    "beyondCode",
    "contact"
  ]
};
