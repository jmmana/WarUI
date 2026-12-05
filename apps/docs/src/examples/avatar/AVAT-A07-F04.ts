import { avatar, avatarExample, avatarSource } from '../../lib/avatar-example.js';

export default avatarExample(
  {
    featureId: 'AVAT-A07-F04',
    title: 'Dates, times and calendars',
    description: 'Date text follows locale, calendar and time-zone settings.',
    expectedBehavior: 'Change the control and observe the rendered avatar update immediately.',
    controls: [{ name: 'value', label: 'Dates, times and calendars', type: 'select', default: 'ar-SA', options: ['en-US', 'es-ES', 'ar-SA'] }],
    render(target, values) {
      const node = avatar(target.ownerDocument, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Mathematician'], ['lang', String(values.value ?? 'ar-SA')]]);
      target.append(node);
    },
  },
  (frame) => avatarSource(frame, '', [['name', 'Ada Lovelace'], ['label', 'Ada Lovelace'], ['subtitle', 'Mathematician'], ['lang', 'ar-SA']]),
);
