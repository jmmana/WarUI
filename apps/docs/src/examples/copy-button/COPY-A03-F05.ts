import {
  copyButtonExample,
  copyButtonSource,
  plainButton,
  stage,
  toggle,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A03-F05',
    title: 'Inside an input',
    description:
      'Attaches inside the end of an input as an adornment; the input padding adapts so text never runs under it.',
    expectedBehavior:
      'Type a long value: the text stops before the button. Turn the adornment off to see the plain input.',
    controls: [toggle('adornment', 'Adornment', true)],
    render(target, state) {
      const wrap = stage(
        target,
        'div',
        '',
        'position:relative;max-width:18rem',
      );
      const input = wrap.ownerDocument.createElement('input');
      input.id = 'a03-f05-input';
      input.value = 'https://warui.dev/docs/a/very/long/path';
      input.setAttribute('aria-label', 'Share link');
      input.style.cssText = 'box-sizing:border-box;width:100%;padding:0.5rem';
      wrap.append(input);
      const attributes: [string, string | true][] = [
        ['for', '#a03-f05-input'],
        ['icon-only', true],
        ['label', 'Copy link'],
        ['variant', 'ghost'],
        ['size', 'sm'],
      ];
      if (state.adornment) attributes.push(['adornment', true]);
      const button = plainButton(wrap, '', attributes);
      if (!state.adornment) button.style.display = 'block';
    },
  },
  (frame) =>
    copyButtonSource(frame, '', [
      ['for', '#share-link'],
      ['icon-only', true],
      ['label', 'Copy link'],
      ['variant', 'ghost'],
      ['adornment', true],
    ]),
);
