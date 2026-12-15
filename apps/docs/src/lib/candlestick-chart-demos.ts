import {
  check,
  chartExamples,
  choice,
  q,
  watch,
  type ChartDemo,
  type ChartElement,
} from './chart-demo.js';
import type { Example } from './examples.js';
import { titles } from './candlestick-chart-titles.js';

/** A repeatable random walk of candles. */
function walk(
  count: number,
  step: number,
  from: number,
  seed = 1,
  start = 100,
) {
  let price = start;
  let s = seed;
  const random = () => (s = (s * 16807) % 2147483647) / 2147483647 - 0.5;
  return Array.from({ length: count }, (_, i) => {
    const open = price;
    const close = Math.max(5, open + random() * 5 + 0.15);
    price = close;
    return {
      time: new Date(from + i * step).toISOString(),
      open: Math.round(open * 100) / 100,
      high:
        Math.round((Math.max(open, close) + Math.abs(random()) * 2.5) * 100) /
        100,
      low:
        Math.round((Math.min(open, close) - Math.abs(random()) * 2.5) * 100) /
        100,
      close: Math.round(close * 100) / 100,
      volume: Math.round(1000 + (random() + 0.5) * 4000),
    };
  });
}
const day = 864e5;
const daily = walk(260, day, Date.UTC(2025, 5, 2), 7);
const alt = walk(260, day, Date.UTC(2025, 5, 2), 11);
const minute = walk(480, 6e4, Date.UTC(2026, 2, 9, 13, 30), 3);
const trades = Array.from({ length: 400 }, (_, i) => ({
  time: Date.UTC(2026, 2, 9, 14) + i * 7000,
  price: 100 + Math.sin(i / 20) * 5 + ((i * 37) % 11) / 10,
  size: 1 + (i % 4),
}));
const base = { data: daily, symbol: 'ACME', visibleCount: 70, height: 380 };
type Setup = NonNullable<ChartDemo['setup']>;
const buttons =
  (list: Record<string, (e: ChartElement) => unknown>): Setup =>
  ({ element, button }) => {
    for (const [label, run] of Object.entries(list))
      button(label, () => run(element));
  };
const show =
  (label: string, value: (e: ChartElement) => unknown): Setup =>
  ({ element, panel }) =>
    void watch(element, panel(label), () => value(element), [
      'war-range-change',
      'war-drawing-add',
      'war-drawing-change',
      'war-alert',
      'war-selection-change',
      'war-lod-change',
    ]);
const both =
  (...list: Setup[]): Setup =>
  async (context) => {
    for (const run of list) await run(context);
  };
const type = (t: string): ChartDemo => ({
  expected: `Drawn as ${t}.`,
  props: { chartType: t },
});
const ind = (
  list: object[],
  expected: string,
  own: ChartDemo = {},
): ChartDemo => ({
  expected,
  ...own,
  props: { indicators: list, ...own.props },
});
const tick =
  (price: number): Setup =>
  ({ element, button }) => {
    let n = 0;
    button('Next tick', () => {
      n++;
      element.updateTick(price + Math.sin(n) * 3, 100);
    });
  };
const drawTool = (
  tool: string,
  expected: string,
  points: [number, number][],
): ChartDemo => ({
  expected,
  props: { tool: 'none' },
  setup({ element, button }) {
    button(`Draw with the ${tool} tool`, async () => {
      element.tool = tool;
      for (const [i, price] of points)
        await element.placePoint(Date.parse(daily[i]!.time), price);
    });
    button('Clear', () => (element.drawings = []));
  },
});
const lastIndex = daily.length - 1;
const at = (n: number) => lastIndex - n;
const price = (n: number) => daily[n]!.close;

