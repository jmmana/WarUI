import { WarSparklineTokens } from './sparkline-tokens.js';
import { check, choice, mirror, spark } from './sparkline-example.js';

const themesList = ['auto', 'light', 'dark', 'high-contrast'];

export const f01 = spark({
  id: 'SPAR-A06-F01',
  title: 'Design token set',
  expected: 'Editing a token restyles the chart; getToken reads it back.',
  controls: [
    choice(
      'token',
      'Token',
      '--war-sparkline-stroke-width',
      WarSparklineTokens.map(([name]) => name),
    ),
    { name: 'value', label: 'Value', type: 'text', default: '4px' },
  ],
  setup({ element, values, panel }) {
    element.type = 'area';
    element.style.setProperty(String(values.token), String(values.value));
    panel('Token value').textContent =
      `getToken: ${element.getToken(String(values.token))}`;
    panel('All tokens').textContent = WarSparklineTokens.map(
      ([n, d]) => `${n}  default ${d}`,
    ).join('\n');
  },
});

export const f02 = spark({
  id: 'SPAR-A06-F02',
  title: 'Light and dark themes',
  expected: 'The whole chart changes at once and war-theme-change is logged.',
  controls: [choice('theme', 'Theme', 'dark', themesList)],
  from: (v) => ({ theme: v.theme }),
  setup({ element, button }) {
    button(
      'Switch light / dark',
      () => (element.theme = element.theme === 'dark' ? 'light' : 'dark'),
    );
  },
});

export const f03 = spark({
  id: 'SPAR-A06-F03',
  title: 'High contrast theme',
  expected: 'The high contrast theme draws a heavier line and clear markers.',
  controls: [check('hc', 'High contrast', true)],
  from: (v) => ({ theme: v.hc ? 'high-contrast' : '', highlightSpots: v.hc }),
});

export const f04 = spark({
  id: 'SPAR-A06-F04',
  title: 'Size and density presets',
  expected:
    'Presets set width and height together; inline follows the font size.',
  controls: [
    choice('size', 'Size', 'sm', ['sm', 'md', 'lg', 'hero']),
    choice('density', 'Density', 'comfortable', [
      'compact',
      'comfortable',
      'spacious',
    ]),
    choice('font', 'Font size', '1.5rem', ['1rem', '1.5rem', '2rem']),
  ],
  from: (v) => ({ size: v.size, density: v.density }),
  setup({ element, add, doc, target, values }) {
    (
      element.constructor as unknown as {
        registerSize(n: string, t: object): void;
      }
    ).registerSize('hero', {
      '--war-sparkline-width': '20rem',
      '--war-sparkline-height': '5rem',
    });
    element.requestUpdate();
    const text = doc.createElement('p');
    text.style.fontSize = String(values.font);
    text.append('Sales are up ');
    add({ inline: true, size: '' }, text);
    text.append(' this week.');
    target.append(text);
  },
});

export const f05 = spark({
  id: 'SPAR-A06-F05',
  title: 'CSS parts for deep styling',
  expected: 'The rule you pick restyles the matching shadow parts.',
  controls: [
    choice('rule', 'Rule', '::part(line) { stroke-dasharray: 5 3 }', [
      '::part(line) { stroke-dasharray: 5 3 }',
      '::part(area) { fill: var(--war-color-success) }',
      '::part(marker) { stroke: currentColor; stroke-width: 3 }',
    ]),
  ],
  from: () => ({ type: 'area', highlightSpots: true }),
  setup({ doc, target, element, values }) {
    element.classList.add('styled');
    const style = doc.createElement('style');
    style.textContent = `war-sparkline.styled${values.rule}`;
    target.append(style);
  },
});

export const f06 = spark({
  id: 'SPAR-A06-F06',
  title: 'Inherit text colour',
  expected: 'The chart takes the text color until you set the color property.',
  controls: [
    choice('text', 'Text color', 'var(--war-color-success)', [
      'inherit',
      'var(--war-color-success)',
      'var(--war-color-danger)',
    ]),
    check('override', 'Override with color'),
  ],
  from: (v) => ({
    type: 'area',
    showEnd: false,
    color: v.override ? 'var(--war-color-primary)' : '',
  }),
  setup({ target, values }) {
    target.style.color = String(values.text);
  },
});

