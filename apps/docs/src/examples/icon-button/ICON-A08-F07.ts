import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';
import {
  iconButtonHydrationMatches,
  renderIconButtonHtml,
  type WarIconButton,
} from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A08-F07',
    title: 'Server-side rendering and hydration',
    description:
      'The server renders escaped markup; the client upgrade matches it.',
    expectedBehavior: 'Server and client output match.',
    controls: [choice('locale', 'Locale', 'en', ['en', 'es'])],
    render(target, v) {
      void check;
      void choice;
      void number;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Pin', [
        ['icon', 'star'],
        ['toggle', true],
      ]) as HTMLElement & WarIconButton;
      const log = readout(doc, '');
      const html = renderIconButtonHtml({
        label: 'Pin',
        icon: 'star',
        toggle: true,
        locale: String(v.locale),
      });
      btn.setAttribute('locale', String(v.locale));
      log.textContent = `server: ${html} | match=${String(iconButtonHydrationMatches(btn, html))}`;
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Pin'],
      ['icon', 'star'],
      ['toggle', true],
    ]),
);
