# MERIDIAN

MERIDIAN is a static, single-page agency website for a growth-marketing consultancy. The page presents the consultancy's positioning, services, methodology, case studies, operating rhythm, team, fit criteria, FAQ, and contact information.

**Live preview:** https://shojib-80.github.io/Meridian/

## Overview

The site uses a structured editorial layout with a cream, ink, and vermilion visual system. It communicates the Meridian growth-system approach through sections covering the business problem, capabilities, full-funnel marketing, client work, methodology, experiments, transparency, and frequently asked questions.

The repository contains the complete frontend implementation only. It does not include a content-management system, customer account system, analytics backend, booking service, or data-fetching integration.

## Implemented Features

- Responsive fixed navigation with a functional mobile menu and keyboard dismissal
- Introductory split-curtain animation shown once per browser session
- Animated hero headline and expanding hero photograph
- Scroll-triggered reveal and count animations
- Partner marquee with velocity-sensitive GSAP motion
- Desktop-pinned horizontal selected-work gallery with previous/next controls and arrow-key navigation
- Scroll-linked method timeline
- Interactive four-stage growth experimentation diagram
- Mouse-hover service previews
- Pointer-only magnetic buttons and portfolio cursor badges
- Context-aware navigation colors across light and dark sections
- Accessible FAQ accordion state
- Reduced-motion fallback and native stacked case-study layout
- Pre-addressed `mailto:` links for strategy-call and email contact

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Structure | HTML5 | Single-page content and document structure |
| Styling | CSS | Responsive layout, visual system, and fallback presentation |
| Behavior | JavaScript | Navigation, reveal effects, counters, FAQ, marquee, and gallery controls |
| Scroll motion | GSAP 3.12.5 and ScrollTrigger 3.12.5 | Scroll-triggered and pinned interactions |
| Smooth scrolling | Lenis 1.1.20 | Optional smooth wheel and touch scrolling |
| Fonts | Google Fonts | Fraunces, Inter, and JetBrains Mono |
| Hosting | GitHub Pages | Static live deployment |

GSAP, ScrollTrigger, Lenis, and Google Fonts are loaded from external CDNs. If those assets are unavailable, the JavaScript retains native scrolling and the CSS provides a non-pinned fallback layout for the work gallery.

## Project Structure

```text
Meridian/
├── index.html
├── style.css
├── script.js
├── README.md
└── images/
    ├── strategy-session.jpg
    ├── vantage-case-study.jpg
    ├── halogen-labs.jpg
    ├── northwind.jpg
    ├── obscura.jpg
    ├── marcus.jpg
    ├── priya.jpg
    └── jonas.jpg
```

- `index.html` contains the complete page structure and marketing content.
- `style.css` contains the design system, responsive rules, and motion fallbacks.
- `script.js` initializes navigation, reveal behavior, optional GSAP/Lenis enhancements, the case-study gallery, FAQ state, and reduced-motion behavior.
- `images/` contains the local photograph and case-study assets used by the page.

## Prerequisites

- A modern browser
- A static web server for local development
- Python 3 or another static-file server
- Internet access to load Google Fonts and the jsDelivr-hosted GSAP, ScrollTrigger, and Lenis resources

No package manager or dependency installation is defined by the repository.

## Local Installation and Running

Clone or download the repository, then start a static server from the project root:

```bash
git clone https://github.com/SHOJIB-80/Meridian.git
cd Meridian
python3 -m http.server 4173
```

Open `http://localhost:4173/`.

`index.html` can also be opened directly with a browser, but serving the repository with a static web server matches the intended GitHub Pages-style deployment.

## Application Behavior

The navigation links scroll to the corresponding page sections. The site also includes:

- Session-based one-time intro playback
- A desktop horizontal work gallery with scroll pinning
- Previous, next, `Home`, `End`, and arrow-key gallery controls
- A process timeline that activates as the visitor scrolls
- A keyboard-focusable and pointer-hoverable experimentation loop
- A single-open-at-a-time FAQ accordion
- A mail-based call-to-action for `hello@meridian.co`

The call-to-action and footer mail links open the visitor's configured email application. The site does not submit form data or schedule appointments through an integrated calendar.

## Deployment

The live preview is published through GitHub Pages at:

https://shojib-80.github.io/Meridian/

Because the project is a static site, deployment consists of serving the repository root with `index.html`, `style.css`, `script.js`, and `images/` available at matching paths.

## Accessibility and Reduced Motion

The markup includes labeled navigation controls, live FAQ and gallery state, keyboard-operable menu and accordion controls, and descriptive alternative text for local images. The JavaScript preserves native behavior when GSAP, ScrollTrigger, or Lenis is unavailable.

When `prefers-reduced-motion: reduce` is enabled, the intro curtain, smooth Lenis scrolling, GSAP pinning/scrubbing, count animation, and pointer-following effects are disabled. The selected-work cases switch to a stacked layout.

## Known Limitations

- The metrics, testimonials, team profiles, client names, and case-study narratives are static HTML content and are not backed by a CMS or live data.
- The repository does not include source verification or publishing approval for the case-study figures and client information.
- The phone number and several footer/company links in the page are placeholders or non-operational links.
- No booking, form submission, authentication, database, API, or server-side integration is implemented.
- Automated tests are not included.
- External font and animation resources require network access; the page is designed to retain a basic fallback when they cannot load.

## License

No license file or license metadata is present in the repository.
