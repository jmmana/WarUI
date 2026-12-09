import { warMasonryExample } from '../../lib/masonry-example.js';

export default warMasonryExample(
  'MSNRY-A06-F05',
  'Theme provider and context integration',
  'Works with common theme providers (CSS variables on :root, React context, Angular DI, etc.) so that a single theme definition styles the masonry together with the rest of the application.',
  {
    setup: async (demo) => {
      const { s, log, button, stage } = demo;
      await s.updateComplete;
      stage.style.setProperty('--war-masonry-item-bg', 'rgb(255 244 214)');
      stage.style.setProperty('--war-masonry-item-radius', '12px');
      log('Tokens set on an ancestor reach the items through inheritance.');
      button('Clear ancestor tokens', () => {
        stage.style.removeProperty('--war-masonry-item-bg');
        stage.style.removeProperty('--war-masonry-item-radius');
      });
    },
    code: "await s.updateComplete;\nstage.style.setProperty('--war-masonry-item-bg', 'rgb(255 244 214)');\nstage.style.setProperty('--war-masonry-item-radius', '12px');\nlog('Tokens set on an ancestor reach the items through inheritance.');\nbutton('Clear ancestor tokens', () => { stage.style.removeProperty('--war-masonry-item-bg'); stage.style.removeProperty('--war-masonry-item-radius'); });",
  },
);
