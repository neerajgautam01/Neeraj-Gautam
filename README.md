# Neeraj Gautam — 3D Personal Website

A static, 3D animated portfolio for **Neeraj Gautam, Chief Architect & Enterprise Strategist**.

- **Morning-sky theme with a 3D Dharma Chakra.** A navy-and-gold 24-spoke chakra turns in a light-blue sky with drifting clouds, and the portrait sits at its hub. The wheel speeds up when you scroll and moves to the edges so it never covers text.
- **Clientele.** 12 flagship client logos, plus counts of 20+ delivery clients and 50+ presales pursuits.
- **EA is a Ship.** An interactive SVG ship: hover or tap a deck to read what it stands for. It sails on Agile Iteration waves toward Business Strategy.
- **Technology is a Burger.** A 3D burger with 13 layers, from Infrastructure (bottom bun) to Containerization (top bun). It comes apart as you scroll, with each layer's technologies pinned beside it.
- **The full career from 2008**, grouped into four eras, with impact numbers from the resume.
- **Sanatan Dharam** with its own images, and the **Vedic Leadership** article hosted on the site (`blog/`).

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FYOUR_GITHUB_USERNAME%2Fneeraj-gautam-3d&project-name=neeraj-gautam&repository-name=neeraj-gautam-3d)

> Replace `YOUR_GITHUB_USERNAME` in the button link above with your GitHub username after you push this repository.

---

## What's inside

It is a **multi-page static site**, not a single scrolling page or an SPA. Every page is its own HTML file with its own URL and title, so pages can be shared, bookmarked and indexed separately. Moving between pages uses a native view transition where the browser supports it.

| Page | File | What's on it |
|---|---|---|
| Home | `index.html` | Portrait inside the chakra, key impact numbers, scrolling client logos, explore cards |
| About | `about.html` | Philosophy, four pillars, the Vedic Strategy · CxO Leadership practice, competencies, credentials |
| Clients | `clients.html` | 12 flagship logos, other clients and presales, domains, impact |
| Experience | `experience.html` | The full career from 2008, in four eras |
| EA Ship & Tech Burger | `perspectives.html` | The interactive EA Ship and the 3D Technology Burger |
| Writing | `writing.html`, `blog/vedic-leadership.html` | Articles |
| Dharma | `dharma.html` | Sanatan Dharam practices and texts |
| Connect | `contact.html` | Email and social links |

```
*.html, blog/              Built pages (deploy these as they are)
assets/css/styles.css      Design system and layout
assets/js/app.min.js       Prebuilt bundle: chakra sky, burger, interactions
assets/fonts/              Self-hosted Fraunces, Manrope, Tiro Devanagari Sanskrit
assets/img/                Vedic Strategy logo and mark, portrait, clients/, dharma/, icons, og-image.jpg
dev/site/partials/         Shared head, header (navigation), footer and scene, used on every page
dev/site/pages/            The content of each page
dev/src/                   3D scene, burger and interaction source
vercel.json                Vercel headers, caching and clean URLs (/about serves about.html)
.github/workflows/         Optional GitHub Pages deployment
```

Deploying needs no build: the HTML files are already built.

## Deploy

### Option A: Vercel (recommended)

1. Create a new **empty** GitHub repository, e.g. `neeraj-gautam-3d`.
2. Unzip this folder and push it:
   ```bash
   cd neeraj-gautam-3d
   git init
   git add .
   git commit -m "Initial site"
   git branch -M main
   git remote add origin https://github.com/YOUR_GITHUB_USERNAME/neeraj-gautam-3d.git
   git push -u origin main
   ```
3. Open **https://vercel.com/new**, choose **Import** next to the repository, keep **Framework Preset: Other** and leave the build and output settings empty, then click **Deploy**.

Every later `git push` redeploys automatically. To add your own domain, go to **Vercel → Project → Settings → Domains**.

**Without GitHub:** run `npx vercel` (then `npx vercel --prod`) from this folder.

### Option B: GitHub Pages

1. Push the repository as in step 2 above.
2. Open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. The included workflow publishes the site on every push to `main` at
   `https://YOUR_GITHUB_USERNAME.github.io/neeraj-gautam-3d/`.

All paths are relative, so the site works on a sub-path as well as a custom domain.

---

## Editing

The pages are built from shared parts, so **edit the files in `dev/site/`, not the built HTML in the root**, then rebuild:

```bash
cd dev
npm install          # once
npm run build        # rebuilds every page and the JavaScript bundle
npm run serve        # preview at http://localhost:5173
```

Commit the rebuilt files in the root.

| To change… | Edit |
|---|---|
| Navigation, header, footer (every page) | `dev/site/partials/header.html`, `footer.html` |
| A page's text | `dev/site/pages/<page>.html`. The first line holds its title and description. |
| Add a page | Copy a file in `dev/site/pages/`, change its settings line, and add a link in `header.html` and `footer.html` |
| Logo | `assets/img/logo-vedic-strategy.png` (full) and `logo-mark.png` (lotus-Om, used in the header) |
| Profile photo | `assets/img/neeraj-gautam.webp` and `.jpg` (square, 720×720) |
| Client logos | Add a PNG to `assets/img/clients/` and a `<li>` to the logo wall in `pages/clients.html` (and to the strip in `pages/index.html`) |
| Ship deck text | `data-info` attributes in `pages/perspectives.html` |
| Burger layers | Labels in `pages/perspectives.html` and `LAYERS` in `dev/src/burger.js` (keep the order the same) |
| Colours, fonts, spacing | `assets/css/styles.css` (`:root` variables at the top) |
| Where the chakra sits on each section | `STATES` in `dev/src/scene.js`, matched by each section's `data-scene` attribute |
| Social previews with an absolute URL | After deploying, set `og:image` in `dev/site/partials/head.html` to the full URL |

## Built-in quality

- **Performance:** the 3D scene is tree-shaken and minified (about 140 KB gzipped). Pixel ratio is capped, phones and low-core devices get fewer particles and no bloom, and rendering pauses when the tab is hidden.
- **Accessibility:** the page has semantic landmarks, a skip link and visible focus states. `prefers-reduced-motion` freezes the animation and reveals content immediately. The canvas is decorative (`aria-hidden`).
- **Multi-page:** each page has its own title, description and single `<h1>`, plus breadcrumbs and a "Next" link. The loader appears only on the first visit in a session.
- **Resilience:** browsers without WebGL get a static wheel, and the burger becomes a list. The content stays readable without JavaScript.
- **SEO:** the page has a meta description, Open Graph and Twitter cards, and JSON-LD `Person` schema with profile links.

---

## Credits

Built with [three.js](https://threejs.org) (MIT). Fonts: Fraunces, Manrope and Tiro Devanagari Sanskrit, all under the SIL Open Font License, via Fontsource.
