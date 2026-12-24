import type { WarForm } from '@warlockcode/warui';
import type { WarFieldState } from '@warlockcode/warui/components/form/field-controller';
import type { Example } from '../../lib/examples.js';
import { demoSources, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `<div data-rating role="radiogroup" aria-label="Rating"></div>
<div><button type="button" role="switch" data-toggle>Alerts</button></div>`;

const example: Example = {
  featureId: 'FORM-A02-F11',
  title: 'Custom components',
  description:
    'WarFieldController (createFieldBinding outside Lit, useWarField in React) gives a component name, value, onChange, onBlur and ref, plus the dirty, touched and error of its path. The component knows nothing about war-form.',
  expectedBehavior:
    'Stars and switch write the form; leaving them marks them touched; Reset and setValue move them.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'state',
      label: 'Show fieldState',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "const rating = createFieldBinding(form, 'rating', draw, { defaultValue: 2 });\nfunction draw() {\n  const { field, fieldState } = rating.get();\n  // field.value, field.onChange(4), field.onBlur(), field.ref(element)\n}",
  ),
  async render(target, values) {
    const { createFieldBinding } =
      await import('@warlockcode/warui/components/form/field-controller');
    const states: Record<string, WarFieldState> = {};
    let print = (_form: WarForm) => {};
    await renderFormDemo(target, {
      fields,
      actions: {
        Reset: (form) => form.reset(),
        'Set rating 4': (form) => form.setValue('rating', 4),
      },
      panel: (form) => ({
        values: form.getValues(),
        ...(values['state'] !== false && { fieldState: states }),
      }),
      setup: (form) => {
        print = (at) => {
          target.querySelector('pre')!.textContent = JSON.stringify(
            {
              values: at.getValues(),
              ...(values['state'] !== false && { fieldState: states }),
            },
            null,
            2,
          );
        };
        const document = form.ownerDocument;
        const group = form.querySelector<HTMLElement>('[data-rating]')!;
        const stars = [1, 2, 3, 4, 5].map((value) => {
          const star = document.createElement('button');
          star.type = 'button';
          star.setAttribute('role', 'radio');
          star.setAttribute('aria-label', `${value} of 5`);
          group.append(star);
          return star;
        });
        const rating = createFieldBinding(form, 'rating', () => drawRating(), {
          defaultValue: 2,
        });
        const drawRating = () => {
          const { field, fieldState } = rating.get();
          states['rating'] = fieldState;
          stars.forEach((star, index) => {
            const isChecked = index + 1 === field.value;
            star.textContent =
              index < Number(field.value) ? '\u2605' : '\u2606';
            star.setAttribute('aria-checked', String(isChecked));
            star.tabIndex = isChecked ? 0 : -1;
          });
          print(form);
        };
        stars.forEach((star, index) => {
          star.addEventListener('click', () =>
            rating.get().field.onChange(index + 1),
          );
          star.addEventListener('keydown', (event) => {
            const step = {
              ArrowRight: 1,
              ArrowDown: 1,
              ArrowLeft: -1,
              ArrowUp: -1,
            }[event.key];
            if (!step) return;
            event.preventDefault();
            const next = (index + step + 5) % 5;
            stars[next]!.focus();
            rating.get().field.onChange(next + 1);
          });
        });
        group.addEventListener('focusout', (event) => {
          if (!group.contains(event.relatedTarget as Node | null))
            rating.get().field.onBlur();
        });
        rating.get().field.ref(stars[0]);
        const toggle = form.querySelector<HTMLElement>('[data-toggle]')!;
        const alerts = createFieldBinding(form, 'alerts', () => drawToggle(), {
          defaultValue: false,
        });
        const drawToggle = () => {
          const { field, fieldState } = alerts.get();
          states['alerts'] = fieldState;
          toggle.setAttribute('aria-checked', String(field.value === true));
          toggle.textContent = `Alerts ${field.value === true ? 'on' : 'off'}`;
          print(form);
        };
        toggle.addEventListener('click', () =>
          alerts.get().field.onChange(alerts.get().field.value !== true),
        );
        toggle.addEventListener('blur', () => alerts.get().field.onBlur());
        alerts.get().field.ref(toggle);
        drawRating();
        drawToggle();
      },
    });
  },
};

export default example;
