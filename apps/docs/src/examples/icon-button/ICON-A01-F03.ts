import {
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  row,
} from '../../lib/icon-button-example.js';

export default iconButtonExample(
  {
    featureId: 'ICON-A01-F03',
    title: 'Icon font and sprite support',
    description:
      'registerWarIconSet adapts icon fonts (a class and developer CSS per glyph) and SVG sprite files (a symbol per name). Names missing from the set show the fallback and are reported.',
    expectedBehavior:
      'Known names draw from the chosen set; a name the set does not have shows the fallback icon.',
    controls: [choice('name', 'Name', 'home', ['home', 'inbox', 'missing'])],
    async render(target, { name }) {
      const { registerWarIconSet } = await import('@warlockcode/warui');
      registerWarIconSet('docs-font', {
        type: 'font',
        className: (n) =>
          n === 'home' || n === 'inbox' ? `docs-glyph docs-${n}` : undefined,
        css: '.docs-glyph{font-size:1.25em;line-height:1;text-align:center}.docs-home::before{content:"\\2302"}.docs-inbox::before{content:"\\2709"}',
      });
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          iconButton(doc, 'Font icon', [
            ['icon', String(name)],
            ['icon-set', 'docs-font'],
          ]),
        ),
      );
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Font icon'],
      ['icon', 'home'],
      ['icon-set', 'my-font'],
    ]),
);
