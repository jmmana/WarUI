import {
  warResizableBoxExample,
  size,
} from '../../lib/resizable-box-example.js';

export default warResizableBoxExample(
  'RESI-A02-F09',
  'Safe fallback when `ResizeObserver` is unavailable in test/legacy environments',
  'Guards any size/container observation cleanly so `WarResizableBox` never throws in minimal DOM test environments, older browsers, or SSR runtimes where `ResizeObserver` is unavailable.',
  {
    setup: async (demo) => {
      const { log, button, make, show } = demo;
      button('Create without ResizeObserver', () => {
        const w = globalThis as unknown as { ResizeObserver?: unknown };
        const real = w.ResizeObserver;
        w.ResizeObserver = undefined;
        try {
          const plain = make({
            width: '260',
            height: '120',
            'show-size-badge': 'always',
          });
          log('created without ResizeObserver, size ' + size(plain));
        } finally {
          w.ResizeObserver = real;
        }
      });
    },
    code: "button('Create without ResizeObserver', () => {\n  const w = globalThis as unknown as { ResizeObserver?: unknown };\n  const real = w.ResizeObserver;\n  w.ResizeObserver = undefined;\n  try {\n    const plain = make({ width: '260', height: '120', 'show-size-badge': 'always' });\n    log('created without ResizeObserver, size ' + size(plain));\n  } finally { w.ResizeObserver = real; }\n});",
  },
);
