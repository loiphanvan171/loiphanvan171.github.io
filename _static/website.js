// The Homepage photos: one photo stays still; two or more slide, with arrows,
// dots and a slow automatic advance that pauses under the pointer and never
// runs when the visitor prefers reduced motion. The build writes the photos
// into the page (website/conf.py); this script only moves them.

const SECONDS_PER_PHOTO = 7;
// The arrows are drawn, not typed: a typed ‹ sits low in its circle, by an amount that depends on the font.
const PREVIOUS_ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6 L9 12 L15 18"/></svg>';
const NEXT_ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6 L15 12 L9 18"/></svg>';

function startPhotoSlider(hero) {
  const track = hero.querySelector(".hero-track");
  const photoCount = track.children.length;
  if (photoCount < 2) {
    return;
  }

  // The arrows and one dot per photo.
  hero.insertAdjacentHTML("beforeend", '<button class="hero-arrow prev" aria-label="Previous photo">' + PREVIOUS_ARROW + "</button>");
  hero.insertAdjacentHTML("beforeend", '<button class="hero-arrow next" aria-label="Next photo">' + NEXT_ARROW + "</button>");
  const dotRow = document.createElement("div");
  dotRow.className = "hero-dots";
  for (let photoNumber = 1; photoNumber <= photoCount; photoNumber++) {
    dotRow.insertAdjacentHTML("beforeend", `<button aria-label="Photo ${photoNumber}"></button>`);
  }
  hero.appendChild(dotRow);
  const dots = dotRow.querySelectorAll("button");

  let shownPhoto = 0;
  let timer = null;

  // Show one photo (counting from 0, wrapping around at both ends) and light its dot.
  function showPhoto(photoIndex) {
    shownPhoto = (photoIndex + photoCount) % photoCount;
    track.style.transform = `translateX(-${shownPhoto * 100}%)`;
    for (let dotIndex = 0; dotIndex < photoCount; dotIndex++) {
      dots[dotIndex].classList.toggle("on", dotIndex === shownPhoto);
    }
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // (Re)start the automatic advance, unless the visitor prefers reduced motion.
  function restartTimer() {
    clearInterval(timer);
    if (!prefersReducedMotion) {
      timer = setInterval(function () { showPhoto(shownPhoto + 1); }, SECONDS_PER_PHOTO * 1000);
    }
  }

  hero.querySelector(".prev").addEventListener("click", function () {
    showPhoto(shownPhoto - 1);
    restartTimer();
  });
  hero.querySelector(".next").addEventListener("click", function () {
    showPhoto(shownPhoto + 1);
    restartTimer();
  });
  dots.forEach(function (dot, dotIndex) {
    dot.addEventListener("click", function () {
      showPhoto(dotIndex);
      restartTimer();
    });
  });
  hero.addEventListener("mouseenter", function () { clearInterval(timer); });
  hero.addEventListener("mouseleave", restartTimer);

  showPhoto(0);
  restartTimer();
}

// The Copy button of a Publication's Cite block: it copies the BibTeX and
// says "Copied" for two seconds. The pages open from the file system too, so
// when the browser refuses the clipboard there, the text is copied the old
// way: selected in a hidden text box.
function copyBySelecting(text) {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.position = "fixed";
  textArea.style.opacity = "0";
  document.body.appendChild(textArea);
  textArea.select();
  document.execCommand("copy");
  textArea.remove();
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).catch(function () { copyBySelecting(text); });
  }
  copyBySelecting(text);
  return Promise.resolve();
}

function startCopyButton(button) {
  const block = button.parentElement.querySelector("pre");
  button.addEventListener("click", function () {
    copyText(block.innerText).then(function () {
      button.textContent = "Copied";
      setTimeout(function () { button.textContent = "Copy"; }, 2000);
    });
  });
}

document.addEventListener("DOMContentLoaded", function () {
  const hero = document.querySelector(".hero");
  if (hero) {
    startPhotoSlider(hero);
  }
  document.querySelectorAll(".copy-button").forEach(startCopyButton);
});
