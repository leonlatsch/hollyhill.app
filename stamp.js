const SCENE_WIDTH = 280;
const PAPER = { width: 112, height: 141 };
const TOP = { x: 140, y: 112, degrees: -4 };
const SEAL_POSITION = { x: 18, y: 34 };
const IMPRINTS_PER_PAPER = 3;

const scene = document.querySelector(".stack");
const stamp = scene.querySelector(".stamp");
const sealTemplate = document.querySelector("#seal");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const papers = [...scene.querySelectorAll(".paper")];

let isPressing = false;
let imprintsOnTop = 0;

const wait = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

function rotate(point, degrees) {
  const angle = (degrees * Math.PI) / 180;
  return {
    x: point.x * Math.cos(angle) - point.y * Math.sin(angle),
    y: point.x * Math.sin(angle) + point.y * Math.cos(angle),
  };
}

function positionOnTopPaper(event) {
  const bounds = scene.getBoundingClientRect();
  const unit = bounds.width / SCENE_WIDTH;
  const position = rotate(
    { x: (event.clientX - bounds.left) / unit - TOP.x, y: (event.clientY - bounds.top) / unit - TOP.y },
    -TOP.degrees
  );
  const isInside = Math.abs(position.x) <= PAPER.width / 2 && Math.abs(position.y) <= PAPER.height / 2;
  return isInside ? position : SEAL_POSITION;
}

function addImprint(position, tilt) {
  const area = papers.at(-1).querySelector(".imprints");
  const seal = sealTemplate.content.firstElementChild.cloneNode(true);
  seal.style.setProperty("--x", position.x + PAPER.width / 2);
  seal.style.setProperty("--y", position.y + PAPER.height / 2);
  seal.style.setProperty("--tilt", `${tilt}deg`);
  area.append(seal);
  while (area.children.length > IMPRINTS_PER_PAPER) area.firstElementChild.remove();
  imprintsOnTop += 1;
}

function moveTopToBack() {
  papers.unshift(papers.pop());
  papers.forEach((paper, index) => {
    paper.dataset.place = index;
  });
  imprintsOnTop = 0;
}

async function press(position, tilt) {
  if (isPressing) return;
  isPressing = true;
  if (!reduceMotion.matches) {
    const offset = rotate(position, TOP.degrees);
    stamp.style.setProperty("--x", TOP.x + offset.x);
    stamp.style.setProperty("--y", TOP.y + offset.y);
    stamp.classList.add("is-pressed");
    await wait(170);
  }
  addImprint(position, tilt);
  if (!reduceMotion.matches) {
    await wait(70);
    stamp.classList.remove("is-pressed");
    stamp.style.removeProperty("--x");
    stamp.style.removeProperty("--y");
    await wait(380);
  }
  if (imprintsOnTop >= IMPRINTS_PER_PAPER) moveTopToBack();
  isPressing = false;
}

async function introduce() {
  await wait(150);
  scene.classList.add("is-fanned");
  await wait(reduceMotion.matches ? 0 : 650);
  await press(SEAL_POSITION, -8);
}

scene.addEventListener("click", (event) => {
  press(positionOnTopPaper(event), Math.random() * 32 - 16);
});

introduce();
