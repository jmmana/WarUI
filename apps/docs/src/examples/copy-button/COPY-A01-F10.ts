import {
  copyButton,
  copyButtonExample,
  copyButtonSource,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A01-F10',
    title: 'Copy a link or share URL',
    description:
      'Copies the current page or a computed URL. Relative URLs are resolved, parameters can be added or removed, and credentials are always dropped.',
    expectedBehavior:
      'The copied link is absolute, keeps utm_source, and no longer contains the token parameter or the #fragment (add keep-hash to keep it).',
    controls: [],
    render(target) {
      const element = copyButton(target, 'Copy share link', [
        ['url', '?token=secret&page=2'],
        ['remove-params', 'token'],
      ]);
      element.params = { utm_source: 'docs' };
    },
  },
  (frame) =>
    copyButtonSource(
      frame,
      'Copy share link',
      [
        ['url', '/pricing?token=secret'],
        ['remove-params', 'token'],
      ],
      "el.params = { utm_source: 'docs' };",
    ),
);
