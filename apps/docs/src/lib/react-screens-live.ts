/** Live React islands for the "React screens" guide, one per component. */
import type React from 'react';

type Create = typeof React.createElement;
type State = typeof React.useState;
// The date picker is published in its own entry, not in the package root.
type Wrappers = typeof import('@warlockcode/warui-react') &
  typeof import('@warlockcode/warui-react/date-picker');
type Demo = (h: Create, useState: State, war: Wrappers) => () => React.ReactNode;

const note = (h: Create, label: string, text: string) =>
  h('output', { 'aria-label': label }, text);

const select: Demo = (h, useState, { WarSelect }) =>
  function SelectDemo() {
    const [model, setModel] = useState('a');
    return h(
      'form',
      null,
      h(WarSelect, {
        name: 'model',
        label: 'Model',
        hint: 'Pick one',
        value: model,
        options: [
          { value: 'a', label: 'Alpha', group: 'Greek' },
          { value: 'b', label: 'Beta', group: 'Greek', disabled: true },
          { value: 'c', label: 'Gamma', group: 'Greek' },
        ],
        onChange: (event) => setModel(String(event.detail.value)),
      }),
      note(h, 'Selected model', `model: ${model}`),
    );
  };

const datePicker: Demo = (h, useState, { WarDatePicker }) =>
  function DatePickerDemo() {
    const [day, setDay] = useState('2026-12-15');
    return h(
      'form',
      null,
      h(WarDatePicker, {
        name: 'day',
        label: 'Date',
        lang: 'es-CO', // the language of the texts, the format and typed input
        min: '2026-12-10',
        max: '2026-12-20',
        value: day,
        onChange: (event) => setDay(event.detail.value),
      }),
      note(h, 'Selected date', `day: ${day}`),
    );
  };

const barChart: Demo = (h, useState, { WarBarChart }) =>
  function BarChartDemo() {
    const [stacked, setStacked] = useState(false);
    return h(
      'div',
      null,
      h(
        'button',
        { type: 'button', onClick: () => setStacked((v) => !v) },
        stacked ? 'Group the bars' : 'Stack the bars',
      ),
      h(WarBarChart, {
        label: 'Bias by month',
        data: [
          { month: 'Jan', a: 4, b: -2 },
          { month: 'Feb', a: -3, b: 5 },
          { month: 'Mar', a: 6, b: 1 },
        ],
        series: [
          { key: 'a', label: 'Bias A' },
          { key: 'b', label: 'Bias B' },
        ],
        categoryKey: 'month',
        layout: stacked ? 'stacked' : 'grouped',
        valueFormatter: (value: number) => `${value} %`,
        tableToggle: true,
      }),
    );
  };

const drawer: Demo = (h, useState, { WarDrawer }) =>
  function DrawerDemo() {
    const [open, setOpen] = useState(false);
    return h(
      'div',
      null,
      h('button', { type: 'button', onClick: () => setOpen(true) }, 'Open menu'),
      h(
        WarDrawer,
        {
          placement: 'left',
          heading: 'Menu',
          open,
          onOpenChange: (event) => setOpen(event.detail.open),
        },
        h('a', { href: '#react-screens-drawer' }, 'Reports'),
      ),
      note(h, 'Drawer state', open ? 'open' : 'closed'),
    );
  };

const tooltip: Demo = (h, useState, { WarTooltip }) =>
  function TooltipDemo() {
    const [dialog, setDialog] = useState<HTMLDialogElement | null>(null);
    return h(
      'div',
      null,
      h('button', { type: 'button', onClick: () => dialog?.showModal() }, 'Open dialog'),
      h(
        'dialog',
        { ref: setDialog, 'aria-label': 'Estimate' },
        h(
          WarTooltip,
          { content: 'Recalculates the estimate' },
          h('button', { type: 'button' }, 'Recalculate'),
        ),
        h('form', { method: 'dialog' }, h('button', null, 'Close')),
      ),
    );
  };

type Item = import('@warlockcode/warui-react').WarFileUploaderProps['items'];

const fileUploader: Demo = (h, useState, { WarFileUploader }) =>
  function FileUploaderDemo() {
    const [items, setItems] = useState<NonNullable<Item>>([]);
    const patch = (id: string, change: Partial<NonNullable<Item>[number]>) =>
      setItems((all) => all.map((i) => (i.id === id ? { ...i, ...change } : i)));
    // Timers stand in for the request and for the server check: nothing leaves the page.
    const send = (file: File) => {
      const id = file.name;
      setItems([{ id, name: file.name, size: file.size, status: 'uploading', progress: 40 }]);
      setTimeout(() => patch(id, { status: 'verifying', statusText: 'Checking the file' }), 800);
      setTimeout(() => patch(id, { status: 'done', statusText: undefined }), 2400);
    };
    return h(WarFileUploader, {
      label: 'Video',
      items,
      onFilesAdd: (event) => event.detail.files.forEach(send),
      onFileRemove: (event) =>
        setItems((all) => all.filter((i) => i.id !== event.detail.id)),
    });
  };

const demos: Record<string, Demo> = {
  select,
  'date-picker': datePicker,
  'bar-chart': barChart,
  drawer,
  tooltip,
  'file-uploader': fileUploader,
};

/** Renders each `[data-react-demo]` element of the page with React. */
export async function mountReactScreens(page: ParentNode): Promise<void> {
  const [root, picker, { createElement, useState }, { createRoot }] = await Promise.all([
    import('@warlockcode/warui-react'),
    import('@warlockcode/warui-react/date-picker'),
    import('react'),
    import('react-dom/client'),
  ]);
  const war = { ...root, ...picker };
  for (const host of page.querySelectorAll<HTMLElement>('[data-react-demo]')) {
    const demo = demos[host.dataset.reactDemo ?? ''];
    if (demo) createRoot(host).render(createElement(demo(createElement, useState, war)));
  }
}
