import type { Framework } from '../../lib/examples.js';
import { warSpeedDialExample } from '../../lib/speed-dial-example.js';
import { speedDialSnippet } from '../../lib/speed-dial-a09.js';

const FRAMEWORKS: [Framework, string][] = [
  ['html', 'HTML'],
  ['react', 'React'],
  ['angular', 'Angular'],
  ['vue', 'Vue'],
  ['blazor', 'Blazor'],
];
const CHOICES: Record<string, string[]> = {
  dialDirection: ['up', 'down', 'left', 'right'],
  trigger: ['click', 'hover', 'click hover'],
  color: ['primary', 'secondary', 'surface', 'tonal'],
  size: ['sm', 'md', 'lg'],
};

export default warSpeedDialExample(
  'SPEE-A09-F09',
  'Interactive playground & multi-framework code generator',
  'Tune the dial and copy matching code for five frameworks; props left at their default are omitted.',
  {
    setup: async ({ d, stage, el, doc }) => {
      const props: Record<string, string | boolean> = {
        staticLabels: true,
        backdrop: false,
      };
      let frame = 0;
      const code = el('pre');
      code.setAttribute('role', 'tabpanel');
      code.tabIndex = 0;
      const status = el('span');
      status.setAttribute('role', 'status');
      const apply = () => {
        d.dialDirection = (props['dialDirection'] ?? 'up') as never;
        d.trigger = String(props['trigger'] ?? 'click');
        d.color = (props['color'] ?? 'primary') as never;
        d.size = (props['size'] ?? 'md') as never;
        d.staticLabels = props['staticLabels'] === true;
        d.backdrop = props['backdrop'] === true;
        code.textContent = speedDialSnippet(FRAMEWORKS[frame]![0], {
          ...props,
          label: 'Create',
        } as never);
      };
      const controls = el('div');
      controls.style.cssText = 'display:flex;flex-wrap:wrap;gap:.5rem';
      for (const [name, options] of Object.entries(CHOICES)) {
        const label = el('label', `${name} `);
        const select = el('select') as HTMLSelectElement;
        for (const option of options) select.append(el('option', option));
        select.value = options[name === 'size' ? 1 : 0]!;
        select.addEventListener('change', () => {
          props[name] = select.value;
          apply();
        });
        label.append(select);
        controls.append(label);
      }
      for (const name of ['staticLabels', 'backdrop']) {
        const label = el('label', `${name} `);
        const box = el('input', '', { type: 'checkbox' }) as HTMLInputElement;
        box.checked = props[name] === true;
        box.addEventListener('change', () => {
          props[name] = box.checked;
          apply();
        });
        label.prepend(box);
        controls.append(label);
      }
      const list = el('div');
      list.setAttribute('role', 'tablist');
      list.setAttribute('aria-label', 'Framework');
      const tabs: HTMLButtonElement[] = [];
      const select = (index: number) => {
        frame = index;
        tabs.forEach((tab, i) => {
          tab.setAttribute('aria-selected', String(i === index));
          tab.tabIndex = i === index ? 0 : -1;
        });
        code.setAttribute('aria-label', FRAMEWORKS[index]![1]);
        apply();
      };
      FRAMEWORKS.forEach(([, label], index) => {
        const tab = el('button', label, {
          type: 'button',
          role: 'tab',
        }) as HTMLButtonElement;
        tab.addEventListener('click', () => select(index));
        tab.addEventListener('keydown', (event) => {
          const step =
            event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
          if (!step) return;
          const next = (index + step + FRAMEWORKS.length) % FRAMEWORKS.length;
          select(next);
          tabs[next]!.focus();
        });
        tabs.push(tab);
        list.append(tab);
      });
      const copy = el('button', 'Copy code', { type: 'button' });
      copy.addEventListener('click', () => {
        void (
          doc.defaultView?.navigator.clipboard?.writeText(
            code.textContent ?? '',
          ) ?? Promise.reject(new Error('no clipboard'))
        )
          .then(() => (status.textContent = 'Code copied'))
          .catch(
            () =>
              (status.textContent =
                'Copy is not available here; select the code and copy it'),
          );
      });
      stage.append(controls, list, code, copy, status);
      select(0);
    },
    code: '<war-speed-dial dial-direction="left" trigger="click hover" static-labels="false"></war-speed-dial>',
  },
);
