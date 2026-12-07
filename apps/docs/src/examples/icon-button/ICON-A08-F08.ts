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
  ICON_BUTTON_EVENTS,
  onIconButtonEvent,
  type WarIconButton,
} from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A08-F08',
    title: 'Typed API and events',
    description:
      'Every event has a typed detail; listeners return an unsubscribe function.',
    expectedBehavior: 'The event detail type is shown.',
    controls: [
      choice('event', 'Event', 'war-icon-button-toggle', [
        'war-icon-button-click',
        'war-icon-button-toggle',
        'war-icon-button-error',
        'war-icon-button-localechange',
      ]),
    ],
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
      const types: Record<string, string> = {
        'war-icon-button-click': '{ type: string }',
        'war-icon-button-toggle': '{ active: boolean }',
        'war-icon-button-error': '{ reason: string; icon: string }',
        'war-icon-button-localechange': '{ locale: string; dir: string }',
      };
      const name =
        ICON_BUTTON_EVENTS.find((e) => e === v.event) ?? ICON_BUTTON_EVENTS[1];
      onIconButtonEvent(btn, name, (e) => {
        log.textContent = `${name} detail=${JSON.stringify(e.detail)}`;
      });
      log.textContent = `${name}: CustomEvent<${types[name] ?? ''}>`;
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
