import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  readout,
  stage,
  text,
} from '../../lib/divider-example.js';

type Live = HTMLElement & {
  spacing: string;
  count: string;
  toggle(force?: boolean): boolean;
  updateComplete: Promise<unknown>;
};

export default dividerExample(
  {
    featureId: 'DIVI-A05-F04',
    title: 'Screen-reader announcements',
    description:
      'Toggles, count changes and loading are announced through the single shared polite live region; bursts are grouped into one message. Verbosity is off, minimal or verbose.',
    expectedBehavior:
      'Each change adds a message to the log; changes made in quick succession are grouped.',
    api: [
      {
        kind: 'attribute',
        name: 'announce-level',
        type: 'off | minimal | verbose',
        description: 'How much is announced. Defaults to minimal.',
      },
      {
        kind: 'method',
        name: 'announce(message)',
        description:
          'Queues a custom message; grouped and muted like the rest.',
      },
    ],
    controls: [
      choice('verbosity', 'Verbosity', 'minimal', [
        'off',
        'minimal',
        'verbose',
      ]),
    ],
    async render(target, { verbosity }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Updates'],
        ['collapsible', true],
        ['count', '1'],
        ['spacing', 'sm'],
        ['announce-level', String(verbosity)],
      ]) as Live;
      const log = readout(
        doc,
        'Announcement log (mirrors the live region)',
        [],
      );
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = 'Make a burst of changes';
      target.append(stage(doc, 'column', text(doc, 'Above'), el, button, log));
      await el.updateComplete;
      const lines: string[] = [];
      const region = () =>
        doc.querySelector('[data-war-live-region="polite"]')?.textContent ?? '';
      const observer = new MutationObserver(() => {
        const message = region();
        if (message) {
          lines.push(message);
          log.textContent = [
            'Announcement log (mirrors the live region):',
            ...lines.slice(-5),
          ].join('\n');
        }
      });
      const live = doc.querySelector('[data-war-live-region="polite"]');
      if (live)
        observer.observe(live, {
          childList: true,
          characterData: true,
          subtree: true,
        });
      button.addEventListener('click', () => {
        el.count = String(Number(el.count) + 1);
        el.count = String(Number(el.count) + 1);
        el.spacing = el.spacing === 'sm' ? 'lg' : 'sm';
        el.toggle();
      });
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Updates'],
      ['count', '1'],
      ['announce-level', 'minimal'],
    ]),
);
