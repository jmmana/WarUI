import { check } from '../../lib/element-example.js';
import {
  cleanupOnRemoval,
  entry,
  frameworkExample,
} from '../../lib/empty-state-framework-example.js';

export default frameworkExample(
  {
    featureId: 'EMPT-A08-F02',
    title: 'React state and refs',
    description:
      'Control the display through props or use the native element ref.',
    expectedBehavior:
      'Create item updates the React state panel. In uncontrolled mode the ref updates the title.',
    controls: [check('controlled', 'Controlled mode', true)],
    async render(target, { controlled }) {
      await import('@warlockcode/warui/components/empty-state/war-empty-state');
      const [
        { WarEmptyState },
        { StrictMode, createElement: h, useRef, useState },
        { createRoot },
      ] = await Promise.all([
        import('@warlockcode/warui-react'),
        import('react'),
        import('react-dom/client'),
      ]);
      if (!target.isConnected) return;
      const root = createRoot(target);
      cleanupOnRemoval(target, () => root.unmount());
      function Demo() {
        const [title, setTitle] = useState('Ready to create');
        const ref = useRef<HTMLElementTagNameMap['war-empty-state']>(null);
        return h(
          'div',
          null,
          h(WarEmptyState, {
            ref,
            type: 'first-use',
            title: controlled ? title : undefined,
            onAction: ({ detail }) => {
              setTitle(detail.action);
              if (!controlled && ref.current) ref.current.title = detail.action;
            },
          }),
          h('output', { 'aria-label': 'React state' }, title),
        );
      }
      root.render(h(StrictMode, null, h(Demo)));
    },
  },
  {
    react: `import '${entry}';
import { WarEmptyState } from '@warlockcode/warui-react';
import { useRef, useState } from 'react';

export default function Example({ controlled = true }) {
  const ref = useRef(null);
  const [title, setTitle] = useState('Ready to create');
  return <>
    <WarEmptyState ref={ref} type="first-use" title={controlled ? title : undefined}
      onAction={({ detail }) => {
        setTitle(detail.action);
        if (!controlled && ref.current) ref.current.title = detail.action;
      }} />
    <output>{title}</output>
  </>;
}`,
  },
);
