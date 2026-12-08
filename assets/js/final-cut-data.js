export const progressKey = "khadija-final-cut-progress-v1";
export const sessionProgressKey = `${progressKey}-session`;
export const sceneNames = ["signal", "bay", "color"];
export const correctAnswers = {
  signal: "24",
  bay: "light",
  color: "decreased"
};
export const retryGuidance = {
  signal: "Compare each reading with the one before it, then check the next change too.",
  bay: "Think about which signal needs matter between its source and the camera.",
  color: "Compare the pink and green references on this strip, then choose again."
};
export const sceneExplanations = [
  "Evidence confirmed — 3, 6, 12, 24, 48. Each reading doubles, so the missing value is 24.",
  "Evidence confirmed — light can travel through a vacuum. Sound needs a medium, so the bang cannot reach the camera directly through empty space.",
  "Evidence confirmed — on this indicator strip, pink is acidic and green is near-neutral, so the pH decreased."
];

export const portfolioFrames = [
  {
    title: "Logic Gates",
    project: "Project 1 · Logic Gates",
    image: "./images/logic-gates-breadboard.jpg",
    imageAlt: "A breadboard setup with jumper wires and a lit LED for the Logic Gates project",
    link: "https://youtu.be/cS_WJM3nqYg?si=HqEYfz75KNwiB-9G",
    note: "Add your detail: which logic-gate circuit did you build, and what did you learn while testing it?"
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
    project: "Hour of Code project",
    image: "./images/Project 2 photo.jpeg",
    imageAlt: "A group of young learners holding certificates after a coding and technology activity",
    link: "https://youtube.com/watch?v=thGcizlrxiU&si=lkyNoaYHml2lD8ZD",
    note: "Experience detail to add: what was your role, and what concept or activity did you share?"
  }
];
