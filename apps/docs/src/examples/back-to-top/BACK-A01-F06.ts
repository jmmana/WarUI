import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A01-F06',
    title: 'Hide near the footer',
    description:
      'Lift above or hide near a footer so the button never covers it.',
    expectedBehavior:
      'When the footer enters the panel the button lifts above it or hides, depending on the behavior.',
    controls: [choice('behavior', 'Behavior', 'lift', ['lift', 'hide'])],
    render(target, { behavior }) {
      const { root, panel, button } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['footer-behavior', String(behavior)],
      ]);
      const footer = target.ownerDocument.createElement('footer');
      footer.id = 'war-back-to-top-footer';
      footer.textContent = 'Footer';
      footer.style.cssText = 'padding:1rem;background:rgba(128,128,128,.25);';
      panel.append(footer);
      button.setAttribute('avoid-footer', '#war-back-to-top-footer');
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['avoid-footer', 'footer'],
      ['footer-behavior', 'lift'],
    ]),
);
