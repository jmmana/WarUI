import { check } from '../../lib/element-example.js';
import {
  frameworkExample,
  native,
  panel,
} from '../../lib/collapse-framework-example.js';

export default frameworkExample(
  {
    featureId: 'COLL-A08-F05',
    title: 'Blazor parameters and callbacks',
    description:
      'Use component parameters for display state and a render fragment for the content. The browser preview shows the behavior of the Razor source below.',
    expectedBehavior:
      'Toggling updates the model output. With binding enabled, the model also controls the panel.',
    controls: [check('binding', 'Bind Open to the model', true)],
    async render(target, { binding }) {
      const view = await native(target);
      const model = panel(target, 'Model');
      model.value = 'closed';
      view.addEventListener('war-toggle', ({ detail }) => {
        model.value = detail.open ? 'open' : 'closed';
        if (binding) view.open = detail.open;
      });
    },
  },
  {
    blazor: `@using System.Text.Json
@using WarUI.Blazor.Generated

<WarCollapse Label="Details" Open="@(JsonSerializer.SerializeToElement(isOpen))" OnToggle="HandleToggle">
    <ChildContent><p>Supporting content from a render fragment.</p></ChildContent>
</WarCollapse>
<output>@(isOpen ? "open" : "closed")</output>

@code {
    private bool isOpen;

    private void HandleToggle(JsonElement detail)
    {
        isOpen = detail.GetProperty("open").GetBoolean();
    }
}`,
  },
);
