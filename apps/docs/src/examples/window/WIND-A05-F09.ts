import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A05-F09',
  title: 'Help window',
  description:
    'One reusable help window that follows the topic, searches and remembers its place.',
  expected: 'Change topic from the page; search inside.',
  windows: [{ open: false }],
  setup: ({ stage, button }) => {
    const topics = [
      { id: 'save', title: 'Saving', text: 'Press Control S to save.' },
      { id: 'share', title: 'Sharing', text: 'Invite people by email.' },
    ];
    let help:
      | { showTopic(id: string): void; isConnected: boolean; show(): unknown }
      | undefined;
    for (const topic of topics)
      button(`Help: ${topic.title}`, async () => {
        const { helpWindow } = await import('@warlockcode/warui');
        if (!help?.isConnected)
          help = helpWindow({
            topics,
            container: stage,
            heading: 'Help',
            boundary: 'parent',
            height: '300',
          });
        void help.show();
        help.showTopic(topic.id);
      });
  },
});
