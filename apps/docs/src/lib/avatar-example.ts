import { check, choice, defineElementExample } from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-avatar',
  names: {
    html: 'war-avatar',
    react: 'WarAvatar',
    angular: 'war-avatar-angular',
    vue: 'WarAvatar',
    blazor: 'WarAvatar',
  },
});

export { check, choice };
export const avatarSource = source;
export const avatarExample = example;
export const avatar = create;

/**
 * Self-contained sample picture (no network call). `label` is drawn on it so
 * different density candidates are recognisable.
 */
export function samplePicture(label = ''): string {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">` +
    `<rect width="96" height="96" fill="slategray"/>` +
    `<circle cx="48" cy="38" r="18" fill="white"/>` +
    `<path d="M14 96c0-22 15-34 34-34s34 12 34 34z" fill="white"/>` +
    `<text x="48" y="90" font-size="14" text-anchor="middle" fill="black">${label}</text>` +
    `</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/** A picture that is deliberately not an image, so the load fails without any network call. */
export const BROKEN_PICTURE = 'data:image/png;base64,AAAA';

/** Row that lays avatars out with a gap. */
export function row(doc: Document, ...children: HTMLElement[]): HTMLElement {
  const box = doc.createElement('div');
  box.style.display = 'flex';
  box.style.alignItems = 'center';
  box.style.gap = 'var(--war-space-sm)';
  box.append(...children);
  return box;
}

/** Status line that shows the last event raised by an avatar. */
export function eventLog(
  doc: Document,
  element: HTMLElement,
  events: readonly string[],
): HTMLElement {
  const log = doc.createElement('p');
  log.setAttribute('role', 'status');
  log.textContent = 'No event yet';
  for (const name of events)
    element.addEventListener(name, (event) => {
      log.textContent = `${name} ${JSON.stringify((event as CustomEvent).detail)}`;
    });
  return log;
}
