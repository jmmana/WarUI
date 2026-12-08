import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A07-F06',
  title: 'Polite screen-reader detent & state change announcements',
  expected:
    'Each settled detent is announced once in a polite live region, never during a drag.',
  props: { snapPoints: 'peek:200px,half:60%,full:95%' },
  controls: [
    {
      type: 'checkbox',
      name: 'announceDetents',
      label: 'Announce',
      default: true,
    },
  ],
  setup: (sheet, k) =>
    sheet.addEventListener(
      'war-snap-settle',
      () =>
        void sheet.updateComplete.then(() =>
          k.log(
            `announced: ${sheet.shadowRoot?.querySelector('.live')?.textContent?.trim()}`,
          ),
        ),
    ),
});
