import {
  button,
  buttonExample,
  buttonSource,
  choice,
} from '../../lib/button-example.js';

const localeLabels: Record<
  string,
  { lang: string; dir?: string; text: string }
> = {
  en: { lang: 'en', text: 'Download annual financial summary report' },
  de: {
    lang: 'de',
    text: 'Datenschutzeinstellungen aktualisieren und speichern',
  },
  ja: { lang: 'ja', text: '年次財務レポートと設定を保存して続行する' },
  ar: {
    lang: 'ar',
    dir: 'rtl',
    text: 'حفظ إعدادات الخصوصية والمتابعة إلى لوحة التحكم',
  },
};

export default buttonExample(
  {
    featureId: 'BUTT-A02-F12',
    title: 'Wrapping and multi-line labels',
    description:
      'overflow="wrap" allows multi-line labels with optional maxLines clamping, iconAlign (top|center), textAlign, and capped pill radius.',
    expectedBehavior:
      'In wrap mode the button grows vertically with lines, maxLines clamps with an ellipsis, iconAlign pins icons to center or top, and pill radius stays capped.',
    controls: [
      choice('overflow', 'Overflow', 'wrap', ['wrap', 'ellipsis', 'clip']),
      {
        name: 'maxLines',
        label: 'maxLines (0 = unlimited)',
        type: 'number',
        default: 2,
        min: 0,
        max: 5,
      },
      choice('iconAlign', 'iconAlign', 'top', ['top', 'center']),
      choice('textAlign', 'textAlign', 'start', ['start', 'center', 'end']),
      {
        name: 'containerWidth',
        label: 'Container width (px)',
        type: 'number',
        default: 180,
        min: 100,
        max: 360,
      },
      choice('locale', 'Locale preset', 'de', ['en', 'de', 'ja', 'ar']),
    ],
    render(
      target,
      { overflow, maxLines, iconAlign, textAlign, containerWidth, locale },
    ) {
      const doc = target.ownerDocument;
      const preset = localeLabels[String(locale)] ?? localeLabels.de;
      const box = doc.createElement('div');
      box.style.width = `${Number(containerWidth)}px`;
      box.style.maxWidth = '100%';
      if (preset.dir) box.dir = preset.dir;

      const attrs: [string, string][] = [
        ['overflow', String(overflow)],
        ['icon-align', String(iconAlign)],
        ['text-align', String(textAlign)],
        ['shape', 'pill'],
        ['full-width', ''],
        ['start-icon', 'info'],
      ];
      if (Number(maxLines) > 0) attrs.push(['max-lines', String(maxLines)]);

      const el = button(doc, preset.text, attrs);
      el.lang = preset.lang;
      box.append(el);
      target.append(box);
    },
  },
  (frame) =>
    buttonSource(frame, 'Datenschutzeinstellungen aktualisieren', [
      ['overflow', 'wrap'],
      ['max-lines', '2'],
      ['icon-align', 'top'],
    ]),
);
