const storyLinks = [...document.querySelectorAll('.story-nav [data-story-link]')];
const storyCards = storyLinks.map(link => document.getElementById(link.hash.slice(1)));
const supportsScrollTargets = CSS.supports('scroll-target-group: auto') && CSS.supports('selector(:target-current)');

function updateStoryNavigation() {
  const nativeLink = supportsScrollTargets && storyLinks.find(link => link.matches(':target-current'));
  const visibleCard = storyCards.findLast(card => card.getBoundingClientRect().top <= innerHeight * 0.45);
  const activeLink = nativeLink || storyLinks[storyCards.indexOf(visibleCard)] || storyLinks[0];

  for (const link of storyLinks) {
    if (link === activeLink) {
      link.setAttribute('aria-current', 'step');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

if (supportsScrollTargets) {
  document.addEventListener('scrollend', updateStoryNavigation);
} else {
  const observer = new IntersectionObserver(updateStoryNavigation, {
    rootMargin: '0px 0px -55% 0px',
  });
  storyCards.forEach(card => observer.observe(card));
}

window.addEventListener('pageshow', updateStoryNavigation);
window.addEventListener('resize', updateStoryNavigation);
updateStoryNavigation();

const consultTrigger = document.querySelector('[data-open-consult]');
const consultDialog = document.getElementById('consult-dialog');
consultTrigger?.addEventListener('click', () => consultDialog.showModal());
