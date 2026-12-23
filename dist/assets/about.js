const tabs = [...document.querySelectorAll('.tabs button')];
const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0;

function selectTab(index) {
  if (index === current) return;
  const previous = current;
  current = index;
  const direction = index > previous ? 1 : -1;

  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(i === current));
    tab.tabIndex = i === current ? 0 : -1;
    const panel = panels[i];
    panel.getAnimations().forEach(animation => animation.cancel());
    panel.inert = i !== current;
    panel.hidden = i !== current && (i !== previous || reducedMotion.matches);
  });

  if (reducedMotion.matches) return;
  const timing = {duration: 350, easing: 'ease-in-out', fill: 'forwards'};
  const center = {opacity: 1, transform: 'translateX(0)'};
  const side = sign => ({opacity: 0, transform: 'translateX(' + sign * 100 + '%)'});
  const exit = panels[previous].animate([center, side(-direction)], timing);
  exit.onfinish = () => {
    if (previous !== current) panels[previous].hidden = true;
    exit.cancel();
  };
  panels[current].animate([side(direction), center], {...timing, fill: 'none'});
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(index));
  tab.addEventListener('keydown', event => {
    const destinations = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length,
      ArrowRight: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    const next = destinations[event.key];
    tabs[next].focus();
    selectTab(next);
  });
});
