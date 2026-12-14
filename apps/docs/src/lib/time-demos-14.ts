import { inForm, type Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const now = () => 1710496800000; // 2024-03-15 10:00 UTC
const time = (extra: Record<string, unknown> = {}) => ({
  mode: 'time',
  valueType: 'plain-time',
  hourCycle: 'h23',
  format: 'HH:mm',
  defaultValue: '10:30',
  now,
  ...extra,
});
const log = (h: Harness, ...names: string[]) => {
  for (const name of names)
    h.el.addEventListener(`war-${name}`, (e) => {
      h.log(`${name} ${JSON.stringify((e as CustomEvent).detail)}`);
    });
};
const options = (h: Harness, prop: string, values: readonly unknown[]) => {
  for (const value of values)
    h.button(`${prop} = ${String(value)}`, () => {
      (h.el as unknown as Record<string, unknown>)[prop] = value;
      h.log(`${prop} = ${String(value)}`);
    });
};

export const timeDemos14: Record<string, Feature> = {
  'TIME-A11-F03': {
    title: 'Native constraint validation (required, min, max, step)',
    behaviour:
      'Constraints feed checkValidity() and reportValidity() just like native inputs.',
    props: time({
      required: true,
      minTime: '09:00',
      maxTime: '17:00',
      defaultValue: undefined,
      name: 'start',
      inputMode: 'freeText',
    }),
    setup: (h) => {
      inForm(h);
      h.button('checkValidity()', () => h.log(String(h.el.checkValidity())));
      h.button('Set 08:00', () => h.el.setTime('08:00'));
      h.button('Set 10:00', () => h.el.setTime('10:00'));
      h.button('getErrors()', () => h.log(JSON.stringify(h.el.getErrors())));
    },
  },
  'TIME-A11-F04': {
    title: 'Disabled and readonly inheritance from fieldset and form',
    behaviour:
      'A disabled fieldset disables the picker; effectiveDisabled reports the result.',
    props: time({ name: 'start' }),
    setup: (h) => {
      const set = h.doc.createElement('fieldset');
      h.el.before(set);
      set.append(h.el);
      h.button('Disable fieldset', () => {
        set.disabled = true;
        h.el.formDisabledCallback(true);
        h.log(`effectiveDisabled = ${String(h.el.effectiveDisabled)}`);
      });
      h.button('Enable fieldset', () => {
        set.disabled = false;
        h.el.formDisabledCallback(false);
        h.log(`effectiveDisabled = ${String(h.el.effectiveDisabled)}`);
      });
    },
  },
  'TIME-A11-F06': {
    title: 'Reactive form adapter contract',
    behaviour:
      'writeValue, registerOnChange, registerOnTouched and setDisabledState let a form library drive the picker.',
    props: time({ inputMode: 'freeText' }),
    setup: (h) => {
      h.el.registerOnChange((v) => h.log(`onChange ${JSON.stringify(v)}`));
      h.el.registerOnTouched(() => h.log('onTouched'));
      h.button('writeValue(14:00)', () => h.el.writeValue('14:00'));
      h.button('setDisabledState(true)', () => h.el.setDisabledState(true));
      h.button('setDisabledState(false)', () => h.el.setDisabledState(false));
      h.button('User picks 09:15', () => h.el.setTime('09:15'));
    },
  },
  'TIME-A11-F07': {
    title: 'Validation library adapters and error mapping',
    behaviour:
      'mapErrors turns error objects into the messages your validation library expects.',
    props: time({
      minTime: '09:00',
      maxTime: '17:00',
      defaultValue: undefined,
      inputMode: 'freeText',
      mapErrors: (errors: { key: string }[]) =>
        errors.map((e) => `form.time.${e.key}`),
    }),
    setup: (h) => {
      h.button('Set 08:00', () => h.el.setTime('08:00'));
      h.button('Set 10:00', () => h.el.setTime('10:00'));
      h.button('getErrorMessages()', () =>
        h.log(JSON.stringify(h.el.getErrorMessages())),
      );
    },
  },
  'TIME-A11-F08': {
    title: 'Dirty, touched and pristine state reporting',
    behaviour:
      'dirty, touched and pristine track the user; markPristine() and markUntouched() reset them.',
    props: time({ inputMode: 'segments' }),
    setup: (h) => {
      log(h, 'dirty-change', 'touched-change');
      h.button('User picks 09:15', () => h.el.setTime('09:15'));
      h.button('Report state', () =>
        h.log(
          `dirty=${String(h.el.dirty)} touched=${String(h.el.touched)} pristine=${String(h.el.pristine)}`,
        ),
      );
      h.button('markPristine()', () => h.el.markPristine());
      h.button('markUntouched()', () => h.el.markUntouched());
    },
  },
  'TIME-A11-F20': {
    title: 'Async and server-side validation with pending state',
    behaviour:
      'An async check shows a pending state; server errors can be set and clear on the next change.',
    props: time({
      inputMode: 'freeText',
      asyncTimeValidator: (time: string) =>
        new Promise<string | undefined>((resolve) =>
          setTimeout(() => resolve(time === '12:00' ? 'Lunch is booked.' : undefined), 20),
        ),
      asyncDebounce: 0,
    }),
    setup: (h) => {
      log(h, 'validation-pending', 'server-errors-change');
      h.button('Set 12:00', () => h.el.setTime('12:00'));
      h.button('Set 10:00', () => h.el.setTime('10:00'));
      h.button('Server error', () => h.el.setServerErrors(['Room is taken.']));
      h.button('Report pending', () => h.log(`pending=${String(h.el.validationPending)}`));
    },
  },
};
