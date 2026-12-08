import {
  frameworkStage,
  onRemoved,
  windowFramework,
} from '../../lib/window-framework-example.js';

export default windowFramework(
  {
    featureId: 'WIND-A10-F02',
    title: 'React integration',
    description:
      'The generated React wrapper in strict mode, with a controlled open prop, an event prop and a ref.',
    expectedBehavior:
      'Close the window and the React state follows; the button reopens it and the ref maximizes it.',
    async render(target) {
      await import('@warlockcode/warui');
      const [
        { WarWindow },
        { StrictMode, createElement: h, useRef, useState },
        { createRoot },
      ] = await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
      ]);
      const { stage, say } = frameworkStage(target);
      const root = createRoot(stage);
      onRemoved(target, () => root.unmount());
      function Demo() {
        const [open, setOpen] = useState(true);
        const ref = useRef<HTMLElementTagNameMap['war-window']>(null);
        return h(
          'div',
          null,
          h('button', { onClick: () => setOpen(true) }, 'Open'),
          h('button', { onClick: () => ref.current?.maximize() }, 'Maximize'),
          h(
            WarWindow,
            {
              ref,
              open,
              boundary: 'parent',
              x: '10',
              y: '40',
              width: '260',
              height: '160',
              heading: 'React window',
              onOpenChange: ({ detail }) => {
                setOpen(detail.open);
                say(`open: ${detail.open}`);
              },
            },
            'Rendered by React.',
          ),
        );
      }
      root.render(h(StrictMode, null, h(Demo)));
    },
  },
  {
    react: `const ref = useRef(null);
const [open, setOpen] = useState(true);
<WarWindow ref={ref} open={open} heading="React window"
  onOpenChange={({ detail }) => setOpen(detail.open)}>Content</WarWindow>`,
  },
);
