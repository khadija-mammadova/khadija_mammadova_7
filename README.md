# Khadija's Portfolio

A small, multi-page portfolio built with plain HTML, CSS, and vanilla JavaScript. It has no build step or runtime dependencies and is ready to publish with GitHub Pages.

## Project layout

```text
.
├── index.html              # Home
├── about.html              # About
├── projects.html           # Projects and activities
├── game.html               # Explore the interactive block-built world
├── memories.html           # Campus, personal, and course memories
├── assets/
│   ├── css/
│   │   ├── style.css       # Shared layout, components, and responsive styles
│   │   └── voxel-world.css # Game page and touch controls
│   └── js/
│       ├── components.js   # Shared navigation and footer
│       ├── main.js         # Mobile menu and optional motion
│       └── voxel-world.js  # Canvas world, movement, and chest interaction
└── images/                 # Supplied photos (minecraft-project.webp is the renamed WebP)
```

## Preview locally

Serve this folder with any static file server (the game page uses a native JavaScript module, which browsers do not load from `file://`). For example, if Python is installed:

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
- Your education details are in `about.html`. The hobby and favorites in the chest are in `game.html`.

## Accessibility and motion

The site includes a keyboard skip link, visible focus styles, responsive navigation with ARIA state, descriptive image text, and a reduced-motion mode. Card tilt and scroll reveals are small, dependency-free enhancements; they are disabled when reduced motion is requested, and tilt is only enabled for fine-pointer devices.

## Interactive world

The standalone `game.html` page is an original, block-built world rendered on an HTML canvas. Visitors can explore with Arrow keys or WASD, use the on-screen direction buttons on touchscreens, enter the house, and open the chest with E, Enter, Space, or the Open Chest button. The player’s position is saved in local storage when available. World drawing, movement, and saved position are in `assets/js/voxel-world.js`; game-specific layout and controls are in `assets/css/voxel-world.css`.
