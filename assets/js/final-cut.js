const finalCut = document.querySelector("[data-screening-room]");

if (finalCut) {
  const progressKey = "khadija-final-cut-progress-v1";
  const sessionProgressKey = `${progressKey}-session`;
  const sceneNames = ["signal", "bay", "color"];
  const savedFrames = [
    {
      title: "A little world in the making",
      project: "Project 1 · Minecraft",
      image: "./images/minecraft-project.webp",
      imageAlt: "A Minecraft house built from stone and timber beside a garden",
      link: "https://youtu.be/cS_WJM3nqYg?si=HqEYfz75KNwiB-9G",
      note: "Add your detail: what did you design or learn while building this world?"
    },
    {
      title: "Build, test, adjust",
      project: "Robotics project",
      image: "./images/Project3 photo.jpeg",
      imageAlt: "A small programmable robotics vehicle on a work table beside a laptop",
      link: "https://youtube.com/watch?v=b5RCqQ4oyiA&si=9LDdxBW4p4OLybft",
      note: "Testing detail to add: what did you try, what went wrong, and what adjustment helped?"
    },
    {
      title: "Hour of Code",
      project: "AI learning activity",
      image: "./images/Project 2 photo.jpeg",
      imageAlt: "A group of young learners holding certificates after an AI-themed activity",
      link: "https://youtube.com/watch?v=thGcizlrxiU&si=lkyNoaYHml2lD8ZD",
      note: "Experience detail to add: what was your role, and what concept or activity did you share?"
    }
  ];
  const sceneExplanations = [
    "That’s it: 3, 6, 12, 24, 48. Each reading doubles, so the missing value is 24.",
    "That’s it: light can travel through a vacuum. Sound needs a medium, so the bang cannot reach the camera directly through empty space.",
    "That’s it: on this indicator strip, pink is acidic and green is near-neutral, so the pH decreased."
  ];

  const scenes = Array.from(finalCut.querySelectorAll("[data-scene]"));
  const frameSlots = Array.from(finalCut.querySelectorAll("[data-frame]"));
  const welcome = finalCut.querySelector(".booth-welcome");
  const enterButton = finalCut.querySelector("[data-enter-booth]");
  const player = finalCut.querySelector("[data-cut-player]");
  const count = finalCut.querySelector("[data-reel-count]");
  const storageNote = finalCut.querySelector("[data-storage-note]");
  const announcement = finalCut.querySelector("[data-game-announcement]");
  const contactSheet = finalCut.querySelector("[data-contact-sheet]");
  const contactSheetTitle = finalCut.querySelector("#contact-sheet-title");
  const replayButton = finalCut.querySelector("[data-replay]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let entered = false;
  let progress = [false, false, false];
  let progressStorage = null;
  let progressStorageIsSession = false;
  let storageMessage = "Progress saves on this device when browser storage is available.";

  function showStorageMessage(message) {
    storageMessage = message;
    if (storageNote) storageNote.textContent = message;
  }

  function getProgressStorage() {
    try {
      return { storage: window.localStorage, sessionOnly: false };
    } catch (error) {
      try {
        return { storage: window.sessionStorage, sessionOnly: true };
      } catch (sessionError) {
        return { storage: null, sessionOnly: true };
      }
    }
  }

  function normalizeProgress(value) {
    if (!value || !Array.isArray(value.reels) || value.reels.length !== sceneNames.length) {
      return null;
    }

    const reels = value.reels.map((reel) => reel === true);
    for (let index = 1; index < reels.length; index += 1) {
      if (!reels[index - 1]) reels[index] = false;
    }
    return reels;
  }

  function loadProgress() {
    const preferred = getProgressStorage();
    progressStorage = preferred.storage;
    progressStorageIsSession = preferred.sessionOnly;

    if (!progressStorage) {
      showStorageMessage("Browser storage is unavailable. Progress will work for this visit.");
      return;
    }

    const key = preferred.sessionOnly ? sessionProgressKey : progressKey;
    try {
      const saved = progressStorage.getItem(key);
      if (!saved) {
        if (progressStorageIsSession) {
          showStorageMessage("Progress will be kept for this tab only.");
        }
        return;
      }

      const parsed = JSON.parse(saved);
      const restored = normalizeProgress(parsed);
      if (!restored) {
        showStorageMessage("A saved game could not be read. You can still play from the beginning.");
        return;
      }

      progress = restored;
      if (preferred.sessionOnly) {
        showStorageMessage("Progress will be kept for this tab only.");
      }
    } catch (error) {
      try {
        progressStorage = window.sessionStorage;
        progressStorageIsSession = true;
        const saved = progressStorage.getItem(sessionProgressKey);
        const restored = saved ? normalizeProgress(JSON.parse(saved)) : null;
        if (restored) progress = restored;
        showStorageMessage("Browser storage is limited. Progress will be kept for this tab only.");
      } catch (sessionError) {
        progressStorage = null;
        showStorageMessage("Browser storage is unavailable. Progress will work for this visit.");
      }
    }
  }

  function saveProgress() {
    const savedValue = JSON.stringify({ reels: progress });

    if (progressStorage) {
      try {
        progressStorage.setItem(progressStorageIsSession ? sessionProgressKey : progressKey, savedValue);
        if (progressStorageIsSession) {
          showStorageMessage("Progress will be kept for this tab only.");
        }
        return;
      } catch (error) {
        progressStorage = null;
        progressStorageIsSession = false;
      }
    }

    try {
      progressStorage = window.sessionStorage;
      progressStorageIsSession = true;
      progressStorage.setItem(sessionProgressKey, savedValue);
      showStorageMessage("Browser storage is limited. Progress will be kept for this tab only.");
    } catch (error) {
      progressStorage = null;
      showStorageMessage("Browser storage is unavailable. Progress will work for this visit.");
    }
  }

  function createFrameCard(frame, index) {
    const card = frameSlots[index];
    const image = document.createElement("img");
    const copy = document.createElement("div");
    const project = document.createElement("p");
    const title = document.createElement("h4");
    const note = document.createElement("p");
    const link = document.createElement("a");

    image.src = frame.image;
    image.alt = frame.imageAlt;
    image.loading = "lazy";
    copy.className = "frame-copy";
    project.className = "frame-project";
    project.textContent = frame.project;
    title.textContent = frame.title;
    note.className = "frame-note";
    note.textContent = frame.note;
    link.className = "frame-project-link";
    link.href = frame.link;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "View project";
    link.setAttribute("aria-label", `View ${frame.project} video on YouTube (opens in a new tab)`);

    copy.append(project, title, note, link);
    card.replaceChildren(image, copy);
    card.classList.add("is-unlocked");
    card.setAttribute("aria-label", `Restored frame: ${frame.title}`);
    card.dataset.frame = String(index);
  }

  function updateProgress() {
    const restoredCount = progress.filter(Boolean).length;
    count.textContent = String(restoredCount);
    finalCut.querySelector(".reel-counter").setAttribute("aria-label", `${restoredCount} of 3 reels restored`);

    scenes.forEach((scene, index) => {
      const unlocked = index === 0 || progress[index - 1];
      scene.hidden = !progress[index] && !unlocked;
      scene.classList.toggle("is-solved", progress[index]);

      const answerButtons = scene.querySelectorAll("[data-choice]");
      answerButtons.forEach((button) => {
        button.disabled = progress[index];
      });

      const feedback = scene.querySelector("[data-feedback]");
      if (progress[index] && !feedback.textContent) {
        feedback.textContent = sceneExplanations[index];
      }

      if (progress[index]) {
        scene.querySelector(".scene-hint").hidden = true;
        scene.querySelector(".scene-freeze").hidden = false;
        const solvedEvidence = scene.querySelector("[data-signal-restored], [data-physics-restored], [data-chemistry-restored]");
        if (solvedEvidence) solvedEvidence.hidden = false;
        createFrameCard(savedFrames[index], index);
      } else {
        scene.querySelector(".scene-freeze").hidden = true;
      }

      const frame = frameSlots[index];
      if (!progress[index]) {
        frame.replaceChildren();
        frame.classList.remove("is-unlocked", "is-entering");
        frame.removeAttribute("aria-label");
        frame.innerHTML = `<p class="frame-locked">FRAME 0${index + 1} <span>· LOCKED</span></p>`;
      }
    });

    const isComplete = restoredCount === sceneNames.length;
    contactSheet.classList.toggle("is-complete", isComplete);
    contactSheetTitle.textContent = isComplete ? "Behind the Scenes" : "Frames as they’re restored";
    replayButton.hidden = !isComplete;
    if (isComplete) {
      announcement.textContent = "All three reels restored. Behind the Scenes contact sheet complete.";
    }
  }

  function handleAnswer(event) {
    const button = event.target.closest("[data-answer][data-choice]");
    if (!button || !finalCut.contains(button) || button.disabled) return;

    const sceneName = button.dataset.answer;
    const sceneIndex = sceneNames.indexOf(sceneName);
    const scene = scenes[sceneIndex];
    const feedback = scene.querySelector(`[data-feedback="${sceneName}"]`);
    const correctAnswers = { signal: "24", bay: "light", color: "decreased" };

    if (button.dataset.choice !== correctAnswers[sceneName]) {
      const guidance = {
        signal: "Not quite. Compare each reading with the one before it, then check the next change too. You can try again.",
        bay: "Not quite. Think about which signal needs matter between its source and the camera. You can try again.",
        color: "Not quite. Compare the pink and green references on this strip, then choose again."
      };
      feedback.textContent = guidance[sceneName];
      announcement.textContent = feedback.textContent;
      return;
    }

    const explanations = {
      signal: sceneExplanations[0],
      bay: sceneExplanations[1],
      color: sceneExplanations[2]
    };

    progress[sceneIndex] = true;
    feedback.textContent = explanations[sceneName];

    if (sceneName === "signal") finalCut.querySelector("[data-signal-restored]").hidden = false;
    if (sceneName === "bay") finalCut.querySelector("[data-physics-restored]").hidden = false;
    if (sceneName === "color") finalCut.querySelector("[data-chemistry-restored]").hidden = false;

    saveProgress();
    updateProgress();

    const frame = frameSlots[sceneIndex];
    frame.classList.add("is-entering");
    announcement.textContent = `${explanations[sceneName]} Portfolio frame added to the contact sheet.`;

    if (!reducedMotion.matches && sceneIndex < scenes.length - 1) {
      window.setTimeout(() => {
        scenes[sceneIndex + 1].scrollIntoView({ behavior: "smooth", block: "center" });
      }, 540);
    }
  }

  function enterBooth() {
    if (entered) return;
    entered = true;
    enterButton.disabled = true;
    welcome.classList.add("is-leaving");
    finalCut.classList.add("booth-entered");
    const duration = reducedMotion.matches ? 0 : 680;

    window.setTimeout(() => {
      welcome.hidden = true;
      player.hidden = false;
      updateProgress();
      storageNote.textContent = storageMessage;
      announcement.textContent = "Screening room ready. Scene one: The Signal.";
      player.querySelector("[data-scene]:not([hidden]) h4").setAttribute("tabindex", "-1");
      player.querySelector("[data-scene]:not([hidden]) h4").focus();
    }, duration);
  }

  function updateSignalScrubber(event) {
    const slider = event.target;
    if (!slider.matches("[data-signal-scrubber]")) return;

    const beat = Number(slider.value);
    const beatElement = finalCut.querySelector(`[data-beat="${beat}"]`);
    finalCut.querySelectorAll(".timeline-beat").forEach((item) => {
      item.classList.toggle("is-focused", item === beatElement);
    });

    const label = beatElement.querySelector("strong").textContent;
    const focusText = `Beat ${String(beat + 1).padStart(2, "0")} · ${label === "?" ? "missing reading" : `${label} readings`}`;
    finalCut.querySelector("[data-signal-focus]").textContent = focusText;
    slider.setAttribute("aria-valuetext", focusText);
  }

  function toggleLayer(event) {
    const button = event.target.closest("[data-layer-toggle]");
    if (!button) return;

    const layer = button.dataset.layerToggle;
    const isOn = button.getAttribute("aria-pressed") === "true";
    button.setAttribute("aria-pressed", String(!isOn));
    button.querySelector(".layer-state").textContent = isOn ? "Off" : "On";
    finalCut.querySelector(`[data-layer-row="${layer}"]`).classList.toggle("is-muted", isOn);
  }

  function replay() {
    progress = [false, false, false];
    saveProgress();
    scenes.forEach((scene) => {
      scene.querySelector("[data-feedback]").textContent = "";
      scene.querySelector(".scene-hint").hidden = false;
      scene.querySelector(".scene-hint").open = false;
      scene.querySelector(".scene-freeze").hidden = true;
      scene.querySelectorAll("[data-choice]").forEach((button) => {
        button.disabled = false;
      });
      const solvedEvidence = scene.querySelector("[data-signal-restored], [data-physics-restored], [data-chemistry-restored]");
      if (solvedEvidence) solvedEvidence.hidden = true;
    });
    finalCut.querySelectorAll("[data-layer-toggle]").forEach((button) => {
      button.setAttribute("aria-pressed", "true");
      button.querySelector(".layer-state").textContent = "On";
      finalCut.querySelector(`[data-layer-row="${button.dataset.layerToggle}"]`).classList.remove("is-muted");
    });
    finalCut.querySelector("[data-signal-scrubber]").value = "2";
    updateSignalScrubber({ target: finalCut.querySelector("[data-signal-scrubber]") });
    announcement.textContent = "Reels reset. Scene one: The Signal.";
    updateProgress();
    scenes[0].scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "center" });
  }

  loadProgress();
  storageNote.textContent = storageMessage;
  updateProgress();

  enterButton.addEventListener("click", enterBooth);
  finalCut.addEventListener("click", handleAnswer);
  finalCut.addEventListener("click", toggleLayer);
  finalCut.addEventListener("input", updateSignalScrubber);
  updateSignalScrubber({ target: finalCut.querySelector("[data-signal-scrubber]") });
  replayButton.addEventListener("click", replay);
}
