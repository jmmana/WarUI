import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A06-F16',
  title: 'Compound component API',
  description:
    'A compound API (Drawer.Root, Trigger, Content, Header, Title, Description, Close, Body, Footer) that shares state through context. Consumers can compose freely and accessibility wiring stays automatic.',
  expected:
    'The dialog stays labelled by Drawer.Title and described by Drawer.Description wherever they are nested. asChild merges props and refs onto the child element without adding a wrapper.',
});
