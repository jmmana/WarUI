import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A07-F08',
  'Locale switching at run time',
  'Text, direction and formats change while the open state and focus stay.',
  {
    name: 'locale',
    label: 'Locale',
    type: 'select',
    default: 'ar',
    options: [
      { value: 'en', label: 'English' },
      { value: 'es', label: 'Spanish' },
      { value: 'ar', label: 'Arabic' },
    ],
  },
  { open: '', label: '', amount: '1234.5', date: '2024-03-15T12:00:00Z' },
  (panel, value, target) => {
    panel.setMessages('ar', { collapseDetails: 'تفاصيل' });
    const out = target.ownerDocument.createElement('output');
    target.append(out);
    panel.addEventListener('war-locale-change', (event) => {
      out.textContent = `${event.detail.previous} -> ${event.detail.locale} (${event.detail.direction}), open: ${panel.open}`;
    });
    panel.locale = 'en';
    void panel.updateComplete.then(() => {
      panel.locale = String(value);
    });
  },
);
