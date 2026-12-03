import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A05-F04',
  'Screen-reader announcements',
  'Each change adds a message and bursts are grouped.',
  {
    name: 'announce-level',
    label: 'Verbosity',
    type: 'select',
    default: 'brief',
    options: [
      { value: 'off', label: 'Off' },
      { value: 'brief', label: 'Brief' },
      { value: 'verbose', label: 'Verbose' },
    ],
  },
  { 'item-position': '1', 'item-count': '3' },
  (panel, value, target) => {
    const log = target.ownerDocument.createElement('output');
    target.append(log);
    panel.announceLevel = value as 'off' | 'brief' | 'verbose';
    new MutationObserver(() => {
      log.textContent =
        panel.shadowRoot?.querySelector('[part=live]')?.textContent ?? '';
    }).observe(panel.shadowRoot as ShadowRoot, {
      childList: true,
      characterData: true,
      subtree: true,
    });
  },
);