const demos: Record<string, ChartDemo> = {
  'A01-F01': {
    expected: 'Records, or rows of [time, open, high, low, close, volume].',
    controls: [choice('shape', 'Input', 'rows', ['records', 'rows'])],
    from: (v) => ({
      data:
        v.shape === 'rows'
          ? daily.map((d) => [d.time, d.open, d.high, d.low, d.close, d.volume])
          : daily,
    }),
  },
  'A01-F02': {
    expected: 'Volume is read from the data and drawn in its own pane.',
    controls: [choice('mode', 'Volume', 'pane', ['pane', 'overlay', 'none'])],
    from: (v) => ({ volumeMode: v.mode }),
  },
  'A01-F03': {
    expected: 'The same minutes combined into larger candles.',
    props: { data: minute, visibleCount: 60 },
    controls: [choice('frame', 'Timeframe', '15m', ['raw', '5m', '15m', '1h'])],
    from: (v) => ({ timeframe: v.frame }),
  },
  'A01-F04': {
    expected: 'Only the session hours are drawn, and the days are separated.',
    props: {
      data: walk(1500, 6e4, Date.UTC(2026, 2, 9, 0, 0), 5),
      timeZone: 'America/New_York',
      timeframe: '15m',
      visibleCount: 70,
      session: { start: '09:30', end: '16:00', holidays: ['2026-03-10'] },
    },
    controls: [check('session', 'Session only', true)],
    from: (v) => ({
      session: v.session
        ? { start: '09:30', end: '16:00', holidays: ['2026-03-10'] }
        : undefined,
    }),
  },
  'A01-F05': {
    expected: 'The same candles labelled in another time zone.',
    props: { data: minute, timeframe: '15m', visibleCount: 30 },
    controls: [
      choice('zone', 'Time zone', 'Asia/Tokyo', [
        'UTC',
        'America/New_York',
        'Asia/Tokyo',
      ]),
    ],
    from: (v) => ({ timeZone: v.zone }),
  },
  'A01-F06': {
    expected: 'Ticks update the last candle and open a new one on a new day.',
    setup: both(tick(price(lastIndex)), ({ element, button }) => {
      button('Tick on the next day', () =>
        element.updateTick(
          price(lastIndex) + 2,
          50,
          Date.parse(daily[lastIndex]!.time) + day,
        ),
      );
    }),
  },
  'A01-F07': {
    expected:
      'Older candles are added before the first one without moving the view.',
    props: { data: daily.slice(120), visibleCount: 50 },
    setup: buttons({
      'Load 60 older candles': (e) => e.backfill(daily.slice(60, 120)),
      'Pan to the start': (e) => e.panBy(1000),
    }),
  },
  'A01-F08': {
    expected: 'A 2-for-1 split on the middle date is adjusted back in time.',
    controls: [check('adjust', 'Adjust for split', true)],
    from: (v) => ({
      data: daily.map((d, i) =>
        i < 130
          ? {
              ...d,
              open: d.open * 2,
              high: d.high * 2,
              low: d.low * 2,
              close: d.close * 2,
            }
          : d,
      ),
      adjustments: v.adjust
        ? [{ time: daily[130]!.time, split: 2 }]
        : undefined,
      visibleCount: 140,
    }),
  },
  'A01-F09': {
    expected: 'Impossible candles are reported and dropped, or repaired.',
    props: {
      data: [
        ...daily.slice(0, 40),
        { ...daily[40]!, high: daily[40]!.low - 1 },
        daily[39]!,
        { ...daily[42]!, volume: -5 },
        ...daily.slice(43, 60),
      ],
      visibleCount: 60,
    },
    controls: [check('repair', 'Repair', false)],
    from: (v) => ({ repair: v.repair }),
    setup: show('Warnings', (e) => e.getWarnings().join('\n')),
  },
  'A01-F10': {
    expected: 'Individual trades are aggregated into candles.',
    props: { data: [], trades, visibleCount: 30 },
    controls: [choice('frame', 'Candle', '1m', ['1m', '5m'])],
    from: (v) => ({ tradeFrame: v.frame }),
  },
  'A01-F11': {
    expected: 'A second symbol drawn on the same scale from its first candle.',
    props: { compare: [{ name: 'PEER', data: alt }] },
    controls: [check('compare', 'Compare', true)],
    from: (v) => ({ compare: v.compare ? [{ name: 'PEER', data: alt }] : [] }),
  },
  'A01-F12': {
    expected: 'An adapter maps a vendor format to candles.',
    props: {
      data: daily.map((d) => ({
        ts: Date.parse(d.time) / 1000,
        o: d.open,
        h: d.high,
        l: d.low,
        c: d.close,
        vol: d.volume,
      })),
      adapter: (r: Record<string, number>) => ({
        time: r['ts']! * 1000,
        open: r['o'],
        high: r['h'],
        low: r['l'],
        close: r['c'],
        volume: r['vol'],
      }),
    },
  },
  'A02-F01': type('candles'),
  'A02-F02': type('hollow'),
  'A02-F03': {
    expected: 'Bars with open and close ticks, or without the open.',
    controls: [choice('t', 'Type', 'ohlc', ['ohlc', 'hlc'])],
    from: (v) => ({ chartType: v.t }),
  },
  'A02-F04': type('heikin'),
  'A02-F05': {
    expected: 'Bricks of a fixed size ignore time.',
    props: { chartType: 'renko' },
    controls: [choice('brick', 'Brick', '3', ['1', '3', '6'])],
    from: (v) => ({ brick: Number(v.brick) }),
  },
  'A02-F06': {
    expected: 'Range bars and line break bars.',
    controls: [choice('t', 'Type', 'linebreak', ['range', 'linebreak'])],
    from: (v) => ({ chartType: v.t, brick: 2 }),
  },
  'A02-F07': {
    expected: 'The closes as a line, an area or against a baseline.',
    controls: [choice('t', 'Type', 'baseline', ['line', 'area', 'baseline'])],
    from: (v) => ({ chartType: v.t }),
  },
  'A02-F08': {
    expected: 'Colour follows the candle, the previous close, or a function.',
    controls: [
      choice('by', 'Colour by', 'previous', ['direction', 'previous', 'rule']),
    ],
    from: (v) => ({
      colorBy: v.by === 'previous' ? 'previous' : 'direction',
      candleColor:
        v.by === 'rule'
          ? (c: { v: number }) =>
              c.v > 4000 ? 'var(--war-color-warning)' : undefined
          : undefined,
    }),
  },
  'A02-F09': {
    expected: 'Body and wick widths.',
    controls: [
      choice('body', 'Body', '0.9', ['0.3', '0.7', '0.9']),
      choice('wick', 'Wick', '3', ['1', '2', '3']),
    ],
    from: (v) => ({ bodyWidth: Number(v.body), wickWidth: Number(v.wick) }),
  },
  'A02-F10': {
    expected: 'Each candle is as wide as its volume.',
    props: { visibleCount: 30 },
    controls: [check('eq', 'Equivolume', true)],
    from: (v) => ({ equivolume: v.eq }),
  },
  'A02-F11': {
    expected: 'Heavier candles are stronger; light ones fade.',
    controls: [check('pressure', 'Volume pressure', true)],
    from: (v) => ({ colorBy: v.pressure ? 'pressure' : 'direction' }),
  },
  'A02-F12': {
    expected: 'A dashed line and a label follow the last close.',
    controls: [check('last', 'Last price', true)],
    from: (v) => ({ lastPrice: v.last }),
    setup: tick(price(lastIndex)),
  },
  'A03-F01': {
    expected: 'Date labels appear where the day changes; times between.',
    props: { data: minute, timeframe: '15m', visibleCount: 40 },
  },
  'A03-F02': {
    expected: 'The price axis on either side.',
    controls: [choice('side', 'Axis', 'left', ['left', 'right'])],
    from: (v) => ({ priceAxis: v.side }),
  },
  'A03-F03': {
    expected: 'Linear, log or percent change.',
    controls: [
      choice('scale', 'Scale', 'percent', ['linear', 'log', 'percent']),
    ],
    from: (v) => ({ scaleType: v.scale }),
  },
  'A03-F04': {
    expected: 'Margins around the data, or a fixed range.',
    controls: [
      choice('margin', 'Margin', '0.2', ['0', '0.08', '0.2']),
      check('fixed', 'Fixed 80 to 160', false),
    ],
    from: (v) => ({
      margin: Number(v.margin),
      priceRange: v.fixed ? [80, 160] : undefined,
    }),
  },
  'A03-F05': {
    expected: 'Every price relative to the first shown candle = 100.',
    props: { scaleType: 'indexed', compare: [{ name: 'PEER', data: alt }] },
  },
  'A03-F06': {
    expected: 'Price, volume and two indicators each in a pane.',
    props: { indicators: [{ type: 'rsi' }, { type: 'macd' }], height: 480 },
    setup: show('Panes', (e) =>
      e
        .getPanes()
        .map((p) => `${p.id}: ${Math.round(p.height)}px`)
        .join('\n'),
    ),
  },
  'A03-F07': {
    expected: 'Resize panes with weights and reorder them.',
    props: {
      indicators: [
        { id: 'rsi', type: 'rsi' },
        { id: 'macd', type: 'macd' },
      ],
      height: 480,
    },
    setup({ element, button, panel }) {
      const out = panel('Panes');
      const read = () =>
        void element.updateComplete.then(
          () =>
            (out.textContent = element
              .getPanes()
              .map((p) => `${p.id}: ${Math.round(p.height)}px`)
              .join('\n')),
        );
      button('Bigger price pane', () => {
        element.setPaneWeights([6, 1, 1, 1]);
        read();
      });
      button('Move MACD up', () => {
        element.movePane('macd', -1);
        read();
      });
      read();
    },
  },
  'A03-F08': {
    expected: 'A crosshair with price and time labels follows the pointer.',
    setup({ element, button }) {
      button('Show crosshair mid-chart', () => {
        const svg = element.shadowRoot!.querySelector('svg')!;
        const box = svg.getBoundingClientRect();
        svg.querySelector('g')!.dispatchEvent(
          new PointerEvent('pointermove', {
            bubbles: true,
            clientX: box.x + box.width / 2,
            clientY: box.y + 120,
          }),
        );
      });
    },
  },
  'A03-F09': {
    expected: 'Grid and day separators on or off.',
    props: { data: minute, timeframe: '1h', visibleCount: 8 },
    controls: [
      check('grid', 'Grid', true),
      check('lines', 'Session lines', true),
    ],
    from: (v) => ({ showGrid: v.grid, sessionLines: v.lines }),
  },
  'A03-F10': {
    expected: 'A faint symbol behind the candles.',
    controls: [choice('mark', 'Watermark', 'ACME Corp', ['ACME Corp', 'DEMO'])],
    from: (v) => ({ watermark: v.mark }),
  },
  'A03-F11': {
    expected: 'Empty slots to the right leave room for new candles.',
    controls: [choice('future', 'Empty bars', '12', ['0', '6', '12', '24'])],
    from: (v) => ({ futureBars: Number(v.future) }),
  },
  'A03-F12': {
    expected: 'A second series drawn over the first.',
    props: { compare: [{ name: 'PEER', data: alt }] },
    setup: buttons({
      Remove: (e) => (e.compare = []),
      Add: (e) => (e.compare = [{ name: 'PEER', data: alt }]),
    }),
  },
  'A04-F01': ind(
    [
      { type: 'sma', period: 20 },
      { type: 'ema', period: 50 },
    ],
    'Two moving averages.',
    {
      controls: [choice('p', 'Fast period', '10', ['10', '20', '30'])],
      from: (v) => ({
        indicators: [
          { type: 'sma', period: Number(v.p) },
          { type: 'ema', period: 50 },
        ],
      }),
    },
  ),
  'A04-F02': ind(
    [{ type: 'bollinger' }],
    'Bands two deviations around the mean.',
    {
      controls: [choice('d', 'Deviations', '2', ['1', '2', '3'])],
      from: (v) => ({
        indicators: [{ type: 'bollinger', deviations: Number(v.d) }],
      }),
    },
  ),
  'A04-F03': ind([{ type: 'vwap' }], 'Volume weighted average price.'),
  'A04-F04': ind([{ type: 'rsi' }], 'RSI with guides at 30 and 70.', {
    props: { height: 460 },
  }),
  'A04-F05': ind([{ type: 'macd' }], 'MACD lines and histogram.', {
    props: { height: 460 },
  }),
  'A04-F06': ind(
    [{ type: 'stochastic' }, { type: 'atr' }],
    'Stochastic and ATR in their own panes.',
    { props: { height: 520 } },
  ),
  'A04-F07': ind(
    [{ type: 'profile', period: 20 }],
    'Volume at price along the edge.',
  ),
  'A04-F08': ind(
    [{ type: 'ichimoku' }],
    'Lines and the cloud between the spans.',
  ),
  'A04-F09': ind(
    [
      {
        type: 'custom',
        label: 'Range',
        compute: (c: { h: number; l: number }[]) => c.map((x) => x.h - x.l),
      },
    ],
    'A function returns one value per candle.',
  ),
  'A04-F10': {
    expected: 'Editing the settings recomputes the indicator.',
    props: { indicators: [{ id: 'ma', type: 'sma', period: 20 }] },
    controls: [
      choice('type', 'Indicator', 'sma', ['sma', 'ema', 'bollinger']),
      choice('period', 'Period', '20', ['10', '20', '50']),
    ],
    setup({ element, values }) {
      element.indicators = [
        { id: 'ma', type: values['type'], period: Number(values['period']) },
      ];
    },
  },
  'A04-F11': {
    expected: 'A weekly average drawn on daily candles.',
    props: {
      indicators: [
        { type: 'sma', period: 10, frame: 'week' },
        { type: 'sma', period: 20 },
      ],
    },
  },
  'A04-F12': {
    expected: 'An alert fires once when the condition becomes true.',
    props: {
      data: daily.slice(0, 200),
      indicators: [{ id: 'ma', type: 'sma', period: 20 }],
      alerts: [
        {
          id: 'cross',
          source: 'price',
          condition: 'crosses-above',
          level: price(199) + 2,
        },
      ],
    },
    setup({ element, log, button }) {
      element.addEventListener('war-alert', (e) =>
        log(`alert ${JSON.stringify((e as CustomEvent).detail)}`),
      );
      button('Tick above the level', () => {
        element.updateTick(
          price(199) + 4,
          10,
          Date.parse(daily[199]!.time) + day,
        );
      });
    },
  },
  'A05-F01': drawTool('trend', 'Two points make a trend line.', [
    [at(60), price(at(60))],
    [at(10), price(at(10))],
  ]),
  'A05-F02': {
    expected: 'A horizontal and a vertical line.',
    setup({ element, button }) {
      button('Add lines', async () => {
        element.tool = 'hline';
        await element.placePoint(Date.parse(daily[at(30)]!.time), price(at(30)));
        element.tool = 'vline';
        await element.placePoint(Date.parse(daily[at(30)]!.time), price(at(30)));
      });
    },
  },
  'A05-F03': drawTool('fib', 'Retracement levels between two points.', [
    [at(50), price(at(50)) * 0.97],
    [at(5), price(at(5)) * 1.03],
  ]),
  'A05-F04': drawTool('zone', 'A shaded price and time zone.', [
    [at(40), price(at(40)) * 1.03],
    [at(15), price(at(15)) * 0.97],
  ]),
  'A05-F05': drawTool('note', 'A note anchored to a point.', [
    [at(20), price(at(20)) * 1.03],
  ]),
  'A05-F06': drawTool(
    'measure',
    'Price, percent and bars between two points.',
    [
      [at(40), price(at(40))],
      [at(10), price(at(10))],
    ],
  ),
  'A05-F07': {
    expected: 'Text markers above or below candles.',
    props: {
      markers: [
        { time: daily[at(20)]!.time, text: 'Earnings' },
        { time: daily[at(8)]!.time, text: 'Buy', position: 'below' },
      ],
    },
  },
  'A05-F08': {
    expected: 'Order lines drawn at their price.',
    props: {
      orders: [
        { price: price(lastIndex) - 6, side: 'buy', label: 'Limit buy' },
        { price: price(lastIndex) + 6, side: 'sell', label: 'Target' },
      ],
    },
  },
  'A05-F09': {
    expected: 'Doji, hammer and engulfing candles are named.',
    props: { findPatterns: true, visibleCount: 40 },
    setup: show('Patterns', (e) =>
      e
        .getPatterns()
        .map((p) => `${p.time.slice(0, 10)} ${p.pattern}`)
        .join('\n'),
    ),
  },
  'A05-F10': {
    expected: 'Drawings are saved as JSON and loaded again.',
    setup({ element, button, panel }) {
      const out = panel('Saved');
      let saved = '';
      button('Draw a trend line', async () => {
        element.tool = 'trend';
        await element.placePoint(Date.parse(daily[at(50)]!.time), price(at(50)));
        await element.placePoint(Date.parse(daily[at(5)]!.time), price(at(5)));
      });
      button(
        'Save',
        async () =>
          (out.textContent = saved = JSON.stringify(
            await element.getDrawings(),
          )),
      );
      button('Clear', () => (element.drawings = []));
      button('Load', () => saved && (element.drawings = JSON.parse(saved)));
    },
  },
  'A05-F11': {
    expected: 'Points snap to the nearest open, high, low or close.',
    controls: [check('magnet', 'Magnet', true)],
    from: (v) => ({ magnet: v.magnet }),
    setup({ element, button, panel }) {
      const out = panel('Placed');
      button('Place a point near a close', async () => {
        element.tool = 'hline';
        await element.placePoint(
          Date.parse(daily[at(20)]!.time),
          price(at(20)) + 0.4,
        );
        out.textContent = String(
          (await element.getDrawings()).at(-1)?.points[0]?.price,
        );
      });
    },
  },
  'A05-F12': {
    expected: 'Select, lock, hide and delete drawings.',
    setup({ element, button, panel }) {
      const out = panel('Drawings');
      const read = () =>
        void element.updateComplete
          .then(() => element.getDrawings())
          .then(
            (drawings) =>
              (out.textContent = JSON.stringify(
                drawings.map((d) => ({
                  id: d.id,
                  locked: d.locked,
                  hidden: d.hidden,
                })),
              )),
          );
      button('Add', async () => {
        element.tool = 'hline';
        await element.placePoint(
          0 + Date.parse(daily[at(20)]!.time),
          price(lastIndex) - 5 * element.drawings.length,
        );
        element.tool = 'none';
        read();
      });
      button('Lock first', async () => {
        await element.updateDrawing(element.drawings[0]!.id, { locked: true });
        read();
      });
      button('Hide first', async () => {
        await element.updateDrawing(element.drawings[0]!.id, {
          hidden: true,
          locked: false,
        });
        read();
      });
      button('Delete first', async () => {
        await element.removeDrawing(element.drawings[0]!.id);
        read();
      });
    },
  },
  'A06-F01': {
    expected: 'Wheel zooms, drag pans; the buttons do the same.',
    setup: both(
      buttons({
        'Zoom in': (e) => e.zoomBy(0.7),
        'Zoom out': (e) => e.zoomBy(1.4),
        'Pan back': (e) => e.panBy(20),
      }),
      show('View', (e) => e.getState()),
    ),
  },
  'A06-F02': {
    expected: 'Return to the newest candle.',
    props: { offset: 60 },
    setup: buttons({ 'Scroll to latest': (e) => e.scrollToLatest() }),
  },
  'A06-F03': {
    expected: 'A mini chart of the whole history; click it to move the window.',
    props: { navigator: true, height: 420 },
  },
  'A06-F04': {
    expected: 'One-click ranges.',
    props: { ranges: ['1W', '1M', '3M', '6M', '1Y', 'ALL'] },
  },
  'A06-F05': {
    expected:
      'The legend shows open, high, low, close and change of the hovered candle.',
    props: { pinTooltip: true },
    setup: buttons({
      'Show a candle': (e) =>
        e.showTooltip(
          new Date(Date.parse(daily[at(10)]!.time)).toISOString(),
          true,
        ),
    }),
  },
  'A06-F06': {
    expected: '+ and - zoom, PageUp and PageDown pan, L jumps to the latest.',
    setup: buttons({
      'Focus the last candle': (e) =>
        e.focusItem(new Date(Date.parse(daily[lastIndex]!.time)).toISOString()),
    }),
  },
  'A06-F07': {
    expected: 'Pinch with two fingers to zoom, drag with one to pan.',
    setup({ element, button, panel }) {
      element.style.touchAction = 'none';
      const out = panel('View');
      const send = (type: string, id: number, x: number) =>
        element.shadowRoot!.querySelector('svg g:not([part])')!.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            pointerId: id,
            clientX: x,
            clientY: 100,
          }),
        );
      button('Pinch out', () => {
        send('pointerdown', 1, 100);
        send('pointerdown', 2, 140);
        send('pointermove', 2, 240);
        send('pointerup', 1, 100);
        send('pointerup', 2, 240);
        out.textContent = `${element.visibleCount} candles`;
      });
    },
  },
  'A06-F08': {
    expected: 'Candles appear one at a time from the middle of the history.',
    setup: buttons({
      'Start replay': (e) => e.replayStart(150),
      Step: (e) => e.replayStep(),
      Play: (e) => e.replayPlay(300),
      Stop: (e) => e.replayStop(),
    }),
  },
  'A06-F09': {
    expected:
      'Pan or zoom one chart and the other follows; the crosshair is shared.',
    props: { syncGroup: 'pair', height: 240, visibleCount: 50 },
    setup({ element, add, button }) {
      element.style.inlineSize = '30rem';
      const other = add({
        ...base,
        data: alt,
        syncGroup: 'pair',
        height: 240,
        visibleCount: 50,
        symbol: 'PEER',
      });
      other.style.inlineSize = '30rem';
      button('Pan the first chart', () => element.panBy(25));
    },
  },
  'A06-F10': {
    expected: 'Download the chart as SVG or PNG.',
    setup({ element, button, panel }) {
      const out = panel('Export');
      button('Download SVG', () => element.download('svg'));
      button('Download PNG', () =>
        element
          .download('png')
          .catch(() => (out.textContent = 'PNG needs a browser canvas')),
      );
    },
  },
  'A06-F11': {
    expected: 'Type, indicators, drawings and range are saved and restored.',
    setup({ element, button, panel }) {
      const out = panel('Layout');
      let saved = '';
      button('Change layout', () => {
        element.chartType = 'ohlc';
        element.addIndicator({ type: 'rsi' });
        element.visibleCount = 30;
      });
      button(
        'Save',
        () =>
          (out.textContent = saved =
            JSON.stringify(element.getLayout()).slice(0, 400)),
      );
      button('Restore', () => saved && element.setLayout(JSON.parse(saved)));
      button('Reset', () =>
        element.setLayout({
          chartType: 'candles',
          indicators: [],
          visibleCount: 70,
        }),
      );
    },
  },
  'A06-F12': {
    expected: 'Right click or Shift+F10 on a candle asks the page for actions.',
    setup({ element, panel, button }) {
      const out = panel('Menu');
      element.addEventListener('war-item-menu', (e) => {
        e.preventDefault();
        out.textContent = `Actions for ${(e as CustomEvent).detail.key}: buy, sell, alert`;
      });
      button('Open on the last candle', () =>
        q(element, '.mark')
          .at(-1)!
          .dispatchEvent(
            new MouseEvent('contextmenu', { bubbles: true, cancelable: true }),
          ),
      );
    },
  },
  'A07-F03': {
    expected: 'Each candle is spoken with a template you control.',
    props: {
      candleTemplate: '{time}: opened {open}, closed {close}, {change}',
    },
    setup: show('Spoken', (e) =>
      q(e, '.mark')
        .slice(-3)
        .map((m) => m.getAttribute('aria-label'))
        .join('\n'),
    ),
  },
  'A07-F05': {
    expected:
      'Only moves of 1% or more are announced, and not more often than the interval.',
    props: { announceThreshold: 1, announceInterval: 0, symbol: 'ACME' },
    setup({ element, button, panel }) {
      const out = panel('Announced');
      button('Tick up 3%', async () => {
        element.updateTick(price(lastIndex) * 1.03, 10);
        await element.updateComplete;
        out.textContent = q(element, '[aria-live]')[0]!.textContent;
      });
    },
  },
  'A07-F06': {
    expected: 'Arrows and hollow candles show direction without colour.',
    props: {
      directionCues: true,
      chartType: 'hollow',
      marketColors: 'accessible',
    },
  },
  'A07-F07': {
    expected: 'A strong focus ring on the candle and the crosshair.',
    setup({ element, doc, target, button }) {
      element.classList.add('war-focus-demo');
      const style = doc.createElement('style');
      style.textContent =
        '.war-focus-demo::part(mark):focus-visible{outline:3px solid var(--war-color-primary)}';
      target.append(style);
      button('Focus a candle', () =>
        element.focusItem(
          new Date(Date.parse(daily[at(5)]!.time)).toISOString(),
        ),
      );
    },
  },
  'A07-F08': {
    expected:
      'With a tool active, Enter on a focused candle places a point at its close; o, h and l choose the price.',
    props: { tool: 'trend', toolKeys: true },
    setup({ element, button }) {
      button('Focus a candle', () =>
        element.focusItem(
          new Date(Date.parse(daily[at(40)]!.time)).toISOString(),
        ),
      );
      button('Place a point on it', () =>
        element.placePoint(Date.parse(daily[at(40)]!.time), price(at(40))),
      );
    },
  },
  'A07-F09': {
    expected: 'Every pane is a named group you can move focus to.',
    props: { indicators: [{ id: 'rsi', type: 'rsi' }], height: 440 },
    setup({ element, button, panel }) {
      const out = panel('Panes');
      void element.updateComplete.then(
        () =>
          (out.textContent = q(element, '[data-pane]')
            .map((p) => `${p.dataset['pane']}: ${p.getAttribute('aria-label')}`)
            .join('\n')),
      );
      button('Focus the RSI pane', () => element.focusPane('rsi'));
    },
  },
  'A07-F12': {
    expected:
      'The shown candles are played as tones; higher closes sound higher.',
    setup({ element, button, panel }) {
      const out = panel('Tones');
      button(
        'Play',
        () =>
          (out.textContent = `${element.sonify().slice(0, 12).join(' ')} … Hz`),
      );
    },
  },
  'A08-F01': {
    expected: 'CSS properties set the up and down colours, padding and border.',
    setup({ element }) {
      element.style.setProperty('--war-candle-up', 'var(--war-color-info)');
      element.style.setProperty(
        '--war-candle-down',
        'var(--war-color-warning)',
      );
      element.style.setProperty('--war-chart-padding', '1rem');
    },
  },
  'A08-F05': {
    expected: 'Page CSS reaches the axis, panes and range buttons.',
    props: { ranges: ['1M', '3M', 'ALL'] },
    setup({ element, doc, target }) {
      element.classList.add('war-parts-demo');
      const style = doc.createElement('style');
      style.textContent =
        '.war-parts-demo::part(axis){font-weight:700}.war-parts-demo::part(ranges){background:var(--war-color-surface);padding:4px}';
      target.append(style);
    },
  },
  'A08-F06': {
    expected: 'Green up, red up (East Asia), or colour-blind safe.',
    controls: [
      choice('c', 'Convention', 'eastern', [
        'western',
        'eastern',
        'accessible',
      ]),
    ],
    from: (v) => ({ marketColors: v.c }),
  },
  'A08-F07': {
    expected: 'One brand colour drives lines and the area.',
    props: { chartType: 'area', indicators: [{ type: 'sma', period: 20 }] },
    controls: [choice('brand', 'Brand', '#7c3aed', ['#7c3aed', '#0f766e'])],
    from: (v) => ({ brandColor: v.brand }),
  },
  'A08-F08': {
    expected: 'The theme changes at run time and the chart follows.',
    props: { theme: 'light' },
    setup: buttons({
      Light: (e) => (e.theme = 'light'),
      Dark: (e) => (e.theme = 'dark'),
      'High contrast': (e) => (e.theme = 'high-contrast'),
    }),
  },
  'A08-F09': {
    expected: 'Two charts on one page, each with its own theme.',
    props: { theme: 'dark', height: 240 },
    setup({ element, add }) {
      const other = add({
        ...base,
        theme: 'light',
        height: 240,
        marketColors: 'eastern',
      });
      element.style.inlineSize = other.style.inlineSize = '30rem';
    },
  },
  'A08-F10': {
    expected: 'Axis and legend use tabular figures in the chosen font.',
    controls: [
      check('tab', 'Tabular numbers', true),
      choice('font', 'Font', 'monospace', ['monospace', 'serif']),
    ],
    from: (v) => ({ tabularNumbers: v.tab }),
    setup({ element, values }) {
      element.style.fontFamily = String(values['font']);
    },
  },
  'A08-F11': {
    expected: 'Indicator lines take colours from your cycle.',
    props: {
      indicators: [
        { type: 'sma', period: 10 },
        { type: 'sma', period: 20 },
        { type: 'sma', period: 50 },
      ],
    },
    controls: [check('own', 'Own cycle', true)],
    from: (v) => ({
      seriesColors: v.own ? ['#e11d48', '#2563eb', '#16a34a'] : undefined,
    }),
  },
  'A08-F12': {
    expected:
      'The theme settings leave as JSON and are applied to another chart.',
    props: { marketColors: 'eastern', brandColor: '#7c3aed' },
    setup({ element, add, button, panel }) {
      const out = panel('Theme');
      const other = add({ ...base, height: 200 });
      element.style.inlineSize = other.style.inlineSize = '30rem';
      button('Export and apply to the other chart', () => {
        const theme = element.exportTheme();
        out.textContent = JSON.stringify(theme);
        other.importTheme(theme);
      });
    },
  },
  'A09-F02': {
    expected: 'Prices use the separators and decimals of the locale.',
    props: { valueFormat: { minimumFractionDigits: 2 } },
    controls: [choice('locale', 'Locale', 'de', ['en', 'de', 'fr', 'ja'])],
    from: (v) => ({ locale: v.locale }),
  },
  'A09-F03': {
    expected: 'Dates and times follow the locale and hour cycle.',
    props: { data: minute, timeframe: '1h', visibleCount: 8 },
    controls: [
      choice('locale', 'Locale', 'ja', ['en', 'es', 'ja']),
      choice('cycle', 'Clock', 'h12', ['h12', 'h23']),
    ],
    from: (v) => ({ locale: v.locale, hourCycle: v.cycle }),
  },
  'A09-F05': {
    expected:
      'A right-to-left symbol inside a left-to-right page keeps its order.',
    props: { symbol: 'شركة ACME', watermark: 'شركة ACME' },
    setup: ({ element }) => {
      element.dir = 'auto';
    },
  },
  'A09-F06': {
    expected: 'Prices in one currency shown in another at a rate.',
    controls: [choice('cur', 'Display', 'EUR', ['USD', 'EUR', 'JPY'])],
    from: (v) => {
      const rate = { USD: 1, EUR: 0.92, JPY: 150 }[String(v.cur)] ?? 1;
      return {
        formatter: (n: number) =>
          new Intl.NumberFormat('en', {
            style: 'currency',
            currency: String(v.cur),
            maximumFractionDigits: 2,
          }).format(n * rate),
      };
    },
  },
  'A09-F07': {
    expected: 'Dates in the Buddhist or Japanese calendar.',
    props: { data: daily, visibleCount: 25 },
    controls: [
      choice('locale', 'Calendar', 'th-TH-u-ca-buddhist', [
        'en',
        'th-TH-u-ca-buddhist',
        'ja-JP-u-ca-japanese',
      ]),
    ],
    from: (v) => ({ locale: v.locale }),
  },
  'A09-F10': {
    expected:
      'Weekly candles start on the chosen day; quarters follow the fiscal year.',
    controls: [
      choice('frame', 'Candle', 'week', ['week', 'quarter']),
      choice('start', 'Week starts', '0', ['0', '1', '6']),
      choice('fiscal', 'Fiscal year starts in month', '4', ['1', '4', '7']),
    ],
    from: (v) => ({
      timeframe: v.frame,
      weekStart: Number(v.start),
      fiscalStart: Number(v.fiscal),
      visibleCount: 40,
    }),
  },
  'A09-F11': {
    expected: 'Long range labels wrap instead of overflowing a narrow chart.',
    props: {
      ranges: [
        'Last week',
        'Last month',
        'Last quarter',
        'Last year',
        'All of the history',
      ],
    },
    setup({ element }) {
      element.style.maxInlineSize = '20rem';
    },
  },
  'A09-F12': {
    expected: 'Indicator names come from your translations.',
    props: { indicators: [{ type: 'rsi' }, { type: 'macd' }], height: 460 },
    controls: [choice('lang', 'Language', 'es', ['en', 'es'])],
    from: (v) => ({
      names:
        v.lang === 'es'
          ? { rsi: 'Fuerza relativa', macd: 'Convergencia' }
          : undefined,
    }),
  },
  'A10-F06': {
    expected:
      'Listeners get a typed detail from the event name; indicators are checked against their inputs.',
    code: "chart.addEventListener('war-range-change', (e) => e.detail.count); // number",
    setup({ element, panel }) {
      const out = panel('Typed range-change');
      element.addEventListener('war-range-change', (e: Event) => {
        const d = (e as CustomEvent<{ count: number; offset: number }>).detail;
        out.textContent = `count ${d.count}, offset ${d.offset}`;
      });
      out.textContent = 'Zoom or drag the chart to see the detail.';
    },
  },
  'A10-F07': {
    expected:
      'eventMap adds the names a framework binds to (rangechange) next to the war- events.',
    props: { eventMap: { 'range-change': 'rangechange' } },
    setup({ element, button, panel }) {
      const out = panel('Events');
      const lines: string[] = [];
      for (const name of ['war-range-change', 'rangechange'])
        element.addEventListener(name, () => {
          lines.push(name);
          out.textContent = lines.slice(-6).join('\n');
        });
      button('Zoom out', () => element.zoomBy(1.5));
      out.textContent = `events: ${(element.constructor as { events: readonly string[] }).events.length} names`;
    },
  },
  'A10-F10': {
    expected:
      'tooltipTemplate and legendTemplate build the tooltip and the OHLC line; the toolbar slot holds your own controls.',
    props: {
      legendTemplate: (c: { close: number; volume: number }, change: number) =>
        `Close ${c.close} (${change.toFixed(1)}%), volume ${c.volume}`,
      tooltipTemplate: (c: { close: number; time: string }) =>
        `${c.time.slice(0, 10)}: closed at ${c.close}`,
    },
    markup: '<button slot="toolbar" type="button">My toolbar button</button>',
  },
  'A10-F09': {
    expected:
      'Markup made without a DOM shows a drawn chart first; once the element is defined it takes over and removes the drawing.',
    async setup({ element, doc, panel }) {
      const { renderCandlestickMarkup } =
        await import('@warlockcode/warui/components/candlestick-chart/candle-static');
      const out = panel('Hydration');
      const host = doc.createElement('div');
      // What a server would send: no script has run yet.
      host.innerHTML = renderCandlestickMarkup(daily.slice(0, 40), {
        label: 'Rendered on the server',
        attributes: 'visible-count="40" height="320"',
      });
      element.replaceWith(host);
      const chart = host.firstElementChild as ChartElement;
      out.textContent = `static drawing present: ${!!chart.querySelector('[slot="static"]')}`;
      void chart.updateComplete.then(() => {
        out.textContent = `hydrated: ${chart.hydrated}, candles ${q(chart, '.mark').length}, static drawing present: ${!!chart.querySelector('[slot="static"]')}`;
      });
    },
  },
  'A10-F12': {
    expected:
      'Import only what you need: the data helpers and indicators do not pull the element in. warCandlestickTestKit lists and clicks candles in tests.',
    code: "import { resample } from '@warlockcode/warui/components/candlestick-chart/candle-data';",
    async setup({ element, button, panel }) {
      const { warCandlestickTestKit: kit } =
        await import('@warlockcode/warui/components/candlestick-chart/framework-test-kit');
      const out = panel('Test kit');
      button('candleKeys()', () => {
        out.textContent = kit
          .candleKeys(element as never)
          .slice(0, 5)
          .join('\n');
      });
      button('clickCandle(first)', () => {
        const first = kit.candleKeys(element as never)[0]!;
        void kit.clickCandle(element as never, first).then((detail) => {
          out.textContent = `item-click: ${detail?.key}`;
        });
      });
    },
  },
  'A10-F02': {
    expected:
      'The React wrapper takes data as a prop, raises onItemClick and exposes the element through a ref.',
    async setup({ element, doc, target, log }) {
      const [
        { WarCandlestickChart },
        { createElement: h, useState },
        { createRoot },
        { flushSync },
      ] = await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
        import('react-dom'),
      ]);
      element.remove();
      const host = doc.createElement('div');
      target.append(host);
      function Demo() {
        const [clicked, setClicked] = useState('nothing clicked');
        return h(
          'div',
          null,
          h(WarCandlestickChart, {
            label: 'React candles',
            data: daily,
            visibleCount: 60,
            onItemClick: (e: CustomEvent<{ key?: string }>) => {
              setClicked(`clicked ${e.detail.key}`);
              log(`React onItemClick: ${e.detail.key}`);
            },
          }),
          h('p', null, `State: ${clicked}`),
        );
      }
      flushSync(() => createRoot(host).render(h(Demo)));
    },
  },
  'A10-F03': {
    expected:
      'The Angular component takes data as a signal input, raises itemClick and works without zones.',
    async setup({ element, log }) {
      try {
        const { setupAngular } =
          await import('./candlestick-chart-angular-demo.js');
        await setupAngular(element, daily, log);
      } catch (error) {
        // Unit tests run without the Angular build; the docs site has it.
        log(`The Angular wrapper is not available here: ${String(error)}`);
      }
    },
  },
  'A10-F04': {
    expected:
      'The Vue component takes data as a prop and emits item-click with the candle.',
    async setup({ element, log }) {
      const [{ WarCandlestickChart }, { createApp, h, ref }] =
        await Promise.all([import('@warlockcode/warui-vue'), import('vue')]);
      const host = element.ownerDocument.createElement('div');
      element.replaceWith(host);
      const clicked = ref('nothing clicked');
      createApp({
        render: () =>
          h('div', [
            h(WarCandlestickChart, {
              label: 'Vue candles',
              data: daily,
              visibleCount: 60,
              onItemClick: (e: CustomEvent<{ key?: string }>) => {
                clicked.value = `clicked ${e.detail.key}`;
                log(`Vue emitted item-click: ${e.detail.key}`);
              },
            }),
            h('p', `State: ${clicked.value}`),
          ]),
      }).mount(host);
    },
  },
  'A11-F05': {
    expected:
      'A live tick recomputes only the newest value of moving averages and bands; changing a period computes in full once.',
    props: {
      indicators: [
        { type: 'sma', period: 20, id: 'sma' },
        { type: 'bollinger', period: 20, id: 'bb' },
        { type: 'rsi', period: 14, id: 'rsi' },
      ],
    },
    setup({ element, button, panel }) {
      const out = panel('Indicator stats');
      const refresh = () =>
        void element.updateComplete.then(() => {
          out.textContent = JSON.stringify(element.indicatorStats());
        });
      button('Tick (change last candle)', () => {
        const rows = [...element.data];
        const last = rows.at(-1);
        rows[rows.length - 1] = {
          ...last,
          close: last.close + 0.5,
          high: Math.max(last.high, last.close + 0.5),
        };
        element.data = rows;
        refresh();
      });
      button('Change SMA period', () => {
        element.indicators = element.indicators.map(
          (i: { type: string; period?: number }) =>
            i.type === 'sma' ? { ...i, period: (i.period ?? 20) + 5 } : i,
        );
        refresh();
      });
      refresh();
    },
  },
  'A11-F09': {
    expected:
      'Renko bricks and pattern marks live in modules the chart fetches only when used; the panel lists them as they arrive.',
    setup({ element, button, panel }) {
      const out = panel('Modules');
      const refresh = () => {
        out.textContent = `loaded: ${element.loadedModules().join(', ') || 'none'}`;
      };
      element.addEventListener('war-module-loaded', (e: Event) => {
        const name = (e as CustomEvent<{ name: string }>).detail.name;
        out.textContent = `arrived: ${name}\nloaded: ${element.loadedModules().join(', ')}`;
      });
      button('Switch to renko', () => {
        element.chartType = 'renko';
      });
      button('Find patterns', () => {
        element.findPatterns = true;
      });
      button('loadModule(patterns)', () => void element.loadModule('patterns'));
      refresh();
    },
  },
  'A11-F06': {
    expected:
      'With worker on, a large history draws at once and the indicators fill in when the worker answers; Cancel stops it.',
    props: {
      data: walk(60000, 6e4, Date.UTC(2025, 0, 1), 5),
      visibleCount: 120,
      worker: true,
      indicators: [
        { type: 'sma', period: 50, id: 'sma' },
        { type: 'bollinger', period: 50, id: 'bb' },
        { type: 'rsi', period: 14, id: 'rsi' },
      ],
    },
    setup({ element, button, panel }) {
      const out = panel('Worker');
      const show = (text: string) => (out.textContent = text);
      element.addEventListener('war-progress', (e: Event) => {
        const d = (
          e as CustomEvent<{ done: number; total: number; cancelled?: boolean }>
        ).detail;
        show(
          `${d.cancelled ? 'cancelled at ' : ''}${d.done} of ${d.total} indicators`,
        );
      });
      button('Cancel', () => element.cancel());
      button('Recompute', () => {
        element.indicators = element.indicators.map((i: object) => ({ ...i }));
      });
      show(`pending: ${element.pendingIndicators()}`);
    },
  },
  'A11-F03': {
    expected:
      'Above the threshold the candles are painted on a canvas (every candle stays a labelled, focusable mark); below it they are SVG.',
    props: {
      data: walk(6000, 6e4, Date.UTC(2025, 0, 1), 5),
      visibleCount: 3000,
      maxCandles: 0,
      noAnimation: true,
    },
    controls: [
      choice('renderer', 'Renderer', 'auto', ['auto', 'svg', 'canvas', 'gpu']),
    ],
    from: (v) => ({ renderer: v.renderer }),
    setup({ element, button, panel }) {
      const out = panel('Renderer');
      const refresh = () =>
        void element.updateComplete.then(() => {
          out.textContent = `used: ${element.rendererUsed()}, canvas present: ${q(element, 'canvas.candles').length === 1}, SVG marks: ${q(element, '.mark').length}`;
        });
      button('Show 200 candles', () => {
        element.visibleCount = 200;
        refresh();
      });
      button('Show 3000 candles', () => {
        element.visibleCount = 3000;
        refresh();
      });
      refresh();
    },
  },
  'A10-F08': {
    expected: 'Methods add indicators, drawings and move the range.',
    setup({ element, button, panel }) {
      const out = panel('Handle');
      button(
        'addIndicator(sma)',
        () =>
          (out.textContent = element.addIndicator({ type: 'sma', period: 20 })),
      );
      button('setRange(1M)', () => element.setRange('1M'));
      button(
        'getCandleAt(-1)',
        () =>
          (out.textContent = JSON.stringify(element.getCandleAt(lastIndex))),
      );
    },
  },
  'A10-F11': {
    expected: 'The page owns the range; the chart reports and obeys.',
    props: { offset: 20, visibleCount: 40 },
    setup(context) {
      buttons({
        'Page sets 100 candles': (e) => (e.visibleCount = 100),
        'Page jumps to the start': (e) => (e.offset = 200),
      })(context);
      show(
        'Range',
        (e) => `count ${e.visibleCount}, offset ${e.offset}`,
      )(context);
    },
  },
  'A11-F02': {
    expected:
      'Thousands of candles are merged to what fits, then split again on zoom.',
    props: {
      data: walk(5000, 6e4, Date.UTC(2026, 0, 5), 9),
      visibleCount: 5000,
      maxCandles: 300,
      noAnimation: true,
    },
    setup: both(
      show(
        'Level of detail',
        (e) =>
          `${e.getMetrics().candles} candles, merge ${e.getMetrics().merge}, drawn ${e.getMetrics().rendered}`,
      ),
      buttons({ 'Zoom to 600': (e) => (e.visibleCount = 600) }),
    ),
  },
  'A11-F04': {
    expected: 'Only the shown part of a long history is drawn.',
    props: {
      data: walk(20000, 6e4, Date.UTC(2026, 0, 5), 4),
      visibleCount: 80,
      noAnimation: true,
    },
    setup: show(
      'Culling',
      (e) => `${e.getMetrics().rendered} of ${e.getMetrics().candles} drawn`,
    ),
  },
  'A11-F07': {
    expected: 'Fifty ticks in a burst cause only a few redraws.',
    props: { maxUpdateRate: 200 },
    setup({ element, button, panel }) {
      const out = panel('Redraws');
      button('Send 50 ticks', async () => {
        const before = element.getMetrics().renders;
        for (let i = 0; i < 50; i++) element.updateTick(100 + i, 1);
        await new Promise((r) => setTimeout(r, 400));
        await element.updateComplete;
        out.textContent = `${element.getMetrics().renders - before} redraws for 50 ticks`;
      });
    },
  },
  'A11-F08': {
    expected: 'A history cap drops old candles; dispose frees everything.',
    props: { maxHistory: 100 },
    setup({ element, button, panel }) {
      const out = panel('Memory');
      const read = () =>
        void element.updateComplete.then(
          () => (out.textContent = JSON.stringify(element.getMemory())),
        );
      button('Add 20 candles', () => {
        for (let i = 1; i <= 20; i++)
          element.updateTick(
            100 + i,
            1,
            Date.parse(daily[lastIndex]!.time) + i * day,
          );
        read();
      });
      button('dispose()', () => {
        element.dispose();
        read();
      });
      read();
    },
  },
  'A11-F10': {
    expected: 'getCandleAt(), whenIdle() and stable selectors for tests.',
    setup: show('Hooks', (e) =>
      [
        `getCandleAt(0).c = ${e.getCandleAt(0)?.c}`,
        `[data-testid="mark"]: ${q(e, '[data-testid="mark"]').length}`,
      ].join('\n'),
    ),
  },
  'A11-F12': {
    expected:
      'getMetrics() reports candles, drawn candles, redraws and timings.',
    props: { indicators: [{ type: 'sma' }, { type: 'rsi' }] },
    setup: show('Metrics', (e) => e.getMetrics()),
  },
};

