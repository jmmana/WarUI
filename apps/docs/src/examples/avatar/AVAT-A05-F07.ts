import {
  actionButton,
  avatar,
  avatarExample,
  avatarSource,
  check,
  log,
  panel,
} from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A05-F07',
    title: 'Pointer-free alternatives',
    description:
      'Click and hover each have a keyboard path: Enter or Space activates, focusing shows the details. Activation is announced when announce-level is verbose.',
    expectedBehavior:
      'With the pointer disabled, the avatar still activates from the keyboard and from the labelled button.',
    controls: [check('pointerDisabled', 'Pointer disabled', true)],
    render(target, { pointerDisabled }) {
      const doc = target.ownerDocument;
      const element = avatar(doc, '', [
        ['name', 'Ana Lopez'],
        ['interactive', true],
        ['tooltip-text', 'Ana Lopez, team lead'],
        ['announce-level', 'verbose'],
      ]);
      element.style.pointerEvents = pointerDisabled === true ? 'none' : '';
      const activations = log(doc);
      element.addEventListener('war-activate', (event) => {
        activations.add(
          `Activated by ${(event as CustomEvent<{ source: string }>).detail.source}`,
        );
      });
      const alternative = actionButton(doc, 'Activate avatar (button)', () => {
        (
          element.shadowRoot?.querySelector('[part=base]') as HTMLElement | null
        )?.click();
      });
      target.append(panel(doc, element, alternative, activations.element));
    },
  },
  (frame) =>
    avatarSource(frame, '', [
      ['name', 'Ana Lopez'],
      ['interactive', true],
      ['tooltip-text', 'Ana Lopez, team lead'],
      ['announce-level', 'verbose'],
    ]),
);
