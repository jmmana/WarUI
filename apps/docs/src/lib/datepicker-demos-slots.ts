import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';
import type { WarDateTimePickerCalendarContext } from '@warlockcode/warui';

const slotted = (h: Harness, slot: string): HTMLElement => {
  const box = h.doc.createElement('div');
  box.slot = slot;
  return box;
};

const button = (
  h: Harness,
  label: string,
  action: () => void,
): HTMLButtonElement => {
  const b = h.doc.createElement('button');
  b.type = 'button';
  b.textContent = label;
  b.addEventListener('click', action);
  return b;
};

const onContext = (
  h: Harness,
  update: (context: WarDateTimePickerCalendarContext) => void,
) => {
  h.el.addEventListener('war-calendar-update', (e) => {
    update((e as CustomEvent<WarDateTimePickerCalendarContext>).detail);
  });
};

const header = (h: Harness) => {
  const box = slotted(h, 'header');
  onContext(h, (c) => {
    box.textContent = `Viewing ${c.viewDate.slice(0, 7)} · selected ${String(c.value ?? 'nothing')}`;
  });
  h.el.append(box);
  h.el.requestUpdate();
};

export const slotDemos: Record<string, Feature> = {
  'DATE-A10-F17': {
    title: 'Custom header slot',
    behaviour:
      'The header slot shows the month and selection and follows both; the arrows stay.',
    setup: header,
  },
  'DATE-A10-F18': {
    title: 'Custom navigation slot',
    behaviour:
      'Own previous, next and January buttons replace the arrows and stop at min and max.',
    props: { min: '2024-01-01', max: '2024-06-30' },
    setup: (h) => {
      const box = slotted(h, 'navigation');
      let context = () => h.el.getCalendarContext();
      const previous = button(h, 'Earlier', () => {
        context().previous();
      });
      const next = button(h, 'Later', () => {
        context().next();
      });
      box.append(
        previous,
        button(h, 'January', () => {
          context().goTo(2024, 1);
        }),
        next,
      );
      onContext(h, (c) => {
        previous.disabled = !c.canPrevious;
        next.disabled = !c.canNext;
      });
      h.el.append(box);
      h.el.requestUpdate();
    },
  },
  'DATE-A10-F19': {
    title: 'Custom footer slot',
    behaviour:
      'Footer buttons pick a day, clear or report a disabled day as refused.',
    props: { disabledDates: ['2024-03-20'] },
    setup: (h) => {
      const box = slotted(h, 'footer');
      const pick = (day: string) => () => {
        h.log(
          `${day} ${h.el.getCalendarContext().setValue(day) ? 'selected' : 'refused'}`,
        );
      };
      box.append(
        button(h, 'March 18', pick('2024-03-18')),
        button(h, 'March 20', pick('2024-03-20')),
        button(h, 'Reset', () => {
          h.el.getCalendarContext().clear();
        }),
      );
      h.el.append(box);
      h.el.requestUpdate();
    },
  },
  'DATE-A22-F17': {
    title: 'Header and navigation slot overrides',
    behaviour:
      'A header above and own navigation in place of the arrows, using only public methods.',
    setup: (h) => {
      header(h);
      const box = slotted(h, 'navigation');
      box.append(
        button(h, 'Back', () => {
          h.el.navigate('previous');
        }),
        button(h, 'Forward', () => {
          h.el.navigate('next');
        }),
      );
      h.el.append(box);
    },
  },
};
