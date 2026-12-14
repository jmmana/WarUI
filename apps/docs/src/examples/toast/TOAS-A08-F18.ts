import { toastExample } from '../../lib/toast-example.js';

export default toastExample({
  featureId: 'TOAS-A08-F18',
  title: 'CJK typography and line breaking',
  description: 'Chinese, Japanese and Korean get strict breaking.',
  expectedBehavior:
    'The region applies strict line breaking for CJK languages.',
  code: '<war-toaster lang="ja"></war-toaster>',
  run({ toast, region, button, log }) {
    region.setAttribute('lang', 'ja');
    button('Show', () => {
      toast('保存が完了しました。ありがとうございます。', { duration: 60000 });
      setTimeout(
        () =>
          log(
            'line-break: ' +
              getComputedStyle(
                region.shadowRoot!.querySelector('[part=region]')!,
              ).lineBreak,
          ),
        120,
      );
    });
  },
});
