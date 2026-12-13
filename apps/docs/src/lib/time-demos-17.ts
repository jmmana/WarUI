import * as p from '@warlockcode/warui';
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

export const timeDemos17: Record<string, Feature> = {
  'TIME-A13-F01': f(
    'Framework-agnostic core in vanilla JavaScript',
    'createTimePicker holds the value, step and bounds with no DOM or framework.',
    (h) => {
      const s = p.createTimePicker({
        defaultValue: '09:00',
        step: 15,
        onChange: (v) => h.log(`onChange ${String(v)}`),
      });
      h.button('setValue 10:15', () => say(h, s.setValue('10:15')));
      h.button('setValue 10:07 (off step)', () => say(h, s.setValue('10:07')));
      h.button('update step 30', () => s.update({ step: 30 }));
      h.button('destroy()', () => {
        s.destroy();
        say(h, 'destroyed');
      });
    },
  ),
  'TIME-A13-F02': f(
    'Web Component <war-time-picker>',
    'The element mirrors the core: value, step and bounds are attributes, change fires war-change.',
    (h) => {
      h.el.addEventListener('war-change', () => h.log('war-change'));
      h.button('Set 10:00', () => h.el.setTime('10:00'));
      h.button('Report value', () => say(h, String(h.el.getValue())));
    },
  ),
  'TIME-A13-F03': f(
    'React adapter with controlled and uncontrolled modes',
    'A controlled value wins; otherwise the adapter keeps its own state.',
    (h) => {
      h.button('Controlled 10:00', () =>
        say(h, p.reactValue({ value: '10:00' }, '11:00')),
      );
      h.button('Uncontrolled default', () =>
        say(h, p.reactValue({ defaultValue: '09:00' }, null)),
      );
      h.button('Uncontrolled after edit', () =>
        say(h, p.reactValue({ defaultValue: '09:00' }, '12:00')),
      );
    },
  ),
  'TIME-A13-F04': f(
    'Vue adapter with v-model',
    'update:modelValue carries the value; the number modifier gives minutes.',
    (h) => {
      h.button('update:modelValue', () => say(h, p.vueModelUpdate('01:30')));
      h.button('v-model.number', () =>
        say(h, p.vueModelUpdate('01:30', { number: true })),
      );
      h.button('Cleared', () => say(h, String(p.vueModelUpdate(null))));
    },
  ),
  'TIME-A13-F05': f(
    'Angular adapter with ControlValueAccessor',
    'writeValue, registerOnChange, setDisabledState and validate cover reactive forms and ngModel.',
    (h) => {
      const s = p.createTimePicker({});
      const cva = p.createControlValueAccessor(s);
      cva.registerOnChange((v) => h.log(`onChange ${String(v)}`));
      h.button('writeValue 10:00', () => {
        cva.writeValue('10:00');
        say(h, s.getValue() ?? 'null');
      });
      h.button('User picks 11:00', () => s.setValue('11:00'));
      h.button('setDisabledState(true)', () => cva.setDisabledState(true));
      h.button('validate required (empty)', () =>
        say(h, cva.validate(null, { required: true }) ?? 'valid'),
      );
    },
  ),
  'TIME-A13-F06': f(
    'Svelte adapter with bindable value',
    'A store-like object lets bind:value read and write the state.',
    (h) => {
      const s = p.createTimePicker({ defaultValue: '08:00' });
      p.createBindableValue(s).subscribe((v) => h.log(`value ${String(v)}`));
      h.button('Set 09:30', () => p.createBindableValue(s).set('09:30'));
    },
  ),
  'TIME-A13-F07': f(
    'Cross-adapter API parity explorer',
    'One table maps each event to its name in every adapter.',
    (h) => {
      for (const e of Object.keys(p.timeEventMap))
        h.button(e, () =>
          say(
            h,
            p.parityRows().filter((r) => r.event === e),
          ),
        );
    },
  ),
  'TIME-A13-F08': f(
    'TypeScript types for all public APIs',
    'TimeValue<T> narrows the value type; convertTimeValue returns the matching runtime shape.',
    (h) => {
      for (const t of ['string', 'minutes', 'date'] as const)
        h.button(`valueType ${t}`, () =>
          say(h, String(p.convertTimeValue('01:30', t))),
        );
    },
  ),
  'TIME-A13-F09': f(
    'Imperative instance API consistency',
    'open, close, toggle, focus, clear, setValue, getValue and isOpen behave the same everywhere.',
    (h) => {
      const s = p.createTimePicker({ defaultValue: '09:00' });
      const state = () =>
        say(h, `open=${String(s.isOpen())} value=${String(s.getValue())}`);
      h.button('open', () => {
        s.open();
        state();
      });
      h.button('toggle', () => {
        s.toggle();
        state();
      });
      h.button('setValue 10:00', () => {
        s.setValue('10:00');
        state();
      });
      h.button('clear', () => {
        s.clear();
        state();
      });
    },
  ),
  'TIME-A13-F10': f(
    'Native form participation (form-associated element)',
    'Constraint flags follow required, min, max and step like a native input.',
    (h) => {
      const o = { required: true, min: '06:00', max: '23:00', step: 15 };
      for (const v of [null, '05:30', '06:10', '07:15'])
        h.button(`Validate ${String(v)}`, () => say(h, p.validityOf(v, o)));
    },
  ),
  'TIME-A13-F11': f(
    'Unified pointer-event handling',
    'One tracker handles mouse, touch and pen with pointer capture and reports pointerType.',
    (h) => {
      for (const type of ['mouse', 'touch', 'pen'])
        h.button(`Drag with ${type}`, () => {
          const t = new p.PointerTracker();
          t.down(
            { pointerType: type, clientX: 0, clientY: 100, pointerId: 1 },
            0,
          );
          const moved = t.move(
            { pointerType: type, clientX: 0, clientY: 160, pointerId: 1 },
            30,
          );
          say(h, {
            moved,
            ...t.up({
              pointerType: type,
              clientX: 0,
              clientY: 160,
              pointerId: 1,
            }),
          });
        });
    },
  ),
  'TIME-A13-F12': f(
    'Touch-optimized layout for coarse pointers',
    'density auto picks the touch layout with a 44px hit size on coarse pointers.',
    (h) => {
      for (const coarse of [false, true])
        h.button(coarse ? 'Coarse pointer' : 'Fine pointer', () =>
          say(h, p.resolveDensity('auto', coarse)),
        );
      h.button('density compact on touch', () =>
        say(h, p.resolveDensity('compact', true)),
      );
    },
  ),
  'TIME-A13-F13': f(
    'Swipe columns with momentum and snapping',
    'A flick travels with momentum and snaps to an item; loop wraps around.',
    (h) => {
      for (const loop of [false, true])
        h.button(`Flick up (loop ${String(loop)})`, () =>
          say(
            h,
            p.settleWheel({
              offset: 0,
              velocity: -1,
              itemHeight: 32,
              count: 24,
              loop,
            }),
          ),
        );
      h.button('Slow drag', () =>
        say(
          h,
          p.settleWheel({ offset: 50, velocity: 0, itemHeight: 32, count: 24 }),
        ),
      );
    },
  ),
  'TIME-A13-F14': f(
    'Mobile virtual keyboard and native fallback',
    'useNative decides when to use the native input; the keyboard inset moves the popup.',
    (h) => {
      for (const mode of ['never', 'mobile', 'always'] as const)
        h.button(`useNative ${mode} on mobile`, () =>
          say(
            h,
            p.shouldUseNative(mode, { mobile: true, supportsTimeInput: true }),
          ),
        );
      h.button('Keyboard inset', () => say(h, p.keyboardInset(800, 500)));
      h.button('Keyboard attributes', () =>
        say(h, p.keyboardAttributes('h23')),
      );
    },
  ),
  'TIME-A13-F15': f(
    'SSR markup with hydration-safe output',
    'Ids come from a seeded generator, so server and client ids match.',
    (h) => {
      const server = p.createTimeIdGenerator('time');
      const client = p.createTimeIdGenerator('time');
      h.button('Generate ids', () =>
        say(h, { server: [server(), server()], client: [client(), client()] }),
      );
      h.button('Is server', () => say(h, String(p.isTimeServer())));
    },
  ),
  'TIME-A13-F16': f(
    'Locale and hour-cycle determinism across server and client',
    'Formatting uses a fixed zone, so server and client output are identical.',
    (h) => {
      for (const locale of ['en-US', 'de-DE', 'ja-JP'])
        h.button(locale, () =>
          say(
            h,
            `${locale}: ${p.deterministicFormat(870, { locale, hourCycle: locale === 'en-US' ? 'h12' : 'h23' })}`,
          ),
        );
    },
  ),
  'TIME-A13-F17': f(
    'Client-only popup and portal under SSR',
    'The popup mounts only on the client; portal and strategy choose where it goes.',
    (h) => {
      h.button('Server render', () =>
        say(h, p.resolvePortal('body', 'fixed', true)),
      );
      h.button('Client, body portal', () =>
        say(h, p.resolvePortal('body', 'fixed')),
      );
      h.button('Client, host element', () =>
        say(h, p.resolvePortal({ id: 'overlay-root' }, 'absolute')),
      );
    },
  ),
  'TIME-A13-F18': f(
    'Styling through Shadow DOM parts and CSS custom properties',
    'Parts are exposed for ::part() styling; unstyled removes them.',
    (h) => {
      h.button('Parts', () => say(h, p.unstyledParts(false)));
      h.button('Unstyled', () => say(h, p.unstyledParts(true)));
    },
  ),
  'TIME-A13-F19': f(
    'Headless core state machine for custom renderers',
    'getInputProps, getSegmentProps and getCellProps give a renderer everything it needs.',
    (h) => {
      const s = p.createTimePicker({ defaultValue: '09:30' });
      s.subscribe((state) => h.log(`state ${JSON.stringify(state)}`));
      h.button('getInputProps', () => say(h, s.getInputProps()));
      h.button('getSegmentProps(hour)', () =>
        say(h, s.getSegmentProps('hour')),
      );
      h.button('getCellProps(09:30)', () => say(h, s.getCellProps('09:30')));
      h.button('dispatch select 10:00', () =>
        s.dispatch({ type: 'select', value: '10:00' }),
      );
    },
  ),
  'TIME-A13-F20': f(
    'Evergreen browser support matrix with feature detection',
    'getEnvironmentSupport reports each feature and the fallback used when it is missing.',
    (h) => {
      h.button('This environment', () => say(h, p.getEnvironmentSupport()));
      h.button('Minimal environment', () =>
        say(h, p.getEnvironmentSupport({})),
      );
    },
  ),
  'TIME-A13-F21': f(
    'Tree-shakable ESM packages and per-adapter bundle size',
    'Each subpath has sideEffects false except the element, and lists its framework peer.',
    (h) => {
      h.button('Package exports', () => say(h, p.timePackageExports));
      h.button('Entries with side effects', () =>
        say(
          h,
          Object.entries(p.timePackageExports)
            .filter(([, v]) => v.sideEffects)
            .map(([k]) => k),
        ),
      );
    },
  ),
};
