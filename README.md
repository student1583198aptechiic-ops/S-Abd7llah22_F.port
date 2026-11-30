# Sheikh Abdullah Faisal — Portfolio

A static, dark-blue editorial portfolio for **Sheikh Abdullah Faisal**, Full Stack Web Developer based in Karachi, Pakistan.

The site keeps the original project's monogram portrait, editorial typography, marquee, scroll effects and light/dark theme, while replacing fake statistics, fake links and fake form success states with honest, working content.

## What is included

- Responsive single-page portfolio with About, Skills, Projects, Education, Certifications, GitHub (conditional) and Contact sections.
- Dark-blue default theme plus a light theme. The choice is saved in `localStorage`.
- Eight project cards: five working local demos and three clearly labelled full-stack showcases.
- Project detail modal with real screenshots, technology lists, status labels and "Open local demo" actions.
- Each demo has its own theme (sport orange, cyber violet, teal paper, academic indigo, focus mint) while sharing one accessible layout.
- One verified certificate: NovaStack Hub Web Development Internship, 01 June – 31 July 2026.
- A real CV PDF is included with a working Download CV button.
- Honest contact form with inline validation and a truthful `mailto:` handoff, plus a verified WhatsApp link.
- Verified GitHub profile, public repositories, social link, CV and WhatsApp are configured. Only unsupplied deployment links stay hidden.

## Run locally

There is no build step and no `package.json` requirement.

### Option 1 — open the file

Open `index.html` in a modern browser. Most features work, including LocalStorage.

### Option 2 — use a local web server (recommended)

From this folder, run either:

```bash
python -m http.server 8000
```

or:

```bash
npx serve .
```

Then open <http://localhost:8000> or the URL printed by `serve`.

A local server is recommended because some browsers restrict LocalStorage and resources on `file://` URLs.

## Folder structure

```text
urgWPC-portfolio/
├── index.html                  # Main portfolio page
├── styles.css                  # Dark-blue editorial design system
├── script.js                   # Theme, navigation, modal, filters, form, effects
├── assets/
│   ├── site-config.js          # All verified links and optional content
│   ├── favicon.svg
│   ├── certificates/
│   │   └── novastack-web-development-internship.pdf
│   ├── cv/                     # User-supplied CV PDF, enabled in config
│   └── screenshots/            # Real demo captures + honest showcase previews
│       ├── sports-store.png
│       ├── jquery-effects.png
│       ├── contact-form.png
│       ├── marksheet-generator.png
│       ├── todo-app.png
│       ├── hotel-management.svg
│       ├── fixnear.svg
│       └── logix-360.svg
├── projects/
│   ├── demo.css                # Shared demo styling
│   ├── sports-store.js         # Shared catalog/cart logic
│   ├── sports-home.html
│   ├── sports-shop.html
│   ├── sports-about.html
│   ├── sports-contact.html
│   ├── sports-product.html
│   ├── jquery-effects.html
│   ├── contact-form.html
│   ├── marksheet.html
│   └── todo.html
└── README.md
```

## Configure real links

All external or optional data lives in `assets/site-config.js`. Empty values keep buttons and sections hidden, so the site never displays a fake link or claim.

| Config key | What to add |
| --- | --- |
| `identity` | Already set to the verified name, role, email and location. |
| `profilePhoto` | Put a real photo in `assets/` and set `enabled: true`. Until then the `S.` monogram is shown. |
| `cv` | Enabled. Points to `assets/cv/Sheikh-Abdullah-Faisal-CV.pdf`, the user-supplied CV. Both Download CV buttons work. |
| `github` | Enabled with the verified profile `student1583198aptechiic-ops`. The nav link and GitHub section are shown only when this is configured. |
| `whatsapp` | Enabled with the verified number `0304-3878378` (`wa.me/923043878378`). `display` controls the visible label; the script normalises a leading `0` to Pakistan's country code. |
| `social` | GitHub is already listed. Add objects like `{ label: "LinkedIn", url: "https://..." }` for other verified profiles only. |
| `contact.endpoint` | Set a real POST endpoint if you want server-side delivery. Without one, the form only opens the user's email app and says so. |
| `repositories` | Verified repository URLs per project. The five working demos point to their files in `Web-project-`; FIXNEAR points to its own README-only repository. Extra keys add public repositories to the GitHub section. Source Code buttons stay hidden for empty values. |
| `liveDemos` | Verified deployment URLs. Empty values use the bundled local demo and label it "Open demo", not "Live demo". |
| `certificates` | Verified credentials. The NovaStack certificate is already configured. |

## Demo projects

| Project | Theme | Working behaviour |
| --- | --- | --- |
| Sports Store | Warm orange on charcoal | Shared catalog data across Home, Shop, About, Contact and Product Detail pages; category filter; search; product detail; persistent cart with quantity controls and total. |
| jQuery Effects Playground | Neon violet on cyber purple | Show, hide, toggle, fade, slide and animate controls with an event log. Built with plain JavaScript, not a fake CDN demo. |
| Contact Form | Calm teal on light paper | Name, email, subject and message validation; inline accessible errors; truthful email handoff. No fake "message received" state. |
| Marksheet Generator | Academic indigo on exam paper | Whole-number validation from 0–100, total, percentage, grade and a printable marksheet. |
| Todo Application | Mint on deep forest green | Add, edit, complete, delete and filter tasks; LocalStorage persistence; clear completed tasks. |

Themes are defined once in `projects/demo.css` and selected by `data-demo-theme` on each demo's `<body>`. The main portfolio theme (dark blue / light) is separate and unchanged.

## Showcase projects

The three larger projects are shown with honest status labels:

- **Hotel Management System** — the supplied repository currently contains a React 19 + Vite foundation with a state-driven counter. No hotel workflows, API or database are implemented yet. It is labelled "In development — foundation only".
- **FIXNEAR** — service marketplace concept. No implementation was supplied, so it is labelled "Planned".
- **LOGIX 360** — logistics management concept. No implementation was supplied, so it is labelled "Planned".

Illustrated SVGs are used as previews for these three. They are clearly conceptual, not fake screenshots.

## Contact behaviour

With no configured endpoint, the contact form:

1. Validates all four fields.
2. Opens the visitor's email app with the message prefilled to `abd7llah22@gmail.com`.
3. States clearly that the message is **not sent until the visitor presses Send** in the email app.

If a real endpoint is configured, the form sends JSON to that endpoint and only shows a success message after a successful HTTP response.

## Deployment

This is a static site. Upload the whole folder to any static host (GitHub Pages, Netlify, Vercel, Cloudflare Pages, or ordinary shared hosting).

Checklist before publishing:

1. Add a real profile photo and any extra social links to `assets/site-config.js` if available. GitHub, CV and WhatsApp are already configured.
2. Add verified repository or live demo URLs to the same file.
3. Confirm the CV and certificate PDFs open correctly.
4. Test the main light/dark theme, each demo's own theme, all project buttons, modal, filters, forms and the five demos on mobile, tablet and desktop.

## Notes

- Original theme tokens: `Cormorant Garamond`, `Manrope` and `Space Mono` from Google Fonts.
- The saved theme key is `portfolio-theme`.
- The ambient background is a throttled aurora-wave canvas; it pauses for reduced-motion users and hidden tabs.
- Project screenshots load eagerly, and scroll-reveal has a timed fallback so cards never stay invisible if IntersectionObserver doesn't fire.
- No old email address or phone number is displayed.
- No statistics, skill percentages, fake GitHub activity or fake form success messages remain.
