/** The actions on the far side of the tab bar: toolbar keys, "More" menu and the demo buttons. */
import { findNextIndex } from './tabs-model.js';

/** One button in the tab order, the arrows move between the rest. */
function wireKeys(toolbar: HTMLElement): void {
  const buttons = [...toolbar.querySelectorAll<HTMLButtonElement>('button')];
  const setStop = (stop: HTMLButtonElement): void => {
    for (const button of buttons) button.tabIndex = button === stop ? 0 : -1;
  };
  if (buttons[0]) setStop(buttons[0]);
  buttons.forEach((button, index) => {
    button.addEventListener('focus', () => setStop(button));
    button.addEventListener('keydown', (event) => {
      const rtl = document.documentElement.dir === 'rtl';
      const next = findNextIndex(event.key, index, buttons.length, rtl);
      const target = next === undefined ? undefined : buttons[next];
      if (!target) return;
      event.preventDefault();
      target.focus();
    });
  });
}

/** Opens and closes the menu that holds the actions on the narrowest screens. */
function wireMore(group: HTMLElement): void {
  const more = group.querySelector<HTMLButtonElement>('[data-more]');
  if (!more) return;
  const setOpen = (open: boolean): void => {
    more.setAttribute('aria-expanded', String(open));
  };
  more.addEventListener('click', () => {
    setOpen(more.getAttribute('aria-expanded') !== 'true');
  });
  group.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || more.getAttribute('aria-expanded') !== 'true')
      return;
    setOpen(false);
    more.focus();
  });
  document.addEventListener('click', (event) => {
    if (!group.contains(event.target as Node)) setOpen(false);
  });
}

/** Controls toggle, reset and full screen of the demo stage of one box. */
function wireDemo(box: HTMLElement): void {
  const panel = box.querySelector<HTMLElement>('[data-docs-panel="demo"]');
  const form = panel?.querySelector<HTMLFormElement>('[data-controls]');
  const stage = panel?.querySelector<HTMLElement>('.stage');
  const find = (action: string): HTMLButtonElement | null =>
    box.querySelector(`[data-action="${action}"]`);
  const controls = find('controls');
  controls?.addEventListener('click', () => {
    if (!form) return;
    form.hidden = !form.hidden;
    controls.setAttribute('aria-pressed', String(!form.hidden));
  });
  find('reset')?.addEventListener('click', () => form?.reset());
  const fullscreen = find('fullscreen');
  if (fullscreen && !document.fullscreenEnabled) fullscreen.remove();
  fullscreen?.addEventListener('click', () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void stage?.requestFullscreen();
  });
}

/** Wires the actions of one tab box. */
export function wireActions(box: HTMLElement): void {
  wireDemo(box);
  for (const group of box.querySelectorAll<HTMLElement>('[data-actions]')) {
    wireMore(group);
    const toolbar = group.querySelector<HTMLElement>('[role=toolbar]');
    if (toolbar) wireKeys(toolbar);
  }
}
