<div align="center">

# VisitLanka 🇱🇰

### *An island, a thousand stories.*

An interactive travel discovery experience bringing Sri Lanka to life through cinematic storytelling, dynamic recommendations and immersive photography.

[![Live Demo](https://img.shields.io/badge/Live_Demo-VisitLanka-0D9488?style=for-the-badge&logo=githubpages&logoColor=white)](https://prabuddha-b.github.io/visitLanka/)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-2088FF?style=for-the-badge&logo=githubactions&logoColor=white)](https://github.com/Prabuddha-B/visitLanka/actions)

[Explore Website](https://prabuddha-b.github.io/visitLanka/) · [About Us](https://prabuddha-b.github.io/visitLanka/about.html) · [Contact Us](https://prabuddha-b.github.io/visitLanka/contact.html)

</div>

<div align="center">

  <a href="docs/screenshots/sigiriya.webp">
    <img src="docs/screenshots/sigiriya.webp" width="49%" alt="Sigiriya — An island, a thousand stories">
  </a>
  <a href="docs/screenshots/ella.webp">
    <img src="docs/screenshots/ella.webp" width="49%" alt="Ella — Above the clouds">
  </a>
  <br>
  <a href="docs/screenshots/mirissa.webp">
    <img src="docs/screenshots/mirissa.webp" width="49%" alt="Mirissa — Follow the tide">
  </a>
  <a href="docs/screenshots/yala.webp">
    <img src="docs/screenshots/yala.webp" width="49%" alt="Yala — Wildlife">
  </a>

</div>

## Overview

VisitLanka combines interactive geographical storytelling with a keyword-based travel recommendation engine. Explore Sri Lanka through four iconic destinations or discover beaches, temples and cities around the world.

Developed as the final project for **IBM's JavaScript Programming Essentials** course on Coursera.

## Features

- **Cinematic Island Journey** — Scroll through Sigiriya, Ella, Mirissa and Yala with layered parallax animations.
- **Interactive Atlas** — Navigate destinations through an animated SVG map and clickable timeline.
- **Destination Discovery** — Search across 17 destinations using keywords, categories and country names.
- **Live Local Times** — View destination-specific times across eight time zones.
- **Island Journal** — Explore 16 photographs through an infinite, draggable gallery.
- **Day & Night Themes** — Animated theme switching with persistent preferences.
- **Responsive Design** — Mobile gestures, keyboard navigation and reduced-motion support.
- **Contact Experience** — Inline form validation and prefilled email drafts.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, JavaScript ES6+, HTML5 |
| Styling | Tailwind CSS 4, CSS3 |
| Animation | GSAP, ScrollTrigger, Lenis |
| Graphics | SVG, WebP |
| Data & APIs | Fetch API, JSON, Intl.DateTimeFormat |
| Browser Storage | localStorage |
| Build Tool | Vite 8 |
| Version Control | Git, GitHub |
| CI/CD | GitHub Actions, GitHub Pages |

## Getting Started

### Prerequisites

- Node.js 24
- npm

### Installation

```bash
git clone https://github.com/Prabuddha-B/visitLanka.git
cd visitLanka
npm ci
npm run dev
```

Open `http://localhost:5173/visitLanka/` in your browser.

### Production Build

```bash
npm run build
npm run preview
```

## CI/CD Pipeline

GitHub Actions automates production builds and deployment to GitHub Pages.

```mermaid
flowchart LR
    A[Pull Request] --> B[Install Dependencies]
    B --> C[Build Check]
    C --> D[Merge to Main]
    D --> E[Production Build]
    E --> F[GitHub Pages]
```

- Pull requests targeting `main` trigger build validation.
- Successful builds on `main` automatically deploy the `dist` directory.

[View Workflow Runs](https://github.com/Prabuddha-B/visitLanka/actions)

## Project Structure

```text
visitLanka/
├── .github/workflows/   # CI/CD automation
├── public/
│   ├── data/            # Destination database
│   └── images/          # Optimized photography
├── src/
│   ├── components/      # Reusable UI components
│   ├── data/            # Application data
│   ├── hooks/           # Custom React hooks
│   ├── sections/        # Page sections
│   ├── styles/          # Styling and themes
│   └── App.jsx          # Homepage composition
├── index.html
├── about.html
├── contact.html
└── vite.config.js
```

## Acknowledgements

- IBM & Coursera — JavaScript Programming Essentials


The contact form uses a demonstration email address.

---

<div align="center">

**Designed & Developed by Prabuddha Bandara**

[GitHub](https://github.com/Prabuddha-B) · [LinkedIn](https://www.linkedin.com/in/prabuddhabandara/) · [Live Website](https://prabuddha-b.github.io/visitLanka/)

*Built in Sri Lanka 🇱🇰*

</div>
