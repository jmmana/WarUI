import { warAnchorExample } from '../../lib/anchor-example.js';

export default warAnchorExample(
  'ANCH-A04-F05',
  'Router and framework integration',
  'router-mode="none" leaves navigation to your router.',
  {
    setup: ({ d, log }) => {
      d.routerMode = 'none';
      d.addEventListener('war-navigate', (event) => {
        event.preventDefault();
        const { id } = (event as CustomEvent<{ id: string }>).detail;
        log(`router.push('#${id}')`);
        void d.goTo(id);
      });
    },
    code: "d.routerMode = 'none';\nd.addEventListener('war-navigate', (event) => { event.preventDefault(); const { id } = (event as CustomEvent<{ id: string }>).detail; log(`router.push('#${id}')`); void d.goTo(id); });",
  },
);
