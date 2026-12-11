const game = document.querySelector("[data-voxel-game]");

if (game) {
  const canvas = game.querySelector("[data-world-canvas]");
  const context = canvas.getContext("2d", { alpha: false });
  const status = game.querySelector("[data-world-status]");
  const interactButton = game.querySelector("[data-chest-action]");
  const chestDialog = document.querySelector("[data-chest-dialog]");
  const closeChestButton = document.querySelector("[data-chest-close]");
  const tileSize = 48;
  const columns = 20;
  const rows = 13;
  const worldWidth = columns * tileSize;
  const worldHeight = rows * tileSize;
  const movementSpeed = 170;
  const positionStorageKey = "khadija-portfolio-voxel-position";
  const chest = { x: 15.5 * tileSize, y: 4.65 * tileSize };
  const keysDown = new Set();
  const treeTiles = [
    { x: 2, y: 2 }, { x: 4, y: 5 }, { x: 2, y: 9 },
    { x: 7, y: 3 }, { x: 8, y: 7 }, { x: 10, y: 2 },
    { x: 10, y: 5 }, { x: 5, y: 10 }, { x: 18, y: 11 }
  ];
  const flowers = [
    { x: 1, y: 4, color: "#f7e889" }, { x: 5, y: 2, color: "#f3a5bb" },
    { x: 8, y: 1, color: "#f7e889" }, { x: 3, y: 7, color: "#d8c5ff" },
    { x: 6, y: 9, color: "#f3a5bb" }, { x: 10, y: 8, color: "#f7e889" },
    { x: 18, y: 2, color: "#d8c5ff" }, { x: 18, y: 10, color: "#f3a5bb" }
  ];
  const movementKeys = {
    ArrowUp: "up", w: "up",
    ArrowDown: "down", s: "down",
    ArrowLeft: "left", a: "left",
    ArrowRight: "right", d: "right"
  };
  const directions = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };
  const player = { x: 8.5 * tileSize, y: 11.5 * tileSize, facing: "down" };
  let pressedDirection = null;
  let chestIsNearby = false;
  let previousTime = 0;
  let positionStorageAvailable = true;
  let saveTimer = null;

  if (!context) {
    status.textContent = "The world could not start because this browser does not support canvas.";
    interactButton.disabled = true;
    game.querySelectorAll("[data-move]").forEach((button) => {
      button.disabled = true;
    });
  } else {
    function resizeCanvas() {
      const bounds = canvas.getBoundingClientRect();
      const pixelRatio = window.devicePixelRatio || 1;
      const scale = bounds.width / worldWidth;
      canvas.width = Math.round(worldWidth * scale * pixelRatio);
      canvas.height = Math.round(worldHeight * scale * pixelRatio);
      context.setTransform(scale * pixelRatio, 0, 0, scale * pixelRatio, 0, 0);
      context.imageSmoothingEnabled = false;
      drawWorld();
    }

    function drawGrass(x, y) {
      const px = x * tileSize;
      const py = y * tileSize;
      const variation = (x * 17 + y * 31 + x * y * 7) % 5;
      const greens = ["#6eae4b", "#72b34d", "#68a947", "#78b650", "#70ad48"];
      context.fillStyle = greens[variation];
      context.fillRect(px, py, tileSize, tileSize);
      context.fillStyle = "rgba(38, 91, 43, 0.13)";
      context.fillRect(px, py + tileSize - 3, tileSize, 3);
      context.fillStyle = "rgba(227, 247, 158, 0.18)";
      context.fillRect(px + 4 + variation * 3, py + 7, 4, 3);
      context.fillRect(px + 27, py + 29 - variation, 3, 3);
    }

    function drawPathTile(x, y) {
      const px = x * tileSize;
      const py = y * tileSize;
      context.fillStyle = (x + y) % 3 === 0 ? "#b88a53" : "#c79a5f";
      context.fillRect(px, py, tileSize, tileSize);
      context.fillStyle = "rgba(89, 62, 37, 0.2)";
      context.fillRect(px, py + tileSize - 4, tileSize, 4);
      context.fillStyle = "rgba(244, 215, 157, 0.3)";
      context.fillRect(px + 7, py + 11, 12, 4);
      context.fillRect(px + 29, py + 30, 8, 3);
    }

    function drawTree(tree) {
      const left = tree.x * tileSize;
      const top = tree.y * tileSize;
      context.fillStyle = "rgba(37, 61, 34, 0.22)";
      context.fillRect(left + 8, top + 32, 38, 12);
      context.fillStyle = "#79502e";
      context.fillRect(left + 22, top + 22, 16, 22);
      context.fillStyle = "#4e813b";
      context.fillRect(left + 8, top + 9, 40, 30);
      context.fillRect(left + 15, top + 1, 26, 42);
      context.fillStyle = "#5b9140";
      context.fillRect(left + 4, top + 15, 15, 18);
      context.fillRect(left + 37, top + 11, 15, 20);
      context.fillStyle = "#75a94b";
      context.fillRect(left + 14, top + 7, 11, 8);
      context.fillRect(left + 32, top + 18, 8, 7);
      context.fillStyle = "rgba(35, 74, 35, 0.25)";
      context.fillRect(left + 10, top + 34, 35, 5);
    }

    function drawFlower(flower) {
      const px = flower.x * tileSize + 22;
      const py = flower.y * tileSize + 21;
      context.fillStyle = "#397544";
      context.fillRect(px + 2, py + 5, 3, 11);
      context.fillRect(px - 2, py + 10, 5, 3);
      context.fillStyle = flower.color;
      context.fillRect(px - 2, py, 5, 5);
      context.fillRect(px + 3, py + 3, 5, 5);
      context.fillRect(px - 6, py + 3, 5, 5);
      context.fillStyle = "#f4d15d";
      context.fillRect(px, py + 3, 4, 4);
    }

    function drawHouse() {
      const left = 12 * tileSize;
      const top = 2 * tileSize;
      const width = 7 * tileSize;
      const height = 7 * tileSize;

      context.fillStyle = "rgba(40, 48, 34, 0.24)";
      context.fillRect(left - 8, top + height - 2, width + 18, 16);

      for (let y = 3; y <= 7; y += 1) {
        for (let x = 13; x <= 17; x += 1) {
          const px = x * tileSize;
          const py = y * tileSize;
          context.fillStyle = (x + y) % 2 === 0 ? "#bd8750" : "#c99359";
          context.fillRect(px, py, tileSize, tileSize);
          context.fillStyle = "rgba(95, 55, 27, 0.35)";
          context.fillRect(px, py + 16, tileSize, 3);
          context.fillRect(px, py + 39, tileSize, 2);
          context.fillStyle = "rgba(255, 221, 155, 0.22)";
          context.fillRect(px + 5, py + 5, 17, 5);
        }
      }

      context.fillStyle = "#89532f";
      context.fillRect(left, top, width, tileSize);
      context.fillStyle = "#a96e3b";
      context.fillRect(left + 5, top + 5, width - 10, tileSize - 10);
      context.fillStyle = "#734329";
      context.fillRect(left + 9, top + 19, width - 18, 5);
      context.fillStyle = "#d2a261";
      context.fillRect(left + 14, top + 8, width - 28, 4);

      context.fillStyle = "#86512f";
      context.fillRect(left, top + tileSize, tileSize, height - tileSize);
      context.fillRect(left + width - tileSize, top + tileSize, tileSize, height - tileSize);
      context.fillStyle = "#b47b43";
      context.fillRect(left + 6, top + tileSize + 7, tileSize - 12, height - tileSize - 14);
      context.fillRect(left + width - tileSize + 6, top + tileSize + 7, tileSize - 12, height - tileSize - 14);
      context.fillStyle = "#72442b";
      for (let y = 3; y < 8; y += 1) {
        context.fillRect(left + 6, y * tileSize + 22, tileSize - 12, 4);
        context.fillRect(left + width - tileSize + 6, y * tileSize + 22, tileSize - 12, 4);
      }

      context.fillStyle = "#87502e";
      context.fillRect(left, top + height - tileSize, tileSize * 3, tileSize);
      context.fillRect(left + tileSize * 5, top + height - tileSize, tileSize * 2, tileSize);
      context.fillStyle = "#bc864d";
      context.fillRect(left + 5, top + height - tileSize + 6, tileSize * 3 - 10, tileSize - 12);
      context.fillRect(left + tileSize * 5 + 5, top + height - tileSize + 6, tileSize * 2 - 10, tileSize - 12);

      context.fillStyle = "#66412a";
      context.fillRect(left + tileSize * 3, top + height - tileSize + 4, tileSize * 2, tileSize - 4);
      context.fillStyle = "#d5a65f";
      context.fillRect(left + tileSize * 3 + 7, top + height - tileSize + 10, tileSize * 2 - 14, tileSize - 10);
      context.fillStyle = "#704629";
      context.fillRect(left + tileSize * 3 + 13, top + height - tileSize + 17, 3, 3);

      context.fillStyle = "#8b5a34";
      context.fillRect(left + tileSize + 10, top + tileSize * 2, 15, 19);
      context.fillRect(left + width - tileSize - 25, top + tileSize * 2, 15, 19);
      context.fillStyle = "#c8e8d2";
      context.fillRect(left + tileSize + 13, top + tileSize * 2 + 3, 9, 12);
      context.fillRect(left + width - tileSize - 22, top + tileSize * 2 + 3, 9, 12);
      context.fillStyle = "#f1d181";
      context.fillRect(left + tileSize + 17, top + tileSize * 2 + 3, 2, 12);
      context.fillRect(left + width - tileSize - 18, top + tileSize * 2 + 3, 2, 12);

      context.fillStyle = "#9a673a";
      context.fillRect(left + tileSize * 3, top + height, tileSize * 2, 10);
      context.fillStyle = "#e0b56d";
      context.fillRect(left + tileSize * 3 + 4, top + height + 3, tileSize * 2 - 8, 4);

      context.fillStyle = "#fff1c8";
      context.font = "bold 12px monospace";
      context.textAlign = "center";
      context.fillText("LITTLE OAK HOUSE", left + width / 2, top - 10);
    }

    function drawChest() {
      const x = chest.x - 16;
      const y = chest.y - 13;
      context.fillStyle = "rgba(44, 34, 21, 0.25)";
      context.fillRect(x - 3, y + 22, 38, 7);
      context.fillStyle = chestIsNearby ? "#f8d36e" : "#8a5529";
      context.fillRect(x - 3, y - 4, 38, 11);
      context.fillStyle = "#b97732";
      context.fillRect(x, y + 4, 32, 19);
      context.fillStyle = "#7a4827";
      context.fillRect(x, y + 4, 32, 4);
      context.fillStyle = "#e1b14a";
      context.fillRect(x + 13, y + 5, 6, 14);
      context.fillStyle = "#f7d979";
      context.fillRect(x + 14, y + 10, 4, 4);
      if (chestIsNearby) {
        context.strokeStyle = "#fff1a7";
        context.lineWidth = 3;
        context.strokeRect(x - 7, y - 8, 46, 37);
      }
    }

    function drawPlayer() {
      const x = Math.round(player.x);
      const y = Math.round(player.y);
      context.fillStyle = "rgba(34, 51, 32, 0.26)";
      context.fillRect(x - 13, y + 9, 27, 8);
      context.fillStyle = "#34475e";
      context.fillRect(x - 10, y - 3, 20, 17);
      context.fillStyle = "#52789a";
      context.fillRect(x - 7, y - 1, 14, 11);
      context.fillStyle = "#f0c49b";
      context.fillRect(x - 8, y - 16, 16, 14);
      context.fillStyle = "#70452f";
      context.fillRect(x - 9, y - 18, 18, 6);
      context.fillRect(x - 8, y - 13, 4, 4);
      context.fillRect(x + 4, y - 13, 4, 4);
      context.fillStyle = "#282c34";
      if (player.facing === "up") {
        context.fillRect(x - 5, y - 14, 3, 3);
        context.fillRect(x + 2, y - 14, 3, 3);
      } else if (player.facing === "left") {
        context.fillRect(x - 7, y - 11, 3, 3);
      } else if (player.facing === "right") {
        context.fillRect(x + 4, y - 11, 3, 3);
      } else {
        context.fillRect(x - 5, y - 9, 3, 3);
        context.fillRect(x + 2, y - 9, 3, 3);
      }
      context.fillStyle = "#3e342e";
      context.fillRect(x - 8, y + 13, 7, 6);
      context.fillRect(x + 1, y + 13, 7, 6);
    }

    function isPathTile(x, y) {
      return (y === 11 && x >= 9 && x <= 15)
        || ((x === 14 || x === 15) && y >= 9 && y <= 10)
        || ((x === 15 || x === 16) && y === 8);
    }

    function drawWorld() {
      context.clearRect(0, 0, worldWidth, worldHeight);
      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < columns; x += 1) {
          drawGrass(x, y);
          if (isPathTile(x, y)) drawPathTile(x, y);
        }
      }

      flowers.forEach(drawFlower);
      drawHouse();
      treeTiles.forEach(drawTree);
      drawChest();
      drawPlayer();

      context.fillStyle = "rgba(36, 46, 31, 0.68)";
      context.fillRect(16, 15, 91, 24);
      context.fillStyle = "#fff5db";
      context.font = "bold 12px monospace";
      context.textAlign = "left";
      context.fillText("SUNLIT MEADOW", 24, 31);
    }

    function isBlocked(x, y) {
      const tileX = Math.floor(x / tileSize);
      const tileY = Math.floor(y / tileSize);
      if (x < 15 || y < 20 || x > worldWidth - 15 || y > worldHeight - 20) return true;
      if (tileX < 0 || tileY < 0 || tileX >= columns || tileY >= rows) return true;

      if (treeTiles.some((tree) => Math.hypot(x - (tree.x + 0.5) * tileSize, y - (tree.y + 0.5) * tileSize) < 27)) {
        return true;
      }

      if (x > 12 * tileSize && x < 19 * tileSize && y > 2 * tileSize && y < 9 * tileSize) {
        const doorway = tileY === 8 && (tileX === 15 || tileX === 16);
        const wall = tileY === 2 || tileX === 12 || tileX === 18 || tileY === 8;
        if (wall && !doorway) return true;
      }

      return Math.hypot(x - chest.x, y - chest.y) < 23;
    }

    function setWorldStatus(message) {
      status.textContent = positionStorageAvailable
        ? message
        : `${message} Your place may not be saved after leaving this page.`;
    }

    function restorePlayerPosition() {
      let serializedPosition;
      try {
        serializedPosition = window.localStorage.getItem(positionStorageKey);
      } catch {
        positionStorageAvailable = false;
        return;
      }
      if (!serializedPosition) return;

      let savedPosition;
      try {
        savedPosition = JSON.parse(serializedPosition);
      } catch {
        return;
      }
      if (
        !savedPosition
        || !Number.isFinite(savedPosition.x)
        || !Number.isFinite(savedPosition.y)
        || isBlocked(savedPosition.x, savedPosition.y)
      ) return;

      player.x = savedPosition.x;
      player.y = savedPosition.y;
      if (directions[savedPosition.facing]) player.facing = savedPosition.facing;
    }

    function savePlayerPosition() {
      window.clearTimeout(saveTimer);
      saveTimer = null;
      if (!positionStorageAvailable) return;
      try {
        window.localStorage.setItem(positionStorageKey, JSON.stringify({
          x: player.x,
          y: player.y,
          facing: player.facing
        }));
      } catch {
        positionStorageAvailable = false;
        setWorldStatus("You can keep exploring this session.");
      }
    }

    function schedulePositionSave() {
      window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(savePlayerPosition, 350);
    }

    function getMovement() {
      const active = new Set();
      keysDown.forEach((key) => {
        if (movementKeys[key]) active.add(movementKeys[key]);
      });
      if (pressedDirection) active.add(pressedDirection);
      let x = 0;
      let y = 0;
      active.forEach((direction) => {
        x += directions[direction].x;
        y += directions[direction].y;
      });
      const length = Math.hypot(x, y);
      if (length > 0) {
        x /= length;
        y /= length;
      }
      return { x, y };
    }

    function updateNearbyState() {
      const nearby = Math.hypot(player.x - chest.x, player.y - chest.y) < 62;
      if (nearby === chestIsNearby) return;
      chestIsNearby = nearby;
      interactButton.disabled = !nearby;
      interactButton.classList.toggle("is-ready", nearby);
      setWorldStatus(nearby
        ? "You’re beside the chest! Press Open Chest, E, Enter, or Space to take a look."
        : "Use the direction buttons, Arrow keys, or WASD to explore. The chest is inside the wooden house.");
    }

    function updatePlayer(deltaTime) {
      if (chestDialog.open) return;
      const movement = getMovement();
      if (movement.x === 0 && movement.y === 0) return;

      const distance = movementSpeed * deltaTime;
      const nextX = player.x + movement.x * distance;
      const nextY = player.y + movement.y * distance;
      if (!isBlocked(nextX, player.y)) player.x = nextX;
      if (!isBlocked(player.x, nextY)) player.y = nextY;
      if (Math.abs(movement.x) > Math.abs(movement.y)) {
        player.facing = movement.x < 0 ? "left" : "right";
      } else if (movement.y !== 0) {
        player.facing = movement.y < 0 ? "up" : "down";
      }
      schedulePositionSave();
      updateNearbyState();
    }

    function openChest() {
      if (!chestIsNearby || chestDialog.open) return;
      chestDialog.showModal();
      closeChestButton.focus();
    }

    function animate(time) {
      const deltaTime = previousTime ? Math.min((time - previousTime) / 1000, 0.05) : 0;
      previousTime = time;
      updatePlayer(deltaTime);
      drawWorld();
      window.requestAnimationFrame(animate);
    }

    document.addEventListener("keydown", (event) => {
      if (chestDialog.open) {
        if (event.key === "Escape") {
          event.preventDefault();
          chestDialog.close();
        }
        return;
      }
      if (event.target.isContentEditable) return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      if (movementKeys[key]) {
        event.preventDefault();
        keysDown.add(key);
        return;
      }
      if (key === "e") {
        event.preventDefault();
        openChest();
        return;
      }
      if (key === "Enter" || key === " ") {
        if (event.target instanceof HTMLButtonElement) return;
        event.preventDefault();
        openChest();
      }
    });

    document.addEventListener("keyup", (event) => {
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      keysDown.delete(key);
    });

    window.addEventListener("blur", () => {
      keysDown.clear();
      pressedDirection = null;
      game.querySelectorAll(".direction-button").forEach((button) => button.classList.remove("is-pressed"));
    });

    game.querySelectorAll("[data-move]").forEach((button) => {
      const direction = button.dataset.move;
      button.addEventListener("pointerdown", (event) => {
        event.preventDefault();
        pressedDirection = direction;
        button.classList.add("is-pressed");
        button.setPointerCapture(event.pointerId);
      });
      const release = () => {
        if (pressedDirection === direction) pressedDirection = null;
        button.classList.remove("is-pressed");
      };
      button.addEventListener("pointerup", release);
      button.addEventListener("pointercancel", release);
      button.addEventListener("lostpointercapture", release);
      button.addEventListener("click", (event) => {
        if (event.detail !== 0) return;
        const step = tileSize * 0.65;
        const vector = directions[direction];
        const nextX = player.x + vector.x * step;
        const nextY = player.y + vector.y * step;
        if (vector.x && !isBlocked(nextX, player.y)) player.x = nextX;
        if (vector.y && !isBlocked(player.x, nextY)) player.y = nextY;
        player.facing = direction;
        updateNearbyState();
      });
    });

    interactButton.addEventListener("click", openChest);
    closeChestButton.addEventListener("click", () => chestDialog.close());
    chestDialog.addEventListener("close", () => {
      setWorldStatus(chestIsNearby
        ? "Chest closed. You can keep exploring the meadow."
        : "Use the direction buttons, Arrow keys, or WASD to explore. The chest is inside the wooden house.");
    });

    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("pagehide", savePlayerPosition);
    restorePlayerPosition();
    resizeCanvas();
    updateNearbyState();
    if (!positionStorageAvailable) setWorldStatus("You can keep exploring this session.");
    window.requestAnimationFrame(animate);
  }
}