export const f07 = spark({
  id: 'SPAR-A06-F07',
  title: 'Semantic trend colours',
  expected:
    'Up, down and flat have their own colors; invert treats a rise as bad.',
  controls: [
    choice('data', 'Data', 'up', ['up', 'down', 'small change']),
    check('invertTrend', 'Invert'),
    choice('trendThreshold', 'Flat threshold', '2', ['0', '2']),
  ],
  from: (v) => ({
    trendColors: true,
    showTrend: true,
    invertTrend: v.invertTrend,
    trendThreshold: Number(v.trendThreshold),
    data:
      v.data === 'up'
        ? [10, 14, 20]
        : v.data === 'down'
          ? [20, 14, 10]
          : [10, 14, 11],
  }),
});

export const f08 = spark({
  id: 'SPAR-A06-F08',
  title: 'Brand theme from a seed colour',
  expected: 'One color builds a light and a dark theme with measured contrast.',
  controls: [
    { name: 'brand', label: 'Brand (hex)', type: 'text', default: '#7c3aed' },
  ],
  from: (v) => ({ brandColor: v.brand, type: 'area' }),
  setup({ element, panel, values }) {
    const type =
      element.constructor as unknown as typeof import('@warlockcode/warui').WarSparkline;
    const out = panel('Contrast');
    try {
      const themes = type.generateTheme(String(values.brand));
      out.textContent = Object.entries(themes)
        .map(
          ([name, t]) =>
            `${name}: ${t.ok ? 'passes' : 'fails'} (${t.contrast.map((c) => c.ratio.toFixed(1)).join(', ')})\n${t.css('.brand')}`,
        )
        .join('\n');
    } catch (error) {
      out.textContent = String(error);
    }
  },
});

export const f09 = spark({
  id: 'SPAR-A06-F09',
  title: 'Runtime theme switching',
  expected: 'Switching fades the colors while the active point stays selected.',
  controls: [check('themeTransition', 'Transition', true)],
  from: (v) => ({
    themeTransition: v.themeTransition,
    theme: 'light',
    trendColors: true,
  }),
  setup({ element, button }) {
    element.setActive(4);
    button('setTheme', () =>
      element.setTheme(element.theme === 'light' ? 'dark' : 'light'),
    );
  },
});

export const f10 = spark({
  id: 'SPAR-A06-F10',
  title: 'Scoped themes per instance',
  expected:
    'Each chart keeps its theme; clearing it returns to the page theme.',
  controls: [
    choice('first', 'First', 'dark', ['', ...themesList]),
    choice('second', 'Second', 'light', ['', ...themesList]),
  ],
  from: (v) => ({ theme: v.first }),
  setup({ add, values }) {
    add({ theme: values.second });
    add();
  },
});

export const f11 = spark({
  id: 'SPAR-A06-F11',
  title: 'Stroke, cap and marker style tokens',
  expected:
    'Width, dash, cap and shape change; strokes do not stretch with the box.',
  controls: [
    choice('width', 'Width', '4px', ['1px', '4px', '8px']),
    choice('dash', 'Dash', '10 8', ['none', '10 8']),
    choice('lineCap', 'Cap', 'butt', ['butt', 'round', 'square']),
    choice('markerShape', 'Marker', 'diamond', [
      'circle',
      'square',
      'diamond',
      'triangle',
    ]),
  ],
  from: (v) => ({
    lineCap: v.lineCap,
    lineJoin: 'miter',
    markerShape: v.markerShape,
    showEnd: true,
    showStart: true,
  }),
  setup({ element, values }) {
    element.style.setProperty(
      '--war-sparkline-stroke-width',
      String(values.width),
    );
    element.style.setProperty(
      '--war-sparkline-stroke-dasharray',
      String(values.dash),
    );
  },
});

export const f12 = spark({
  id: 'SPAR-A06-F12',
  title: 'Theme export and import',
  expected:
    'Export the first chart, import into the second; bad files are rejected with a reason.',
  setup({ element, add, doc, target, button, panel }) {
    element.style.setProperty('--war-sparkline-stroke-width', '4px');
    element.style.setProperty(
      '--war-sparkline-color',
      'var(--war-color-primary)',
    );
    const other = add();
    const box = doc.createElement('textarea');
    box.rows = 4;
    box.cols = 60;
    box.setAttribute('aria-label', 'Theme file');
    target.append(box);
    const out = panel('Result');
    button('Export', () => (box.value = JSON.stringify(element.exportTheme())));
    button('Import', () => {
      try {
        other.importTheme(box.value);
        out.textContent = 'Imported';
      } catch (error) {
        out.textContent = (error as Error).message;
      }
    });
    mirror([element], out, () => 'Press Export');
  },
});
