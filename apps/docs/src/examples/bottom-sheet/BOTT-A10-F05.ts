import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A10-F05',
  title:
    'Blazor Server & WebAssembly component (<WarBottomSheet>) with @bind-Open',
  expected:
    'The Blazor component binds Open; dragging is handled in the browser with no server round trips.',
  props: { snapPoints: 'half:55%,full:90%' },
  files: {
    blazor: [
      {
        name: 'Sheet.razor',
        code: `@using WarUI.Blazor\n\n<button @onclick="() => open = true">Open</button>\n<WarBottomSheet @bind-Open="open" Heading="Filters" SnapPoint="half">\n    Body\n</WarBottomSheet>\n\n@code {\n    private bool open;\n}\n`,
      },
    ],
  },
});
