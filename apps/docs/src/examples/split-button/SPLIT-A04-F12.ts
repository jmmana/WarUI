import { warSplitButtonFeature } from '../../lib/split-button-feature.js';

export default warSplitButtonFeature(
  'SPLIT-A04-F12',
  'Headless split-button state & menu controller (createSplitButtonController)',
  'createSplitButtonController drives your own markup.',
  {
    setup: async ({ d, stage, log, el }) => {
      const { createSplitButtonController } =
        await import('@warlockcode/warui');
      d.remove();
      const host = el('div', '', { 'data-demo': '' });
      stage.append(host);
      const controller = createSplitButtonController({
        label: 'Save',
        items: [
          { id: 'a', label: 'Publish' },
          { id: 'b', label: 'Discard' },
        ],
        onSelect: (item) => log(`selected ${item.label}`),
        onPrimary: () => log('primary'),
      });
      const draw = () => {
        const primary = el('button', 'Save', { type: 'button' });
        primary.addEventListener('click', controller.getPrimaryProps().onClick);
        const props = controller.getTriggerProps();
        const trigger = el('button', '▾', {
          type: 'button',
          'aria-haspopup': 'menu',
          'aria-expanded': String(props['aria-expanded']),
          'aria-label': props['aria-label'],
        });
        trigger.addEventListener('click', props.onClick);
        host.replaceChildren(primary, trigger);
        if (controller.getState().open)
          ['Publish', 'Discard'].forEach((label, index) => {
            const item = el(
              'button',
              `${controller.getState().active === index ? '> ' : ''}${label}`,
              { type: 'button', role: 'menuitem' },
            );
            item.addEventListener(
              'click',
              controller.getItemProps(index).onClick,
            );
            host.append(item);
          });
      };
      controller.subscribe(draw);
      host.addEventListener('keydown', (event) => {
        if (controller.onKeyDown(event.key)) event.preventDefault();
      });
      draw();
    },
    code: "const { createSplitButtonController } = await import('@warlockcode/warui');\nd.remove();\nconst host = el('div', '', { 'data-demo': '' });\nstage.append(host);\nconst controller = createSplitButtonController({ label: 'Save', items: [{ id: 'a', label: 'Publish' }, { id: 'b', label: 'Discard' }], onSelect: (item) => log(`selected ${item.label}`), onPrimary: () => log('primary') });\nconst draw = () => {\n  const primary = el('button', 'Save', { type: 'button' });\n  primary.addEventListener('click', controller.getPrimaryProps().onClick);\n  const props = controller.getTriggerProps();\n  const trigger = el('button', '▾', { type: 'button', 'aria-haspopup': 'menu', 'aria-expanded': String(props['aria-expanded']), 'aria-label': props['aria-label'] });\n  trigger.addEventListener('click', props.onClick);\n  host.replaceChildren(primary, trigger);\n  if (controller.getState().open)\n    ['Publish', 'Discard'].forEach((label, index) => {\n      const item = el('button', `${controller.getState().active === index ? '> ' : ''}${label}`, { type: 'button', role: 'menuitem' });\n      item.addEventListener('click', controller.getItemProps(index).onClick);\n      host.append(item);\n    });\n};\ncontroller.subscribe(draw);\nhost.addEventListener('keydown', (event) => { if (controller.onKeyDown(event.key)) event.preventDefault(); });\ndraw();",
  },
);
