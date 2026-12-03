import { check, choice, defineElementExample } from './element-example.js';
import type { Control } from './examples.js';

const avatarDefinition = defineElementExample({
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
export const avatarSource = avatarDefinition.source;
export const avatar = avatarDefinition.create;
export const avatarExample = avatarDefinition.example;

const groupDefinition = defineElementExample({
  tag: 'war-avatar-group',
  names: {
    html: 'war-avatar-group',
    react: 'WarAvatarGroup',
    angular: 'war-avatar-group-angular',
    vue: 'WarAvatarGroup',
    blazor: 'WarAvatarGroup',
  },
});

export const groupSource = groupDefinition.source;
export const groupExample = groupDefinition.example;
export const avatarGroup = groupDefinition.create;

export const PEOPLE = [
  'Ada Lovelace',
  'Grace Hopper',
  'Alan Turing',
  'Katherine Johnson',
  'Linus Torvalds',
  'Margaret Hamilton',
  'Dennis Ritchie',
] as const;

type Attrs = readonly [string, string | true][];

/** Avatars for the given names, created for the demos. */
export function avatarsOf(
  doc: Document,
  names: readonly string[],
  attributes: Attrs = [],
): HTMLElement[] {
  return names.map((name) => avatar(doc, '', [['name', name], ...attributes]));
}

/** Source of a group with one avatar per name, for every framework. */
export function groupWithAvatarsSource(
  frame: Parameters<typeof avatarSource>[0],
  names: readonly string[],
  groupAttributes: Attrs = [],
  avatarAttributes: Attrs = [],
): string {
  const children = names
    .map(
      (name) =>
        `  ${avatarSource(frame, '', [['name', name], ...avatarAttributes])}`,
    )
    .join('\n');
  return groupSource(frame, `\n${children}\n`, groupAttributes);
}

/** Number control (rendered as an input with min and max). */
export function number(
  name: string,
  label: string,
  defaultValue: number,
  min: number,
  max: number,
): Control {
  return { name, label, type: 'number', default: defaultValue, min, max };
}

/** Live status line that demos use to show the last event. */
export function status(doc: Document, text: string): HTMLElement {
  const line = doc.createElement('p');
  line.setAttribute('role', 'status');
  line.style.margin = 'var(--war-space-sm) 0 0';
  line.style.fontSize = 'var(--war-font-size-sm)';
  line.textContent = text;
  return line;
}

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
