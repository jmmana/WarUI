import * as perf from '@warlockcode/warui';
import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const base = {
  mode: 'time',
  valueType: 'plain-time',
  hourCycle: 'h23',
  format: 'HH:mm',
  defaultValue: '14:30',
  inputMode: 'freeText',
};
const f = (
  title: string,
  behaviour: string,
  setup: (h: Harness) => void,
): Feature => ({ title, behaviour, props: base, setup });
const say = (h: Harness, v: unknown) =>
  h.log(typeof v === 'string' ? v : JSON.stringify(v));

export const timeDemos16: Record<string, Feature> = {
  'TIME-A12-F01': f(
    'Tree-Shakeable Modular Imports',
    'timeImportGraph lists what a bundler keeps for the optional modules you import.',
    (h) => {
      for (const m of ['seconds', 'meridiem', 'range', 'clock-face'] as const)
        h.button(`Import ${m}`, () => say(h, perf.timeImportGraph([m])));
      h.button('Core only', () => say(h, perf.timeImportGraph([])));
    },
  ),
  'TIME-A12-F02': f(
    'Core Bundle Size Budget',
    'checkTimeSizeBudget compares measured sizes with a budget file and reports OVER or ok.',
    (h) => {
      const budgets = { core: 40_000, range: 12_000 };
      h.button('Within budget', () =>
        say(
          h,
          perf.checkTimeSizeBudget([{ name: 'core', bytes: 39_000 }], budgets),
        ),
      );
      h.button('Over budget', () =>
        say(
          h,
          perf.checkTimeSizeBudget([{ name: 'core', bytes: 41_000 }], budgets),
        ),
      );
      h.button('No budget', () =>
        say(
          h,
          perf.checkTimeSizeBudget([{ name: 'extra', bytes: 1 }], budgets),
        ),
      );
    },
  ),
  'TIME-A12-F03': f(
    'Zero Mandatory Runtime Dependencies',
    'The package has no runtime dependencies; adapters only add a framework peer.',
    (h) => {
      for (const a of Object.keys(perf.timePickerDependencies.peerDependencies))
        h.button(a, () =>
          say(h, {
            dependencies: perf.timePickerDependencies.dependencies,
            peers: perf.timePickerDependencies.peerDependencies[a],
          }),
        );
      h.button('Platform APIs', () =>
        say(h, perf.timePickerDependencies.platformApis),
      );
    },
  ),
  'TIME-A12-F04': f(
    'Opt-In Feature Registration',
    'A picker created with no modules has none; modules install per instance or globally.',
    (h) => {
      perf.registerTimeModule({ name: 'seconds', install: () => undefined });
      h.button('modules: []', () =>
        say(h, perf.createTimeModularPicker([]).installed),
      );
      h.button('modules: [seconds]', () =>
        say(h, perf.createTimeModularPicker(['seconds']).installed),
      );
      h.button('Unknown module', () => {
        try {
          perf.createTimeModularPicker(['nope']);
        } catch (e) {
          say(h, (e as Error).message);
        }
      });
    },
  ),
  'TIME-A12-F05': f(
    'Locale Formatting Without Bundled Locale Tables',
    'Intl formats every locale; a cache creates one formatter per locale and options.',
    (h) => {
      const cache = new perf.TimeFormatterCache();
      for (const l of ['en-US', 'de-DE', 'ja-JP', 'ar-EG', 'hi-IN', 'fr-CA'])
        h.button(l, () =>
          say(
            h,
            `${cache.label(14 * 60 + 30, l)} (formatters created: ${cache.created})`,
          ),
        );
      h.button('Switch locale 50 times', () => {
        for (let i = 0; i < 50; i++) cache.label(i, i % 2 ? 'en-US' : 'de-DE');
        say(h, `formatters created: ${cache.created}`);
      });
    },
  ),
  'TIME-A12-F06': f(
    'Lazy Popup Rendering',
    'The popup is only built on first open; preload() builds it ahead of time.',
    (h) => {
      let life = new perf.TimePopupLifecycle({
        onPopupMount: () => h.log('popupMount'),
      });
      const report = () =>
        say(h, `nodes=${life.nodeCount} mounts=${life.mountCount}`);
      h.button('Open', () => {
        life.open();
        report();
      });
      h.button('Close', () => {
        life.close();
        report();
      });
      h.button('preload()', () => {
        life.preload();
        report();
      });
      h.button('lazyPopup off', () => {
        life = new perf.TimePopupLifecycle({
          lazyPopup: false,
          onPopupMount: () => h.log('popupMount'),
        });
        report();
      });
    },
  ),
  'TIME-A12-F07': f(
    'Popup Retention Policy',
    'keep leaves the popup mounted, destroy removes it on close, idle removes it after a delay.',
    (h) => {
      for (const mode of ['keep', 'destroy', 'idle'] as const)
        h.button(`Open and close (${mode})`, () => {
          const life = new perf.TimePopupLifecycle({
            popupRetention: mode,
            retentionIdleMs: 20,
            onPopupUnmount: () => h.log(`popupUnmount ${mode}`),
          });
          life.open();
          life.close();
          say(h, `${mode}: mounted after close = ${String(life.mounted)}`);
        });
    },
  ),
  'TIME-A12-F08': f(
    'Virtualized Long Slot Lists',
    'A 1,440-slot list renders only the window plus overscan.',
    (h) => {
      for (const step of [1, 5, 15])
        h.button(`Step ${step} min`, () => {
          const total = Math.ceil(1440 / step);
          const w = perf.timeVirtualWindow({
            total,
            slotHeight: 32,
            viewportHeight: 320,
            scrollTop: 0,
            overscan: 6,
          });
          say(
            h,
            `total=${total} virtualized=${String(perf.shouldVirtualizeTimeSlots(total))} rendered=${perf.shouldVirtualizeTimeSlots(total) ? w.rendered : total}`,
          );
        });
    },
  ),
  'TIME-A12-F09': f(
    'Instant Scroll-to-Selected in Virtual Lists',
    'timeScrollOffsetFor computes the offset directly, so no rows before the value are rendered.',
    (h) => {
      const list = {
        slotHeight: 32,
        viewportHeight: 320,
        scrollTop: 0,
        total: 1440,
      };
      for (const a of ['center', 'start', 'nearest'] as const)
        h.button(`Scroll to 23:47 (${a})`, () => {
          const top = perf.timeScrollOffsetFor(23 * 60 + 47, a, list);
          say(
            h,
            `${a}: scrollTop=${top} rendered=${perf.timeVirtualWindow({ ...list, scrollTop: top }).rendered}`,
          );
        });
    },
  ),
  'TIME-A12-F10': f(
    'Disabled Slots Without Per-Row Callbacks Cost',
    'Disabled ranges are merged and binary searched instead of calling a callback per row.',
    (h) => {
      h.button('800 random ranges', () => {
        const ranges = Array.from(
          { length: 800 },
          (_, i) => [(i * 37) % 1400, ((i * 37) % 1400) + 5] as const,
        );
        const index = new perf.TimeDisabledIndex(ranges);
        for (let m = 0; m < 1440; m++) index.isDisabled(m);
        say(h, `merged=${index.rangeCount} checks=${index.checks}`);
      });
    },
  ),
  'TIME-A12-F11': f(
    'Minimal Re-renders With Render Counter',
    'Only the previously and newly focused slots count a render on ArrowDown.',
    (h) => {
      const counter = new perf.TimeRenderCounter();
      let focus = 0;
      h.button('ArrowDown', () => {
        counter.hit(`slot-${focus}`);
        focus += 1;
        counter.hit(`slot-${focus}`);
        say(h, counter.snapshot());
      });
      h.button('Reset counters', () => {
        counter.reset();
        focus = 0;
        say(h, 'counters reset');
      });
    },
  ),
  'TIME-A12-F12': f(
    'Memoized Slot Generation',
    'Slots are regenerated only when step, bounds, locale or ranges change.',
    (h) => {
      const memo = new perf.TimeSlotMemo();
      let step = 1;
      const run = () => {
        memo.get({ step, minTime: '09:00', maxTime: '17:00' });
        say(h, `generations=${memo.generations}`);
      };
      h.button('Force parent re-render x100', () => {
        for (let i = 0; i < 100; i++)
          memo.get({ step, minTime: '09:00', maxTime: '17:00' });
        say(h, `generations=${memo.generations}`);
      });
      h.button('Change step', () => {
        step = step === 1 ? 5 : 1;
        run();
      });
    },
  ),
  'TIME-A12-F13': f(
    'Efficient Typed-Input Parsing',
    'Frame mode batches typing to one update per frame; debounce waits for a pause; blur parses once.',
    (h) => {
      for (const mode of ['frame', 'debounce', 'blur'] as const)
        h.button(`Type 20 keys (${mode})`, () => {
          const s = new perf.TimeInputScheduler(
            mode,
            20,
            () => undefined,
            (cb) => void setTimeout(cb, 0),
          );
          for (let i = 0; i < 20; i++) s.type('0'.repeat(i + 1));
          setTimeout(() => {
            if (mode === 'blur') s.blur();
            say(h, `${mode}: parseCalls=${s.parseCalls} updates=${s.updates}`);
          }, 60);
        });
    },
  ),
  'TIME-A12-F14': f(
    'No Layout Thrash on Open',
    'Reads are batched before writes so an open costs one layout calculation.',
    (h) => {
      h.button('Open x50', () => {
        const b = new perf.TimeLayoutBatcher();
        for (let i = 0; i < 50; i++) {
          b.mutate(() => undefined);
          b.measure(() => undefined);
          b.flush();
        }
        say(h, `reflows=${b.reflows} (one per open)`);
      });
    },
  ),
  'TIME-A12-F15': f(
    'Zero Layout Shift Input and Popup',
    'timeReservedWidthCh sizes the input for the widest value in the locale.',
    (h) => {
      for (const l of ['en-US', 'de-DE', 'ja-JP', 'ar-EG'])
        h.button(l, () =>
          say(
            h,
            `${l}: ${perf.timeReservedWidthCh(l, l === 'en-US' ? 'h12' : 'h23')}ch`,
          ),
        );
    },
  ),
  'TIME-A12-F16': f(
    'SSR-Safe Rendering',
    'renderTimeStatic returns the same input markup every time, with no popup.',
    (h) => {
      h.button('Render on the server', () =>
        say(
          h,
          perf.renderTimeStatic({
            value: '14:30',
            locale: 'en-US',
            id: 'ssr',
            name: 'time',
          }),
        ),
      );
      h.button('Render again', () =>
        say(
          h,
          String(
            perf.renderTimeStatic({
              value: '14:30',
              locale: 'en-US',
              id: 'ssr',
              name: 'time',
            }) ===
              perf.renderTimeStatic({
                value: '14:30',
                locale: 'en-US',
                id: 'ssr',
                name: 'time',
              }),
          ),
        ),
      );
    },
  ),
  'TIME-A12-F17': f(
    'Hydration-Mismatch-Free Output',
    'Clock-dependent output appears only after hydration, so server and client markup match.',
    (h) => {
      const now = () => Date.UTC(2024, 0, 1, 3, 4);
      h.button('Before hydration', () =>
        say(
          h,
          perf.timeHydrationSafeNow(
            false,
            { defaultToNow: true, showNowIndicator: true },
            now,
          ),
        ),
      );
      h.button('After hydration', () =>
        say(
          h,
          perf.timeHydrationSafeNow(
            true,
            { defaultToNow: true, showNowIndicator: true },
            now,
          ),
        ),
      );
    },
  ),
  'TIME-A12-F18': f(
    'Interaction-Triggered Hydration',
    'With hydrate set to interaction the chunk loads on first focus, not before.',
    (h) => {
      for (const s of ['eager', 'visible', 'interaction', 'idle'] as const)
        h.button(`Strategy ${s}`, () => {
          const sch = new perf.TimeHydrationScheduler(s, () =>
            h.log(`onHydrated ${s}`),
          );
          say(h, `${s}: hydrated at load = ${String(sch.hydrated)}`);
          sch.signal('interaction');
          say(
            h,
            `after focus: hydrated=${String(sch.hydrated)} chunkLoads=${sch.chunkLoads}`,
          );
        });
    },
  ),
  'TIME-A12-F19': f(
    'Many Instances, Shared Resources',
    'A shared overlay host and one listener set serve every instance.',
    (h) => {
      for (const shared of [true, false])
        h.button(
          `336 instances (${shared ? 'shared' : 'separate'} overlay)`,
          () => {
            const r = new perf.TimeSharedResources(shared);
            const items = Array.from({ length: 336 }, () => ({}));
            items.forEach((i) => r.attach(i));
            say(h, `listeners=${r.listeners} overlayHosts=${r.overlayHosts}`);
            items.forEach((i) => r.destroy(i));
            say(
              h,
              `after destroy: listeners=${r.listeners} overlayHosts=${r.overlayHosts}`,
            );
          },
        );
    },
  ),
  'TIME-A12-F20': f(
    'Dev-Only Performance Diagnostics',
    'Each bad practice gives one de-duplicated warning with a docs link; production stays silent.',
    (h) => {
      for (const dev of [true, false])
        h.button(dev ? 'Development build' : 'Production build', () => {
          const d = new perf.TimePerfDiagnostics('warn', dev, (x) =>
            h.log(`onDiagnostic ${x.code}`),
          );
          for (let i = 0; i < 3; i++)
            d.inspect({
              step: 1,
              virtualize: false,
              lazyPopup: false,
              isTimeDisabled: () => false,
            });
          say(h, `${dev ? 'dev' : 'prod'}: ${d.emitted.length} warnings`);
        });
    },
  ),
  'TIME-A12-F21': f(
    'Published, Reproducible Benchmarks',
    'runTimePickerBenchmark returns JSON with a fixed schema that can be compared between releases.',
    (h) => {
      const scenarios = {
        mount: () => perf.renderTimeStatic({ value: '10:00' }),
        'first open': () => new perf.TimeSlotMemo().get({ step: 1 }),
      };
      h.button('Run benchmark', () =>
        say(
          h,
          perf.runTimePickerBenchmark(scenarios, ['mount', 'first open'], 20),
        ),
      );
    },
  ),
};
