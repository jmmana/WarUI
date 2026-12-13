import { defineMonthYearPickerExample } from '../../lib/month-year-picker-example.js';

export default defineMonthYearPickerExample({
  id: 'MONT-A04-F26',
  title: 'Interruptible and Queued Transitions',
  description:
    'Configures how rapid view changes during an active transition are handled: cancel (fast-forward), queue, or ignore.',
  props: {
    inline: true,
    viewYear: 2025,
    transition: 'fade',
    transitionDuration: 180,
    interruptPolicy: 'cancel',
  },
});
