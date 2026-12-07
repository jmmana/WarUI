import type * as WarUI from '@warlockcode/warui';
import {
  actionButton,
  readout,
  setButtons,
  switchAreaExample,
  type LiveSwitch,
  type SwitchFeature,
} from './switch-example.js';

const api = (el: LiveSwitch) => el as unknown as WarUI.WarSwitch;

const panel = (target: HTMLElement, label: string, value: () => unknown) => {
  const out = readout(target);
  actionButton(target, label, () => {
    out.textContent = JSON.stringify(value(), null, 2);
  });
};

/** Mounts `count` extra switches and reports how long it took. */
function mount(target: HTMLElement, count: number): HTMLElement {
  const box = target.ownerDocument.createElement('div');
  for (let i = 0; i < count; i += 1) {
    const element = target.ownerDocument.createElement('war-switch');
    element.setAttribute('lazy-parts', '');
    element.textContent = `#${i + 1}`;
    box.append(element);
  }
  target.append(box);
  return box;
}

const features: SwitchFeature[] = [
  {
    title: 'Rendering cost and frame budget',
    text: 'Updates are batched and diagnostics() compares them with renderBudget.',
    label: 'Measured',
    attrs: [['render-budget', '4']],
    setup: (el, t) => {
      actionButton(t, '100 changes', () => {
        for (let i = 0; i < 100; i += 1) api(el).toggle();
      });
      panel(t, 'diagnostics()', () => api(el).diagnostics());
    },
  },
  {
    title: 'Large data sets',
    text: 'The history keeps maxPoints entries and says how many it summarised.',
    label: 'Busy switch',
    attrs: [
      ['track-history', true],
      ['max-points', '50'],
    ],
    setup: (el, t) => {
      setButtons(t, el, 'maxPoints', [10, 50]);
      actionButton(t, '1000 changes', () => {
        for (let i = 0; i < 1000; i += 1) api(el).toggle();
      });
      panel(t, 'historySummary()', () => api(el).historySummary());
    },
  },
  {
    title: 'Incremental updates and animation',
    text: 'Only changed parts update; animation is optional and pause() stops work.',
    label: 'Live feed',
    attrs: [],
    setup: (el, t) => {
      setButtons(t, el, 'animation', ['slide', 'none']);
      actionButton(t, 'Update', () => api(el).toggle());
      actionButton(t, 'pause()', () => api(el).pause());
      actionButton(t, 'resume()', () => api(el).resume());
    },
  },
  {
    title: 'Memory and cleanup',
    text: 'Disconnecting releases listeners, timers and observers; re-attaching works.',
    label: 'Survivor',
    attrs: [['resize-mode', 'auto']],
    setup: (el, t) => {
      const out = readout(t);
      actionButton(t, 'Mount and destroy 200', () => {
        const box = mount(t, 200);
        for (const child of [...box.children])
          (child as unknown as { destroy?: () => void }).destroy?.();
        out.textContent = `left in container: ${box.childElementCount}`;
        box.remove();
      });
      actionButton(t, 'Detach and re-attach', () => {
        const parent = el.parentElement;
        el.remove();
        parent?.prepend(el);
      });
    },
  },
  {
    title: 'Many instances on one page',
    text: 'Optional parts render on first use and one ResizeObserver is shared.',
    label: 'First instance',
    attrs: [['lazy-parts', true]],
    setup: (_el, t) => {
      const out = readout(t);
      let box: HTMLElement | undefined;
      for (const count of [10, 200])
        actionButton(t, `${count} instances`, () => {
          box?.remove();
          const start = performance.now();
          box = mount(t, count);
          out.textContent = `${((performance.now() - start) / count).toFixed(3)} ms per instance`;
        });
    },
  },
  {
    title: 'Lazy loading of features',
    text: 'loadFeature() loads on first use, once, and falls back on failure.',
    label: 'Optional feature',
    attrs: [],
    setup: (el, t) => {
      const out = readout(t);
      for (const works of [true, false])
        actionButton(t, works ? 'Load feature' : 'Load broken feature', () => {
          out.textContent = 'loading...';
          void api(el)
            .loadFeature(works ? 'themes' : 'broken', () =>
              works
                ? import('@warlockcode/warui-themes')
                : Promise.reject(new Error('Chunk failed to load')),
            )
            .then((feature) => {
              out.textContent = feature ? 'loaded' : 'fallback';
            });
        });
    },
  },
  {
    title: 'Error boundaries and recovery',
    text: 'A failing hook shows an error state, raises war-error and retry() recovers.',
    label: 'Save to server',
    attrs: [],
    setup: (el, t) => {
      let broken = true;
      api(el).beforeChange = () =>
        broken
          ? Promise.reject(new Error('Server unreachable'))
          : Promise.resolve(true);
      actionButton(t, 'Inject fault', () => {
        broken = true;
      });
      actionButton(t, 'Repair', () => {
        broken = false;
      });
      actionButton(t, 'retry()', () => api(el).retry());
    },
  },
  {
    title: 'Empty, loading and invalid data states',
    text: 'Each state has its own content.',
    label: '',
    attrs: [['empty-content', 'Unnamed setting']],
    setup: (el, t) => {
      setButtons(t, el, 'loading', [true, false]);
      setButtons(t, el, 'invalid', [true, false]);
      setButtons(t, el, 'emptyContent', ['Nothing here']);
      actionButton(t, "fromData('garbage')", () => api(el).fromData('garbage'));
    },
  },
  {
    title: 'Resize and container responsiveness',
    text: 'In a narrow container the detail text is hidden, without flicker.',
    label: 'Responsive',
    attrs: [
      ['resize-mode', 'auto'],
      ['min-size', '200'],
      ['description', 'Hidden when the container is narrow'],
    ],
    setup: (_el, t) => {
      for (const width of ['120px', '400px'])
        actionButton(t, `width ${width}`, () => {
          t.style.width = width;
        });
    },
  },
  {
    title: 'Test hooks and stable selectors',
    text: 'data-testid, getState() and eventLog describe the switch to tests.',
    label: 'Hooked',
    attrs: [
      ['testing', true],
      ['name', 'hooked'],
    ],
    setup: (el, t) => {
      actionButton(t, 'toggle()', () => api(el).toggle());
      panel(t, 'Snapshot', () => ({
        state: api(el).getState(),
        events: api(el).eventLog.map((e) => e.type),
      }));
      setButtons(t, el, 'testing', [false]);
    },
  },
  {
    title: 'Deterministic output and fake time',
    text: 'A fake clock makes timestamps repeatable.',
    label: 'Clocked',
    attrs: [['track-history', true]],
    setup: (el, t) => {
      let time = 0;
      api(el).clock = () => time;
      actionButton(t, 'Advance clock 1s and toggle', () => {
        time += 1000;
        api(el).toggle();
      });
      panel(t, 'history', () => api(el).history);
    },
  },
  {
    title: 'Visual regression and diagnostics',
    text: 'referenceStates drives a gallery; diagnostics are local and off by default.',
    label: 'Probe',
    attrs: [['show-diagnostics', true]],
    setup: (el, t) => {
      const gallery = t.ownerDocument.createElement('div');
      t.append(gallery);
      actionButton(t, 'Render gallery', () => {
        void import('@warlockcode/warui').then(({ WarSwitch }) => {
          gallery.replaceChildren(
            ...WarSwitch.referenceStates.map(({ name, ...state }) => {
              const item = Object.assign(new WarSwitch(), state);
              item.textContent = name;
              item.theme = api(el).theme;
              return item;
            }),
          );
        });
      });
      setButtons(t, el, 'theme', ['light', 'dark']);
      setButtons(t, el, 'showDiagnostics', [true, false]);
    },
  },
];

export const switchReliabilityExample = switchAreaExample('A11', features);
