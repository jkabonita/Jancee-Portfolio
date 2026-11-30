# Jancee Kenn Abonita - Portfolio Website

> **A junior software engineer’s portfolio featuring web applications, computer vision, campus systems, and community software.**

[![Deployment Status](https://img.shields.io/badge/status-production%20ready-brightgreen)]()
[![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)]()
[![CSS](https://img.shields.io/badge/Custom%20CSS-1572B6?logo=css&logoColor=white)]()
[![Responsive](https://img.shields.io/badge/responsive-mobile%20%7C%20tablet%20%7C%20desktop-blue)]()

## 🚀 Live Demo

- **Main Site**: [Deploy to your preferred platform](#deployment)
- **Tech Stack**: HTML5, custom CSS, vanilla JavaScript
- **Features**: Dark/Light theme, Scroll animations, Responsive design, Accessible

---

## ✨ Features

### Design & UX
- ✅ **Minimalist Developer-First Design** inspired by Linear, Vercel, and Raycast
- ✅ **Persistent Dark/Light Theme** with localStorage (no FOUC)
- ✅ **Smooth Scroll-Reveal Animations** with Intersection Observer
- ✅ **Animated Project Illustrations** with client logos, case study dialogs, and DEJAVOTE, PRODAXSYS, MASROPLAN, and EcoPrint photo viewers
- ✅ **Fully Responsive** (Mobile 390px → Desktop 2560px+)
- ✅ **Accessible Navigation** with keyboard support and ARIA labels

### Technical Implementation
- ✅ **Zero Build Dependencies** - Pure HTML/CSS/JS
- ✅ **Fast Load Times** - Optimized assets, CDN fonts
- ✅ **SEO Optimized** - Semantic HTML, meta tags
- ✅ **Progressive Enhancement** - Works without JavaScript
- ✅ **Cross-Browser Compatible** - Modern browsers supported

### Content Sections
1. **Hero & Metrics** - Status badge, bio, 4-column key metrics
2. **Projects Showcase** - Filterable project cards with case study modals
3. **Experience Timeline** - Professional history & credentials
4. **Tech Stack Matrix** - Organized by category
5. **Contact Section** - Email, GitHub, LinkedIn links

---

## 📦 Project Structure

```
portfolio/
├── index.html          # Main landing page
├── projects.html       # Dedicated projects catalog
├── experience.html     # Experience & credentials detail
├── 404.html           # Custom error page
├── netlify.toml       # Netlify configuration
├── vercel.json        # Vercel configuration
└── README.md          # This file
```

---

## 🌐 Deployment

### Deploy to Vercel

1. **Install Vercel CLI** (optional):
   ```bash
   npm install -g vercel
   ```

2. **Deploy via CLI**:
   ```bash
   vercel
   ```

3. **Or via GitHub**:
   - Push code to GitHub
   - Connect repository at [vercel.com/new](https://vercel.com/new)
   - Vercel auto-detects configuration from `vercel.json`
   - Deploy! ✅

**Configuration**: The included `vercel.json` provides:
- Clean URLs (no `.html` extensions)
- Security headers (XSS, Frame Options, Content-Type)
- Automatic HTTPS
- Global CDN distribution

### Deploy to Netlify

1. **Via Netlify CLI**:
   ```bash
   npm install -g netlify-cli
   netlify deploy --prod
   ```

2. **Via Netlify Drop**:
   - Visit [app.netlify.com/drop](https://app.netlify.com/drop)
   - Drag & drop the entire folder
   - Done! ✅

3. **Via Git**:
   - Push to GitHub/GitLab
   - Connect at [app.netlify.com](https://app.netlify.com)
   - Netlify reads `netlify.toml` automatically

**Configuration**: The included `netlify.toml` provides:
- Clean URL redirects
- Security headers
- SPA-like routing for `/projects` and `/experience`

---

## 🎨 Customization Guide

### Update Personal Information

**1. Hero Section** (`index.html` line ~350):
```html
<h1>Your Name</h1>
<p>Your professional headline...</p>
```

**2. Contact Links** (`index.html` line ~420):
```html
<a href="https://github.com/yourusername">...</a>
<a href="https://linkedin.com/in/yourprofile">...</a>
<a href="mailto:your.email@example.com">...</a>
```

**3. Project Data** (embedded in all four HTML files; keep the records and static cards synchronized):
```javascript
window.PORTFOLIO_PROJECTS = [
  {
    id: 'your-project',
    title: 'Project Name',
    // ... your project details
  }
];
```

### Theme Colors

Edit the CSS custom properties in `:root` and `:root[data-theme=dark]` inside each HTML file’s `<style id="portfolio-design">` block:

```css
:root {
  --paper: #f8f7f4;
  --ink: #272a25;
  --accent: #c94b29;
}
:root[data-theme=dark] {
  --paper: #1b1e1a;
  --ink: #f0efe7;
  --accent: #ff9673;
}
```

Project language claims and source references are documented in [TECHNOLOGY_AUDIT.md](TECHNOLOGY_AUDIT.md). Application languages are PHP, JavaScript, TypeScript, and Python; HTML/CSS, frameworks, databases, and tools are labeled separately.

---

## 🧪 Testing Locally

### Option 1: Python Server
```bash
python -m http.server 8000
# Visit http://localhost:8000
```

### Option 2: Node.js Server
```bash
npx http-server -p 8000
# Visit http://localhost:8000
```

### Option 3: VS Code Live Server
- Install "Live Server" extension
- Right-click `index.html` → "Open with Live Server"

---

## ♿ Accessibility Features

- ✅ **Keyboard Navigation** - Full keyboard support (Tab, Enter, Escape)
- ✅ **Screen Reader Friendly** - Semantic HTML, ARIA labels
- ✅ **Focus Indicators** - Visible focus states for interactive elements
- ✅ **Color Contrast** - WCAG AA compliant text/background ratios
- ✅ **Reduced Motion** - Respects `prefers-reduced-motion` user preference

---

## 📱 Responsive Breakpoints

| Device | Viewport | Layout |
|--------|----------|--------|
| Mobile | 390px - 767px | Single column, hamburger menu |
| Tablet | 768px - 1023px | 2-column projects, expanded nav |
| Desktop | 1024px+ | Full layout, side-by-side content |
| Wide | 1536px+ | Max-width constrained, centered |

---

## 🔧 Browser Support

- ✅ Chrome/Edge (latest 2 versions)
- ✅ Firefox (latest 2 versions)
- ✅ Safari 14+
- ✅ Mobile Safari iOS 14+
- ✅ Chrome Android (latest)

**Note**: IE11 not supported (uses modern CSS/JS features)

---

## 📄 License

© 2026 Jancee Kenn Abonita. All rights reserved.

**Usage**: This portfolio is for personal/professional use. Feel free to use the code structure as a template for your own portfolio, but please replace all personal information, projects, and content with your own.

---

## 🤝 Connect

- **GitHub**: [@jkabonita](https://github.com/jkabonita)
- **LinkedIn**: [Jancee Abonita](https://linkedin.com/in/janceeabonita)
- **Email**: abonita.jancee@gmail.com

---

**Built with semantic HTML, custom CSS, and vanilla JavaScript**

## EcoPrint case study assets

EcoPrint includes hardware, software, end-to-end workflow, and documented testing sections. Its View photos gallery contains 11 optimized images extracted from `ArdeaAlba_ACM.pdf` and `ArdeaAlba_UserGuide.pdf`, including the machine prototype and desktop/mobile interfaces. Original annotations are retained; personal names and emails in account screens are masked. `assets/projects/ecoprint/source-manifest.json` records each source page and redacted region. Test figures are attributed to the research paper, and team attribution and reviewed repository references are retained.
