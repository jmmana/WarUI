import {
  frameworkStage,
  windowFramework,
} from '../../lib/window-framework-example.js';

export default windowFramework(
  {
    featureId: 'WIND-A10-F05',
    title: 'Blazor integration',
    description:
      'Parameters, a render fragment and a callback in Razor. The browser preview shows the same element behaviour as the Razor source below.',
    expectedBehavior:
      'Closing the window raises the open-change event the Razor callback handles; the model output follows.',
    async render(target) {
      await import('@warlockcode/warui');
      const { stage, say } = frameworkStage(target);
      const win = target.ownerDocument.createElement('war-window');
      Object.assign(win, {
        boundary: 'parent',
        x: '10',
        y: '40',
        width: '260',
        height: '160',
        heading: 'Blazor preview',
        open: true,
      });
      win.textContent = 'ChildContent render fragment.';
      win.addEventListener('war-open-change', (event) =>
        say(`model.Open = ${(event as CustomEvent).detail.open}`),
      );
      const open = target.ownerDocument.createElement('button');
      open.textContent = 'Open';
      open.addEventListener('click', () => void win.show());
      stage.append(open, win);
    },
  },
  {
    blazor: `@using System.Text.Json
@using WarUI.Blazor.Generated

<WarWindow Open="@open" Heading="Blazor window" OnOpenChange="Changed">
    <p>ChildContent render fragment.</p>
</WarWindow>

@code {
    private bool open = true;

    private void Changed(JsonElement detail) =>
        open = detail.GetProperty("open").GetBoolean();
}`,
  },
);
