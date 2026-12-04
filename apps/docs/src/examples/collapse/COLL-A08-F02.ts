import { check } from '../../lib/element-example.js';
import {
  cleanupOnRemoval,
  entry,
  frameworkExample,
} from '../../lib/collapse-framework-example.js';

export default frameworkExample(
  {
    featureId: 'COLL-A08-F02',
    title: 'React state and refs',
    description:
      'Control the panel through props or call its methods through the element ref.',
    expectedBehavior:
      'The state panel follows the component. In uncontrolled mode the Open button uses the ref.',
    controls: [check('controlled', 'Controlled mode', true)],
    async render(target, { controlled }) {
      await import('@warlockcode/warui/components/collapse/war-collapse');
      const [
        { WarCollapse },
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
        const [open, setOpen] = useState(false);
        const ref = useRef<HTMLElementTagNameMap['war-collapse']>(null);
        return h(
          'div',
          null,
          h(
            WarCollapse,
            {
              ref,
              label: 'Details',
              open: controlled ? open : undefined,
              controlled: controlled === true,
              onToggleRequest: ({ detail }) => setOpen(detail.open),
              onToggle: ({ detail }) => setOpen(detail.open),
            },
            h('p', null, 'Rendered by React.'),
          ),
          h(
            'button',
            { type: 'button', onClick: () => void ref.current?.show() },
            'Open with ref',
          ),
          h(
            'output',
            { 'aria-label': 'React state' },
            open ? 'open' : 'closed',
          ),
        );
      }
      root.render(h(StrictMode, null, h(Demo)));
    },
  },
  {
    react: `import '${entry}';
import { useState } from 'react';
import { WarCollapse } from '@warlockcode/warui-react';

export function Example() {
  const [open, setOpen] = useState(false);
  return <WarCollapse label="Details" open={open} controlled
    onToggleRequest={({ detail }) => setOpen(detail.open)}>Content</WarCollapse>;
}`,
  },
);
