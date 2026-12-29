/** Live examples of the event catalogue (DATE-A25). */
import type { WarDateTimePickerEvent } from '@warlockcode/warui';
import { choose, createDemo, formatEvent, handleCall, handleLog, onOff, type Demo } from './datetime-demos-catalogue-kit.js';
import { methodDemos } from './datetime-demos-catalogue-methods.js';
import type { Example } from './examples.js';
import { apiDemos } from './datetime-demos-api.js';
import { featureExample } from './datetime-feature.js';

const eventDemos: Record<string, Demo> = {
  F01: {
    title: 'change: committed value changes',
    behaviour: 'Picking another day adds one change line with the old and new value; picking the same day adds none.',
    controls: [choose('mode', 'Mode', ['date', 'datetime', 'time']), onOff('previous', 'Show previousValue', true)],
    props: (v) => ({ mode: v.mode, ...(v.mode !== 'date' && { format: undefined, defaultValue: '2025-03-14T09:30' }) }),
    setup: (h, v) => {
      handleLog(h, ['change'], (e) => formatEvent(v.previous ? e : ({ ...e, previousValue: undefined } as WarDateTimePickerEvent)));
      h.button('Clear event log', () => h.state.nextElementSibling?.replaceChildren());
    },
    types: ['change'],
  },
  F02: {
    title: 'input vs change',
    behaviour: 'Typing adds input lines with parsedValue null until the date is complete; change appears at the commit.',
    controls: [choose('entryMode', 'Input style', ['free', 'segments']), choose('commit', 'Commit on', ['complete', 'blur', 'enter']), choose('shape', 'Format', ['ISO', 'locale short'])],
    props: (v) => ({ format: v.shape === 'ISO' ? 'yyyy-MM-dd' : undefined, entryMode: v.entryMode === 'segments' ? 'segments' : undefined, strictFormat: true, commitTriggers: [v.commit], defaultValue: undefined }),
    types: ['input', 'change'],
  },
  F03: {
    title: 'accept: explicit confirmation',
    behaviour: 'OK, Enter or a day that closes the popup raise accept; Cancel does not. The counter stands for your query.',
    controls: [onOff('closeOnSelect', 'closeOnSelect', true), onOff('confirm', 'Show action bar')],
    props: (v) => ({ closeOnSelect: v.closeOnSelect, commitMode: v.confirm ? 'confirm' : 'immediate' }),
    setup: (h) => {
      let queries = 0;
      const note = h.note('Queries', '0');
      h.el.addEventListener('war-picker-accept', () => (note.textContent = `Queries: ${++queries}`));
    },
    types: ['change', 'accept'],
  },
  F04: {
    title: 'open and close with reasons',
    behaviour: 'The line says why it opened and closed. An inline picker raises neither.',
    controls: [choose('display', 'Popup mode', ['dropdown', 'modal', 'inline']), onOff('closeOnSelect', 'closeOnSelect', true)],
    props: (v) => ({ display: v.display === 'inline' ? 'inline' : 'popup', modalPopup: v.display === 'modal', closeOnSelect: v.closeOnSelect }),
    types: ['open', 'close'],
  },
  F05: {
    title: 'focus and blur of the whole picker',
    behaviour: 'One focus on entry and one blur on exit; moving inside says nothing. The field is marked touched on blur.',
    controls: [choose('entryMode', 'Input style', ['free', 'segments']), choose('popup', 'Popup mode', ['dropdown', 'modal']), onOff('debug', 'Show internal focus moves')],
    props: (v) => ({ entryMode: v.entryMode === 'segments' ? 'segments' : undefined, modalPopup: v.popup === 'modal' }),
    setup: (h, v) => {
      if (v.debug) h.el.addEventListener('focusin', (e) => h.log(`debug: focus moved to ${(e.composedPath()[0] as Element).getAttribute('part') ?? 'cell'}`));
      const note = h.note('Touched', 'no');
      h.el.addEventListener('war-picker-blur', () => (note.textContent = 'Touched: yes'));
    },
    types: ['focus', 'blur'],
  },
  F06: {
    title: 'viewChange',
    behaviour: 'The header label follows the view. Press the month title, then choose a month.',
    controls: [choose('minView', 'Smallest view', ['day', 'month', 'year']), choose('maxView', 'Largest view', ['decade', 'year', 'month'])],
    props: (v) => ({ display: 'inline', minView: v.minView, maxView: v.maxView }),
    setup: (h) => {
      const note = h.note('Header', 'day');
      h.el.addEventListener('war-picker-view-change', (e) => (note.textContent = `Header: ${(e as CustomEvent<{ view: string }>).detail.view}`));
    },
    types: ['viewChange'],
  },
  F07: {
    title: 'monthNavigate',
    behaviour: 'Each step to another month adds one line with every day drawn; a simulated loader answers later.',
    controls: [choose('monthsShown', 'Months shown', ['1', '2', '3']), choose('latency', 'Latency (ms)', ['0', '300', '1500']), onOff('overlay', 'Show visibleRange')],
    props: (v) => ({ display: 'inline', monthsShown: Number(v.monthsShown) }),
    setup: (h, v) => {
      h.el.addEventListener('war-picker-month-navigate', (e) => {
        const { month, visibleRange } = (e as CustomEvent<{ month: string; visibleRange: { start: string; end: string } }>).detail;
        if (v.overlay) h.log(`visible ${visibleRange.start} .. ${visibleRange.end}`);
        setTimeout(() => h.log(`slots loaded for ${month}`), Number(v.latency));
      });
    },
    types: ['monthNavigate'],
  },
  F08: {
    title: 'error transitions',
    behaviour: 'A line appears only when the error code changes; a valid date clears the message.',
    controls: [onOff('required', 'Required', true), onOff('weekends', 'Disable weekends', true), choose('window', 'Window (days)', ['30', '7', '365'])],
    props: (v) => ({
      display: 'inline', required: v.required, disabledDaysOfWeek: v.weekends ? [0, 6] : [], min: '2025-03-01',
      max: new Date(Date.UTC(2025, 2, 1 + Number(v.window))).toISOString().slice(0, 10),
    }),
    setup: (h) => {
      const note = h.note('Message', 'none');
      h.el.addEventListener('war-picker-error', (e) => (note.textContent = `Message: ${(e as CustomEvent<{ error: string | null }>).detail.error ?? 'none'}`));
    },
    types: ['error'],
  },
  F09: {
    title: 'rangeProgress',
    behaviour: 'The helper line says which end to pick next; change appears only for a complete range.',
    controls: [onOff('hover', 'Emit hover previews'), onOff('single', 'Allow single-day range', true), choose('reverse', 'End before start', ['swap', 'restart', 'reject'])],
    props: (v) => ({ minRangeDays: v.single ? undefined : 2, reversePolicy: v.reverse, display: 'inline', selection: 'range', monthsShown: 2, defaultValue: undefined, rangeHoverEvents: v.hover }),
    setup: (h) => {
      const note = h.note('Next', 'start');
      h.el.addEventListener('war-picker-range-progress', (e) => (note.textContent = `Next: ${(e as CustomEvent<{ nextEndpoint: string }>).detail.nextEndpoint}`));
    },
    types: ['rangeProgress', 'change'],
  },
  F10: {
    title: 'one payload shape',
    behaviour: 'Every line has type, source, reason, timestamp, instance id and the native event.',
    controls: [choose('filter', 'Source', ['all', 'pointer', 'keyboard', 'touch', 'api', 'prop', 'system']), onOff('native', 'Show nativeEvent')],
    setup: (h, v) => {
      h.el.onPickerEvent = (e) => {
        if (v.filter === 'all' || v.filter === e.source)
          h.log(`${e.source} | ${e.type} ${e.reason} #${e.instanceId} @${e.timestamp}${v.native ? ` ${e.nativeEvent?.type ?? 'null'}` : ''}`);
      };
      handleCall(h, 'Set via API', () => h.el.setValue('2025-03-20'));
    },
  },
  F11: {
    title: 'values set by the app',
    behaviour: 'Loading data logs nothing and leaves the flag clear unless emitOnPropChange is on; errors are always told.',
    controls: [onOff('emit', 'emitOnPropChange')],
    props: (v) => ({ defaultValue: undefined, value: '2025-03-14', min: '2025-03-01', emitOnPropChange: v.emit }),
    setup: (h) => {
      const note = h.note('Unsaved changes', 'no');
      h.el.addEventListener('war-picker-change', () => (note.textContent = 'Unsaved changes: yes'));
      h.button('Load from server', () => (h.el.value = '2025-03-21'));
      h.button('Set an invalid date', () => (h.el.value = '2025-02-01'));
    },
    types: ['change', 'input', 'accept', 'error'],
  },
  F12: {
    title: 'openPopup() and closePopup()',
    behaviour: 'Both resolve after the event. Close (discard) gives back the value the popup opened with.',
    controls: [onOff('focus', 'Move focus into popup'), choose('popup', 'Popup mode', ['dropdown', 'modal'])],
    props: (v) => ({ closeOnSelect: false, modalPopup: v.popup === 'modal' }),
    setup: (h, v) => {
      handleCall(h, 'Open', () => h.el.openPopup({ focus: !!v.focus }));
      handleCall(h, 'Close (commit)', () => h.el.closePopup());
      handleCall(h, 'Close (discard)', () => h.el.closePopup({ commit: false }));
      handleCall(h, 'isOpen()', () => h.el.isOpen());
    },
    types: ['beforeOpen', 'open', 'change', 'accept', 'beforeClose', 'close'],
  },
};

/** The catalogue example of a row; rows that had a simpler example keep it above, with its buttons and log. */
export function createCatalogueExample(featureId: string): Example {
  const row = featureId.slice(-3);
  const fresh = createDemo(featureId, (eventDemos[row] ?? methodDemos[row])!);
  const earlier = apiDemos[featureId];
  if (!earlier) return fresh;
  const classic = featureExample(featureId, earlier);
  return {
    ...fresh,
    api: [...classic.api, ...fresh.api],
    async render(target, values) {
      const first = target.ownerDocument.createElement('div');
      const second = target.ownerDocument.createElement('div');
      target.append(first, second);
      await classic.render(first, values);
      await fresh.render(second, values);
    },
  };
}
