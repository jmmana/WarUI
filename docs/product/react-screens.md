# React screens: forms, charts, upload, editor and theme

The React components from `@warlockcode/warui-react` that a typical back-office
screen needs, with no custom CSS. Import the tokens once, and Spanish texts
before the first render when the app needs them.

```tsx
import '@warlockcode/warui-themes/tokens.css';
import '@warlockcode/warui/locales/es';
```

## Theme: dark by default, light under `data-theme="light"`

```tsx
import '@warlockcode/warui-themes/tokens.css';
import '@warlockcode/warui-themes/bridge.css';

document.documentElement.dataset.theme = 'light'; // remove it to return to dark
```

Surfaces: `--war-color-surface-canvas`, `-sunken`, `-raised` and `-overlay`.
Series: `--war-color-series-1` to `-8`; the charts use them through the bridge.

## Select and date field in a form

`WarDatePicker` comes from its own entry.

```tsx
import { WarSelect } from '@warlockcode/warui-react';
import { WarDatePicker } from '@warlockcode/warui-react/date-picker';

<form>
  <WarSelect
    name="model"
    label="Model"
    hint="Pick one"
    error={error}
    invalid={Boolean(error)}
    options={[
      { value: 'a', label: 'Alpha', group: 'Greek' },
      { value: 'b', label: 'Beta', group: 'Greek', disabled: true },
    ]}
    onChange={(event) => setModel(event.detail.value)}
  />
  <WarDatePicker
    name="day"
    label="Date"
    locale="es-CO"
    min="2026-12-10"
    max="2026-12-20"
    value={day}
    onChange={(event) => setDay(event.detail.value)} // "2026-12-15"
  />
</form>
```

## Bar chart with negative values and its data table

```tsx
<WarBarChart
  label="Bias by month"
  data={rows}
  series={[{ key: 'a', label: 'Bias A' }, { key: 'b', label: 'Bias B' }]}
  categoryKey="month"
  layout="grouped" // or "stacked"
  valueFormatter={(value) => `${value} %`}
  tableToggle // a button that shows the data table
/>
```

## Drawer

`placement` is `left`, `right`, `top` or `bottom`. Focus returns to the control
that opened it.

```tsx
<WarDrawer
  placement="left"
  heading="Menu"
  open={open}
  onOpenChange={(event) => setOpen(event.detail.open)}
>
  <nav>…</nav>
</WarDrawer>
```

## Tooltip inside a modal dialog

The tooltip opens in the top layer, so a `<dialog>` opened with `showModal()`
does not hide or clip it.

```tsx
<WarTooltip content="Recalculates the estimate">
  <button type="button">Recalculate</button>
</WarTooltip>
```

## Upload that the application drives

The application sends the file and writes `items`. `verifying` shows an
indeterminate bar while the server checks the file, and `statusText` replaces
the status text.

```tsx
const [items, setItems] = useState<WarFileUploaderItem[]>([]);
const patch = (id: string, change: Partial<WarFileUploaderItem>) =>
  setItems((all) => all.map((i) => (i.id === id ? { ...i, ...change } : i)));

function send(file: File) {
  const id = file.name;
  setItems([{ id, name: file.name, size: file.size, status: 'uploading', progress: 0 }]);
  const xhr = new XMLHttpRequest();
  xhr.upload.onprogress = (e) =>
    patch(id, { progress: Math.round((e.loaded / e.total) * 100) });
  xhr.onload = async () => {
    patch(id, { status: 'verifying', statusText: 'Checking the video' });
    const ok = await verify(id);
    patch(id, { status: ok ? 'done' : 'error', statusText: undefined });
  };
  xhr.open('POST', '/upload');
  xhr.send(file);
}

<WarFileUploader
  label="Video"
  items={items}
  onFilesAdd={(event) => event.detail.files.forEach(send)}
  onFileRemove={(event) =>
    setItems((all) => all.filter((i) => i.id !== event.detail.id))
  }
/>;
```

## Rich text editor

JSON goes in with `defaultValue` or `value` and comes out in `onValueChange`.
`meta.origin` is `'user'` when the person made the change. Setting `value` from
the application replaces the document without an event.

```tsx
<WarRichTextEditor
  label="Proposal"
  toolbar={['bold', 'italic', 'heading2', 'heading3']}
  defaultValue={json}
  onValueChange={(value, meta) => {
    if (meta.origin === 'user') save(value);
  }}
/>

<WarRichTextEditor label="Proposal, read only" readOnly value={json} />
```
