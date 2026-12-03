import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A01-F07',
    title: 'Show by section',
    description: 'Appear only while chosen sections are in view.',
    expectedBehavior:
      'The button shows only while the highlighted section is visible in the panel.',
    controls: [
      {
        name: 'enabled',
        label: 'Restrict to section',
        type: 'checkbox',
        default: true,
      },
    ],
    render(target, { enabled }) {
      const { root, panel, button } = backToTopDemo(target.ownerDocument, [
        ['threshold', '0'],
      ]);
      const section = target.ownerDocument.createElement('section');
      section.className = 'war-back-to-top-section';
      section.style.cssText = 'padding:1rem;background:rgba(128,128,128,.25);';
      section.textContent = 'Section where the button is allowed';
      panel.insertBefore(section, panel.children[12] ?? null);
      if (enabled === true)
        button.setAttribute('show-in', '.war-back-to-top-section');
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['show-in', '.docs-section'],
    ]),
);
