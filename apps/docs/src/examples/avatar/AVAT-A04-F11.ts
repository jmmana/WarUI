import { avatar, avatarExample, avatarSource, row } from '../../lib/avatar-example.js';

type DemoAvatar = HTMLElement & {
  sprite?: { src: string; columns: number; rows: number };
  index?: number;
};

/** Self-contained 3 x 2 sheet (no network call); each tile carries its index. */
function sampleSheet(): string {
  const colours = ['slategray', 'steelblue', 'seagreen', 'darkorange', 'indianred', 'mediumpurple'];
  const tiles = colours
    .map((colour, i) => {
      const x = (i % 3) * 96;
      const y = Math.floor(i / 3) * 96;
      return (
        `<rect x="${x}" y="${y}" width="96" height="96" fill="${colour}"/>` +
        `<text x="${x + 48}" y="${y + 60}" font-size="40" text-anchor="middle" fill="white">${i}</text>`
      );
    })
    .join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 288 192">${tiles}</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export default avatarExample(
  {
    featureId: 'AVAT-A04-F11',
    title: 'Server-provided sprites',
    description:
      'Reads pictures from one sprite sheet by index, so many avatars share one request. The layout is data ({ src, columns, rows }); tiles are read row by row. An index outside the sheet shows the fallback and raises war-error.',
    expectedBehavior:
      'Each index shows its own tile of the same sheet and scales with the avatar size; an index outside 0–5 shows the initials and logs war-error.',
    controls: [{ name: 'index', label: 'Index', type: 'number', default: 1, min: -1, max: 7 }],
    render(target, { index }) {
      const doc = target.ownerDocument;
      const make = (size: string): DemoAvatar => {
        const element = avatar(doc, '', [['name', 'Sprite person']]) as DemoAvatar;
        element.style.setProperty('--war-avatar-size', size);
        element.sprite = { src: sampleSheet(), columns: 3, rows: 2 };
        element.index = Number(index);
        return element;
      };
      const log = doc.createElement('p');
      log.setAttribute('role', 'status');
      log.textContent = 'No error';
      const small = make('2rem');
      const large = make('4rem');
      large.addEventListener('war-error', (event) => {
        log.textContent = `war-error ${JSON.stringify((event as CustomEvent).detail)}`;
      });
      target.append(row(doc, small, large), log);
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Sprite person'],
      ['index', '1'],
    ]),
);
