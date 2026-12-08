import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A10-F12',
  'Testing utilities per framework',
  'Helpers set data, act like a user and read state without internal selectors.',
  {
    attributes: [['label', 'Driven by helpers']],
    actions: [
      [
        'Run a scripted test',
        async (box) => {
          const { warSearchBoxTestUtils: utils } =
            await import('@warlockcode/warui');
          await utils.setData(box, ['Alpha', 'Alpine']);
          await utils.type(box, 'Al');
          await utils.select(box, 'Alpine');
          box.dataset.result = JSON.stringify(utils.state(box).value);
        },
      ],
    ],
    readout: (box) => `value after the script: ${box.dataset.result ?? '-'}`,
  },
);
