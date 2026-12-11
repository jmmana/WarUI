import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A13-F19',
  title: 'End-to-end TypeScript types',
  description:
    'All adapters ship strict TypeScript types. The service is generic over input data and result types, so DrawerRef<TData, TResult> types afterClosed precisely. Events, CloseReason, slot props and Web Component events (through HTMLElementEventMap augmentation) are fully typed.',
  expected:
    'Hover shows the inferred types. The deliberate error shows a red squiggle with a clear message, and fixing it clears the diagnostics.',
});
