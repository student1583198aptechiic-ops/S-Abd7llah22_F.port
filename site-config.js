/* ==========================================================================
   Verified portfolio configuration.

   Only values in this file are rendered. Empty values keep the related button
   or section hidden, so the site never shows a fake link, statistic, or success
   message. See README.md before enabling anything.
   ========================================================================== */

window.SITE_CONFIG = {
  identity: {
    name: "Sheikh Abdullah Faisal",
    role: "Full Stack Web Developer",
    email: "abd7llah22@gmail.com",
    location: "Karachi, Pakistan",
  },

  /* Add a real image to assets/profile-photo.* and enable this. */
  profilePhoto: {
    enabled: false,
    file: "assets/profile-photo.jpg",
    alt: "Portrait of Sheikh Abdullah Faisal",
  },

  /* The user-supplied CV PDF lives in assets/cv/. */
  cv: {
    enabled: true,
    file: "assets/cv/Sheikh-Abdullah-Faisal-CV.pdf",
    label: "Sheikh-Abdullah-Faisal-CV.pdf",
  },

  /* Verified GitHub profile (checked against the GitHub API). */
  github: {
    enabled: true,
    profileUrl: "https://github.com/student1583198aptechiic-ops",
    username: "student1583198aptechiic-ops",
    showContributions: false,
  },

  /* Verified WhatsApp number supplied by the user. */
  whatsapp: {
    enabled: true,
    number: "+923043878378",
    display: "0304-3878378",
    message: "Hello Abdullah, I found your portfolio and would like to talk.",
  },

  /* Verified public profiles only. */
  social: [
    {
      label: "GitHub",
      url: "https://github.com/student1583198aptechiic-ops",
    },
  ],

  /* No form endpoint was supplied. The form uses a truthful mailto handoff. */
  contact: {
    endpoint: "",
    method: "POST",
  },

  /* Verified repository URLs. Empty values hide Source Code buttons.
     Extra keys are public repositories shown in the GitHub section only. */
  repositories: {
    "sports-store": "https://github.com/student1583198aptechiic-ops/Web-project-",
    "jquery-effects": "https://github.com/student1583198aptechiic-ops/Web-project-",
    "contact-form": "https://github.com/student1583198aptechiic-ops/Web-project-",
    "marksheet-generator": "https://github.com/student1583198aptechiic-ops/Web-project-",
    "todo-app": "https://github.com/student1583198aptechiic-ops/Web-project-",
    "hotel-management": "",
    fixnear: "https://github.com/student1583198aptechiic-ops/fixnear",
    "logix-360": "",
    "pixelforge-pro": "https://github.com/student1583198aptechiic-ops/PIXELFORGE-PRO",
    skycast: "https://github.com/student1583198aptechiic-ops/SkyCast",
    findit: "https://github.com/student1583198aptechiic-ops/findit-lost-and-found",
    signifyai: "https://github.com/student1583198aptechiic-ops/SignifyAI.abd",
  },

  /* Verified deployed URLs. Empty values use the bundled local demo instead. */
  liveDemos: {
    "sports-store": "",
    "jquery-effects": "",
    "contact-form": "",
    "marksheet-generator": "",
    "todo-app": "",
    "hotel-management": "",
    "fixnear": "",
    "logix-360": "",
  },

  certificates: [
    {
      title: "Web Development Internship",
      issuer: "NovaStack Hub",
      detail: "2-month remote internship · 01 June – 31 July 2026",
      file: "assets/certificates/novastack-web-development-internship.pdf",
      id: "NSH-2026-AJEJJ9",
    },
  ],
};
