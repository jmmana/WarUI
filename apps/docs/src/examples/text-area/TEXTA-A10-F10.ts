import {
  WarTextArea,
} from '@warlockcode/warui';
import {
  choice,
  readout,
  stack,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A10-F10',
    title: 'Portals and micro-frontends',
    description:
      'Renders popups into a scoped portal `container` with isolated styles and supports `WarTextArea.registerAs()` / `tagPrefix` so multiple versions coexist without global clashes.',
    expectedBehavior:
      'Both prefixed custom-element versions operate side by side independently and portal popups into the chosen container with cleanup on removal.',
    controls: [
      choice('prefix', 'Tag prefix', 'v2', ['v2', 'team-a', 'legacy']),
      choice('container', 'Container', 'portal-box', ['portal-box', 'inline']),
    ],
    render(target, { prefix, container }) {
      const doc = target.ownerDocument;
      const pfx = String(prefix);
      const scopedTag = `${pfx}-text-area`;
      WarTextArea.registerAs(scopedTag);

      const portalBox = doc.createElement('div');
      portalBox.id = `portal-${pfx}`;

      const v1 = doc.createElement('war-text-area') as WarTextArea;
      v1.label = 'Core <war-text-area>';
      v1.value = 'Primary app @';
      v1.mentions = [{ id: '1', label: 'Ada Lovelace' }];

      const v2 = doc.createElement(scopedTag) as WarTextArea;
      v2.label = `Scoped <${scopedTag}>`;
      v2.value = 'Micro-frontend @';
      v2.emojiPicker = true;
      v2.mentions = [{ id: '2', label: 'Grace Hopper' }];
      if (container === 'portal-box') {
        v2.container = portalBox;
      }

      const status = readout(
        doc,
        `v1.prefix=${v1.resolvedTagPrefix} | v2.prefix=${v2.resolvedTagPrefix} | portal=${container === 'portal-box' ? `#${portalBox.id}` : 'shadow-root'}`,
      );

      target.append(stack(doc, v1, v2, portalBox, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Scoped micro-frontend'],
      ['tag-prefix', 'v2'],
    ]),
);
