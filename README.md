# Khadija's Portfolio

A small, multi-page portfolio built with plain HTML, CSS, and vanilla JavaScript. It has no build step or runtime dependencies and is ready to publish with GitHub Pages.

## Project layout

```text
.
├── index.html              # Home
├── about.html              # About
├── projects.html           # Projects and activities
├── game.html               # THE FINAL CUT interactive game
├── memories.html           # Campus, personal, and course memories
├── assets/
│   ├── css/style.css       # Shared layout, components, and responsive styles
│   └── js/
│       ├── components.js   # Shared navigation and footer
│       ├── main.js         # Mobile menu and optional motion
│       ├── final-cut-data.js # Scene answers, project links, images, and captions
│       └── final-cut.js    # Game puzzle flow and progress
└── images/                 # Supplied photos (minecraft-project.webp is the renamed WebP)
```

## Preview locally

Serve this folder with any static file server (the game page uses native JavaScript modules, which browsers do not load from `file://`). For example, if Python is installed:

```sh
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Publish with GitHub Pages

1. Push this folder to a GitHub repository.
2. In the repository, open **Settings → Pages**.
3. Choose **Deploy from a branch**, select the branch and `/ (root)` folder, then save.

All page, stylesheet, script, and image links are relative (for example, `./assets/css/style.css`), so they work both at a custom domain and under a project path such as `https://username.github.io/repository/`.

## Personalize

- In `assets/js/components.js`, update `GITHUB_URL` if you want the shared GitHub icon to point somewhere other than this portfolio repository.
- Update the page copy, project descriptions, and image alt text as your portfolio evolves.
- The project video links are set in `projects.html`; replace them if you publish updated videos.
- Keep supplied images in `images/`, or update the relative image paths if you rename them.
- In `about.html`, replace the clearly marked study-program and project-experience prompts with verified details when ready.

## Accessibility and motion

The site includes a keyboard skip link, visible focus styles, responsive navigation with ARIA state, descriptive image text, and a reduced-motion mode. Card tilt and scroll reveals are small, dependency-free enhancements; they are disabled when reduced motion is requested, and tilt is only enabled for fine-pointer devices.

## THE FINAL CUT

The standalone `game.html` page includes an optional, no-audio continuity puzzle. It saves solved reels in local browser storage when available, falls back to tab storage, and remains playable for the current visit if storage is blocked. Replay clears the saved puzzle progress.

To update the game later:

- Edit the scene wording, evidence, choices, and hints in the three `<article data-scene>` sections in `game.html`.
- Edit each contact-sheet image path, project link, title, alt text, and personal contribution caption in `assets/js/final-cut-data.js`. The `note` text is intentionally a prompt until you add your own verified contribution or learning detail.
- Replace image files in `images/` and update their paths in `final-cut-data.js` (and `game.html` where the same photo is used).
- Update answers and explanatory/retry feedback in `assets/js/final-cut-data.js` if you change a scene’s evidence or choices.
