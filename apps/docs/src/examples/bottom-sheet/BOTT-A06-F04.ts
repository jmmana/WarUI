import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A06-F04',
  title: 'Pending operation state',
  expected:
    'While pending, a second submission is ignored and cancelling follows the permission.',
  props: { actions: [{ id: 'pay', label: 'Pay', primary: true }] },
  controls: [
    {
      type: 'checkbox',
      name: 'pendingCancelable',
      label: 'May cancel while pending',
      default: false,
    },
  ],
  setup: (sheet, k) =>
    sheet.addEventListener(
      'war-action',
      () =>
        void sheet.run(
          () =>
            new Promise<void>((done) =>
              setTimeout(() => {
                k.log('operation done');
                done();
              }, 2000),
            ),
        ),
    ),
});