/** Features shown by the examples every chart shares, by candlestick id. */
const shared: Record<string, string> = {
  'A07-F01': 'A07-F01',
  'A07-F02': 'A07-F02',
  'A07-F04': 'A07-F05',
  'A07-F10': 'A07-F09',
  'A07-F11': 'A07-F10',
  'A08-F02': 'A08-F02',
  'A08-F03': 'A08-F03',
  'A08-F04': 'A08-F04',
  'A09-F01': 'A09-F01',
  'A09-F04': 'A09-F02',
  'A09-F08': 'A09-F06',
  'A09-F09': 'A09-F07',
  'A10-F01': 'A10-F01',
  'A11-F01': 'A11-F01',
  'A11-F11': 'A11-F07',
};

const profile = {
  prefix: 'CAND',
  tag: 'war-candlestick-chart',
  name: 'WarCandlestickChart',
  load: () =>
    import('@warlockcode/warui/components/candlestick-chart/war-candlestick-chart'),
  base,
  next: { data: alt },
  labelled: (words: string[]) => ({ data: daily.slice(0, words.length) }),
  large: (count: number) => ({
    data: walk(count, day, Date.UTC(2020, 0, 1), 2),
    visibleCount: Math.min(count, 200),
  }),
};

const common = chartExamples(
  {
    ...profile,
    titles: Object.fromEntries(
      Object.entries(shared).map(([id, from]) => [from, titles[id]!]),
    ),
  },
  {},
);
const own = chartExamples({ ...profile, titles }, demos);

export const candlestickChartExamples: Record<string, Example> =
  Object.fromEntries(
    Object.keys(titles).flatMap((id) => {
      const from = shared[id];
      const example = from
        ? { ...common[from]!, featureId: `CAND-${id}`, title: titles[id]! }
        : demos[id] && own[id];
      return example ? [[id, example]] : [];
    }),
  );
