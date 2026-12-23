/** Says how many items a drag left selected, with the component's own messages. */
import { announce, message, template } from './a11yannounce-messages.js';
import type { DataViewHost } from './data-view-host.js';

/** Announces the count, unless the list's announcer already reports selection changes. */
export function emitLassoCount(host: DataViewHost, count: number): void {
  if (host.shadowRoot?.querySelector('[part="announcer-polite"]')) return;
  const announcer = host as never;
  if (!count) {
    announce(
      announcer,
      message(announcer, 'selectionCleared', 'Selection cleared'),
    );
    return;
  }
  const locale =
    host.a11y?.locale || host.lang || document.documentElement.lang || 'en';
  const category = new Intl.PluralRules(locale).select(count);
  const text = template(announcer, 'selectionCount', category, {
    one: '{n} item selected',
    other: '{n} items selected',
  });
  announce(announcer, text.replace('{n}', String(count)));
}
