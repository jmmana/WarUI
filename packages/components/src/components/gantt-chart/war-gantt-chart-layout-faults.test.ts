import { afterEach, describe, expect, it, vi } from 'vitest';
import { setDevMode } from '../../base/dev-warn.js';
import {
  createChart,
  getOne,
  syncChart,
} from './war-gantt-chart-accept-helpers.js';

afterEach(() => {
  setDevMode(false);
  vi.restoreAllMocks();
  document.body.innerHTML = '';
});

const listen = () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  setDevMode(true);
  return () => warn.mock.calls.map((call) => String(call[0]));
};

const setSize = (element: Element, name: string, get: () => number) =>
  Object.defineProperty(element, name, { get, configurable: true });

describe('GANT-A01-F03 a position wider than the chart', () => {
  it('warns about pixels past the chart without a configured maximum', async () => {
    const said = listen();
    const chart = await createChart({ splitterUnit: 'px' });
    setSize(getOne(chart, '.frame'), 'clientWidth', () => 700);
    chart.splitterPosition = 5000;
    await syncChart(chart);
    expect(said().filter((s) => s.includes('splitterPosition'))).toHaveLength(
      1,
    );
  });
});

describe('GANT-A01-F13 a parent sized by the chart', () => {
  const create = async (getParentHeight: (chart: HTMLElement) => number) => {
    const holder = document.createElement('div');
    document.body.append(holder);
    await createChart({ layout: { heightMode: 'fill' } }, (chart) => {
      setSize(holder, 'clientHeight', () => getParentHeight(chart));
      document.body.append = (node) => holder.append(node);
    }).finally(() => delete (document.body as { append?: unknown }).append);
  };

  it('warns when the parent is only as tall as the chart', async () => {
    const said = listen();
    await create((chart) => (chart.style.blockSize === '0px' ? 0 : 300));
    expect(said().filter((s) => s.includes('parent'))).toHaveLength(1);
  });

  it('says nothing when the parent has its own height', async () => {
    const said = listen();
    await create(() => 450);
    expect(said().filter((s) => s.includes('parent'))).toHaveLength(0);
  });
});

describe('GANT-A01-F19 sideways wheel over the table', () => {
  it('lets the sideways scroll pass from the rows to the table pane', async () => {
    const chart = await createChart();
    const css = [chart.constructor as unknown as { elementStyles: unknown[] }]
      .flatMap((type) => type.elementStyles)
      .map(String)
      .concat(
        (chart.shadowRoot!.adoptedStyleSheets ?? []).flatMap((sheet) =>
          [...sheet.cssRules].map((rule) => rule.cssText),
        ),
        [...chart.shadowRoot!.querySelectorAll('style')].map(
          (style) => style.textContent ?? '',
        ),
      )
      .join('\n');
    const rows = css.match(/\n\s*\.grid-scroll \{[^}]*\}/)![0];
    expect(rows).toContain('overscroll-behavior-y: contain');
    expect(rows).not.toContain('overscroll-behavior: contain');
  });
});

describe('GANT-A01-F20 a smooth scroll right after a jump', () => {
  it('is not dragged back by a second report of the pane that followed', async () => {
    const chart = await createChart();
    const grid = getOne(chart, '.grid-scroll');
    const lane = getOne(chart, '.timeline-pane');
    chart.bodyScrollTop = 0;
    lane.scrollTop = 30;
    lane.dispatchEvent(new Event('scroll'));
    grid.dispatchEvent(new Event('scroll'));
    // The timeline goes on; the table reports the same place once more.
    lane.scrollTop = 80;
    grid.dispatchEvent(new Event('scroll'));
    expect(lane.scrollTop).toBe(80);
  });
});

describe('GANT-A01-F21 the focused row out of view', () => {
  it('keeps the focus while the rows around it change', async () => {
    const chart = await createChart({
      tasks: Array.from({ length: 500 }, (_, i) => ({
        id: `t${i}`,
        name: `${i}`,
      })),
      dependencies: [],
    });
    const cell = getOne(chart, '.grid-pane .row[data-id="t0"] [data-col="0"]');
    cell.focus();
    await syncChart(chart);
    const lane = getOne(chart, '.timeline-pane');
    lane.scrollTop = 5000;
    lane.dispatchEvent(new Event('scroll'));
    await new Promise((done) => requestAnimationFrame(done));
    await syncChart(chart);
    expect(chart.shadowRoot!.querySelector('.row[data-id="t140"]')).not.toBe(
      null,
    );
    expect(chart.shadowRoot!.activeElement).toBe(cell);
  });
});

describe('GANT-A01-F26 panes under a zoom that loses a pixel', () => {
  it('gives the table the pixel the browser took', async () => {
    const chart = await createChart();
    let kept = 0;
    Object.defineProperty(getOne(chart, '.grid-scroll'), 'scrollTop', {
      get: () => kept,
      set: (top: number) => (kept = Math.max(0, Math.floor(top) - 1)),
    });
    chart.bodyScrollTop = 40;
    expect(kept).toBe(40);
  });
});
