import type { Feature } from './datetime-feature.js';

const base = {
  defaultValue: '2024-03-15',
  viewDate: 1710460800000,
  today: 1710460800000,
};

export const batch8Demos: Record<string, Feature> = {
  'DATE-A21-F19': {
    title: 'User vs programmatic event matrix',
    behaviour:
      'Click a day, then use setValue and clear: the log tells user-driven changes ("selection") from programmatic ones ("api").',
    props: { ...base, clearable: true },
    setup: (h) => {
      h.el.addEventListener('war-value-change', (e) =>
        h.log(`source ${(e as CustomEvent<{ source: string }>).detail.source}`),
      );
      h.button('setValue', () => void h.el.setValue('2024-03-02'));
      h.button('clear()', () => void h.el.clear());
    },
  },
  'DATE-A21-F23': {
    title: 'Re-entrancy: calling methods inside handlers',
    behaviour:
      'The value-change handler closes the popup and normalises the value; the picker stays consistent and does not loop.',
    props: { ...base, display: 'popup' },
    setup: (h) => {
      let busy = false;
      h.el.addEventListener('war-value-change', () => {
        if (busy) return;
        busy = true;
        h.el.hide();
        h.log('handler ran once');
        busy = false;
      });
      h.button('Open', () => h.el.show());
    },
  },
  'DATE-A21-F24': {
    title: 'Method behaviour in disabled and readonly states',
    behaviour:
      'While readonly, show() does nothing; switch the picker to editable and it opens.',
    props: { ...base, display: 'popup', readonly: true },
    setup: (h) => {
      h.button('show()', () => {
        h.el.show();
        h.log(`open: ${String(h.el.isOpen())}`);
      });
      h.button('Make editable', () => {
        h.el.readonly = false;
      });
    },
  },
};
