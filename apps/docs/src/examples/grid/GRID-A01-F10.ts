import type { CapabilityProvider } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { action, productGrid } from '../../lib/grid-demo.js';

const source = `console.log(api.version, api.getCapabilities());
const release = api.provideCapability({ capability: 'history', undo: undoLastCommand });
if (api.hasCapability('history')) api.undo();
release();`;

export default {
  featureId: 'GRID-A01-F10',
  title: 'Versioned grid API and capabilities',
  description: 'Inspect the API version and register optional capabilities.',
  expectedBehavior:
    'A capability stays available while a provider is registered. Calling undo without a history provider gives an install hint.',
  controls: [],
  api: [
    {
      kind: 'Property',
      name: 'version',
      description: 'The version of the installed core package.',
    },
    {
      kind: 'Method',
      name: 'hasCapability',
      description: 'Tests one typed capability identifier.',
    },
    {
      kind: 'Method',
      name: 'getCapabilities',
      description: 'Lists built-in and registered capabilities.',
    },
    {
      kind: 'Error',
      name: 'CapabilityMissingError',
      description: 'Names the provider required by an unavailable operation.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const doc = target.ownerDocument;
    const grid = productGrid(5);
    const report = doc.createElement('dl');
    report.setAttribute('aria-label', 'Grid API details');
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Undo result');
    const error = doc.createElement('p');
    error.setAttribute('role', 'alert');
    let undone = 0;

    const refresh = () => {
      report.replaceChildren();
      for (const [name, value] of [
        ['API version', grid.version],
        ['Capabilities', grid.getCapabilities().join(', ')],
      ]) {
        const term = doc.createElement('dt');
        term.textContent = name ?? '';
        const definition = doc.createElement('dd');
        definition.textContent = value ?? '';
        report.append(term, definition);
      }
    };
    const options = (['history', 'validation', 'selection'] as const).map(
      (capability) => {
        const input = doc.createElement('input');
        input.type = 'checkbox';
        const label = doc.createElement('label');
        label.append(input, ' ' + capability);
        let release: (() => void) | undefined;
        input.addEventListener('change', () => {
          release?.();
          if (input.checked) {
            const provider: CapabilityProvider =
              capability === 'history'
                ? {
                    capability,
                    undo: () => {
                      status.value = `Undo calls: ${++undone}`;
                    },
                  }
                : { capability };
            release = grid.provideCapability(provider);
          }
          error.textContent = '';
          refresh();
        });
        return label;
      },
    );
    target.append(
      ...options,
      action(doc, 'Call undo', () => {
        error.textContent = '';
        try {
          grid.undo();
        } catch (problem) {
          error.textContent =
            problem instanceof Error ? problem.message : 'Undo failed.';
        }
      }),
      report,
      status,
      error,
    );
    refresh();
  },
} satisfies Example;
