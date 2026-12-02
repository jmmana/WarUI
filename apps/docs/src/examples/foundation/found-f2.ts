import { formatCount } from '@warlockcode/warui-core';
import type { LiveRegionController } from '@warlockcode/warui';
import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';

let previous: { hostDisconnected(): void } | undefined;

export default buttonExample(
  {
    featureId: 'found-f2',
    title: 'Shared a11y, motion and i18n helpers',
    description:
      'Helpers shared by Divider, Badge, Spinner, Avatar and Chip: LiveRegionController (grouped aria-live announcements), reducedMotion / forcedColors / printHidden style snippets, devWarn, syncDecorative and formatCount.',
    expectedBehavior:
      'Pressing Announce sends the message to a hidden aria-live region; rapid presses are grouped and only the last is read. The count is shown as "99+" past the maximum, or compactly (1.2K), in the chosen locale.',
    api: [
      {
        kind: 'class',
        name: 'LiveRegionController(host, { politeness?, debounce? })',
        description:
          'announce(message) groups messages within the debounce window (default 150 ms); clear() empties the region.',
      },
      {
        kind: 'export',
        name: 'reducedMotion, forcedColors, printHidden',
        description:
          'Lit css snippets: static presentation, system colours, hidden when printing.',
      },
      {
        kind: 'function',
        name: 'devWarn(tag, msg, enabled?)',
        description:
          'Prints "[tag] msg" to the console only in development (setDevMode(true)).',
      },
      {
        kind: 'function',
        name: 'syncDecorative(host, decorative, { role, label })',
        description:
          'decorative sets role=none and aria-hidden; otherwise role and aria-label.',
      },
      {
        kind: 'function',
        name: 'formatCount(value, max, locale, { compact? })',
        description: 'Locale-aware count such as "99+" or "1.2K".',
      },
    ],
    controls: [
      { name: 'message', label: 'Message', type: 'text', default: 'Item saved' },
      choice('politeness', 'Politeness', 'polite', ['polite', 'assertive']),
      { name: 'count', label: 'Count', type: 'number', default: 120, min: 0 },
      { name: 'max', label: 'Maximum', type: 'number', default: 99, min: 1 },
      choice('locale', 'Locale', 'en', ['en', 'es']),
      { name: 'compact', label: 'Compact', type: 'checkbox', default: false },
    ],
    async render(target, values) {
      const { LiveRegionController } = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      previous?.hostDisconnected();
      const host = Object.assign(doc.createElement('div'), {
        addController: () => undefined,
        removeController: () => undefined,
        requestUpdate: () => undefined,
        updateComplete: Promise.resolve(true),
      }) as unknown as ConstructorParameters<typeof LiveRegionController>[0];
      target.append(host);
      const live = new LiveRegionController(host, {
        politeness: values.politeness === 'assertive' ? 'assertive' : 'polite',
      });
      previous = live;
      const trigger = button(doc, 'Announce');
      trigger.addEventListener('click', () =>
        live.announce(String(values.message)),
      );
      const output = doc.createElement('output');
      output.textContent = formatCount(
        Number(values.count),
        Number(values.max),
        String(values.locale),
        { compact: values.compact === true },
      );
      host.append(trigger, ' ', output);
    },
  },
  (frame) => buttonSource(frame, 'Announce'),
);
