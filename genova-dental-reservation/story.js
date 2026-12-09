const storyLinks = [...document.querySelectorAll('.story-nav [data-story-link]')];
const storyAnchors = storyLinks.map(link => document.getElementById(link.hash.slice(1)));
const storyStack = document.querySelector('.story-stack');
const storyCards = [...storyStack.querySelectorAll('.story-card')];
const storyHeader = document.querySelector('.header');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const cardOffset = 10;
let stackTop = 0;
let deckHeight = 0;
let storyFrame = 0;

function updateStory() {
  storyFrame = 0;
  // The anchors stay in the document flow while the cards stick to the viewport.
  const anchorTops = storyAnchors.map(anchor => anchor.getBoundingClientRect().top);
  const activeIndex = Math.max(0, anchorTops.findLastIndex(top => top <= innerHeight * 0.45));

  storyLinks.forEach((link, index) => {
    if (index === activeIndex) {
      link.setAttribute('aria-current', 'step');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  if (storyStack.classList.contains('is-stacking')) {
    storyCards.slice(0, -1).forEach((card, index) => {
      const nextDistance = anchorTops[index + 1] - stackTop - (index + 1) * cardOffset;
      const overlap = Math.max(0, Math.min(1, 1 - nextDistance / deckHeight));
      card.style.setProperty('--story-scale', String(1 - overlap * 0.015));
    });
  }
}

function queueStory() {
  if (!storyFrame) storyFrame = requestAnimationFrame(updateStory);
}

function sizeStory() {
  storyStack.style.removeProperty('--story-card-height');
  stackTop = storyHeader.offsetHeight + 16;
  deckHeight = Math.max(...storyCards.map(card => card.offsetHeight));
  const deckBottom = stackTop + deckHeight + (storyCards.length - 1) * cardOffset;
  const canStack = !reducedMotion.matches && deckBottom + 16 <= innerHeight;

  storyStack.classList.toggle('is-stacking', canStack);
  storyStack.style.setProperty('--story-card-height', `${deckHeight}px`);
  storyCards.forEach((card, index) => {
    card.style.setProperty('--story-top', `${stackTop + index * cardOffset}px`);
  });
  queueStory();
}

const storySizeObserver = new ResizeObserver(sizeStory);
storyCards.forEach(card => storySizeObserver.observe(card.querySelector('.story-card-inner')));
storySizeObserver.observe(storyHeader);
window.addEventListener('scroll', queueStory, { passive: true });
window.addEventListener('resize', sizeStory);
window.addEventListener('pageshow', sizeStory);
reducedMotion.addEventListener('change', sizeStory);
sizeStory();

const consultTrigger = document.querySelector('[data-open-consult]');
const consultDialog = document.getElementById('consult-dialog');
consultTrigger?.addEventListener('click', () => consultDialog.showModal());
