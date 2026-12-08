const GITHUB_URL = "https://github.com/khadija-mammadova/khadija_mammadova_7";

const headerContainer = document.querySelector("[data-site-header]");
const footerContainer = document.querySelector("[data-site-footer]");
const currentPage = document.body.dataset.page;

if (headerContainer) {
  const links = [
    { page: "home", href: "./index.html", label: "Home" },
    { page: "projects", href: "./projects.html", label: "Projects" },
    { page: "about", href: "./about.html", label: "About" },
    { page: "game", href: "./game.html", label: "Game" },
    { page: "memories", href: "./memories.html", label: "Memories" },
  ];

  headerContainer.innerHTML = `
    <header class="site-header">
      <div class="nav-shell">
        <a class="wordmark" href="./index.html" aria-label="Khadija, home"><span class="wordmark-mark">K.</span><span>Khadija</span></a>
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="primary-navigation">
          <span class="menu-toggle-label">Menu</span><span class="menu-toggle-icon" aria-hidden="true"><i></i><i></i></span>
        </button>
        <nav class="primary-navigation" id="primary-navigation" aria-label="Main navigation">
          <div class="nav-links">${links.map(({ page, href, label }) => `
            <a href="${href}"${currentPage === page ? ' aria-current="page"' : ""}>${label}</a>
          `).join("")}</div>
          <a class="github-link" href="${GITHUB_URL}" target="_blank" rel="noopener noreferrer" aria-label="Visit GitHub (opens in a new tab)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 1.7 2.62 1.21 3.26.93.1-.72.39-1.21.71-1.49-2.48-.28-5.09-1.24-5.09-5.53 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.06 1.15a10.65 10.65 0 0 1 5.57 0c2.12-1.44 3.06-1.15 3.06-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.3-2.61 5.25-5.1 5.52.4.35.76 1.03.76 2.08v3.08c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/></svg>
          </a>
        </nav>
      </div>
    </header>`;
}

if (footerContainer) {
  footerContainer.innerHTML = `
    <footer class="site-footer">
      <div class="footer-shell">
        <a class="wordmark footer-wordmark" href="./index.html"><span class="wordmark-mark">K.</span><span>Khadija</span></a>
        <p>Made with curiosity, one small idea at a time.</p>
        <a class="footer-github" href="${GITHUB_URL}" target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.1c-3.1.67-3.76-1.32-3.76-1.32-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 1.7 2.62 1.21 3.26.93.1-.72.39-1.21.71-1.49-2.48-.28-5.09-1.24-5.09-5.53 0-1.22.44-2.22 1.15-3-.12-.28-.5-1.42.11-2.96 0 0 .94-.3 3.06 1.15a10.65 10.65 0 0 1 5.57 0c2.12-1.44 3.06-1.15 3.06-1.15.61 1.54.23 2.68.11 2.96.72.78 1.15 1.78 1.15 3 0 4.3-2.61 5.25-5.1 5.52.4.35.76 1.03.76 2.08v3.08c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/></svg>
          <span>GitHub</span>
        </a>
        <small>© ${new Date().getFullYear()} Khadija</small>
      </div>
    </footer>`;
}
