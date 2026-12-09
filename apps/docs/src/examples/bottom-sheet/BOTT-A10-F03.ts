import { bottomSheetDemo } from '../../lib/bottom-sheet-example.js';

export default bottomSheetDemo({
  id: 'BOTT-A10-F03',
  title:
    'Angular standalone component (WarBottomSheetComponent) with Signals & OnPush',
  expected:
    'The Angular standalone wrapper binds open and reports changes; dragging runs in the element itself.',
  props: { snapPoints: 'half:55%,full:90%' },
  files: {
    angular: [
      {
        name: 'sheet.component.ts',
        code: `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';\nimport { WarBottomSheet } from '@warlockcode/warui-angular';\n\n@Component({\n  selector: 'app-sheet',\n  imports: [WarBottomSheet],\n  changeDetection: ChangeDetectionStrategy.OnPush,\n  template: \`<button (click)="open.set(true)">Open</button>\n    <war-bottom-sheet-angular [(open)]="open" heading="Filters"></war-bottom-sheet-angular>\`,\n})\nexport class SheetComponent {\n  readonly open = signal(false);\n}\n`,
      },
    ],
  },
});
