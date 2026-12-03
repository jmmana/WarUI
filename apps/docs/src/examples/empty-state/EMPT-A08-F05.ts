import { check } from '../../lib/element-example.js';
import {
  frameworkExample,
  native,
  panel,
} from '../../lib/empty-state-framework-example.js';

export default frameworkExample(
  {
    featureId: 'EMPT-A08-F05',
    title: 'Blazor parameters and callbacks',
    description:
      'Use component parameters for display state and a render fragment for supporting content. The browser preview shows the behavior of the Razor source below.',
    expectedBehavior:
      'Create item updates the model output. With binding enabled, the model also controls the title.',
    controls: [check('binding', 'Bind the title to the model', true)],
    async render(target, { binding }) {
      const view = await native(
        target,
        binding ? 'Ready to create' : undefined,
      );
      const content = target.ownerDocument.createElement('p');
      content.slot = 'body';
      content.textContent = 'Supporting content from a render fragment.';
      view.append(content);
      const model = panel(target, 'Model title');
      model.value = 'Ready to create';
      view.addEventListener('war-action', ({ detail }) => {
        model.value = detail.action;
        if (binding) view.title = model.value;
      });
    },
  },
  {
    blazor: `@using System.Text.Json
@using WarUI.Blazor.Generated

<WarEmptyState Type="@(System.Text.Json.JsonSerializer.SerializeToElement("first-use"))" Title="@title" OnAction="HandleAction">
    <BodyContent><p>Supporting content from a render fragment.</p></BodyContent>
</WarEmptyState>
<output>@title</output>

@code {
    private string title = "Ready to create";

    private void HandleAction(JsonElement detail)
    {
        title = detail.GetProperty("action").GetString() ?? title;
    }
}`,
  },
);
