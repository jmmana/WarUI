import type { Example } from '../../lib/examples.js';
import { action } from '../../lib/grid-demo.js';
import { mountTree, TreeData } from '../../lib/tree-demo.js';

const source = `import { TreeData } from '@warlockcode/warui-core';

const tree = new TreeData({ shape: 'hierarchical', data: folders });
tree.on('dataChange', (change) => console.log(change.remapped));
tree.on('dataError', (error) => console.warn(error.code));

tree.addNodes([{ id: 'tmp-1', name: 'New folder' }], 'root');
// later, when the server answers:
tree.remapKey('tmp-1', 'srv-42'); // selection and focus move with the node`;

interface Folder {
  id: string;
  name: string;
  children?: Folder[];
}

export default {
  featureId: 'TREE-A01-F23',
  title: 'Optimistic key remapping',
  description:
    'remapKey replaces a client-generated temporary key with the server-assigned one and moves all view state over to it.',
  expectedBehavior:
    'The new folder keeps its selection and focus through the remap. With remapping off, the next snapshot is a removal followed by an add and the selection is lost. A rejection removes the temporary node.',
  status: 'experimental',
  controls: [
    {
      name: 'latency',
      label: 'Simulated server latency (ms)',
      type: 'number',
      default: 1500,
      min: 0,
      max: 10000,
    },
    {
      name: 'reject',
      label: 'Simulate a server rejection',
      type: 'checkbox',
      default: false,
    },
    {
      name: 'remap',
      label: 'Use remapKey (off: remove and add)',
      type: 'checkbox',
      default: true,
    },
  ],
  api: [
    {
      kind: 'Method',
      name: 'remapKey',
      type: '(from: string, to: string) => boolean',
      description:
        'Atomically re-keys a node: index, parent references and all view state. Returns false and emits dataError when the key is unknown or the target exists.',
    },
    {
      kind: 'Method',
      name: 'addNodes',
      type: '(items: readonly T[], parentKey?: string, index?: number) => boolean',
      description: 'Adds nodes under a parent, or at the root.',
    },
    {
      kind: 'Event',
      name: 'dataChange',
      type: '{ added?, removed?, updated?, remapped?: { from, to }[] }',
      description: 'Reports every committed change, including remapped keys.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    target.replaceChildren();
    const latency = Number(values.latency ?? 1500);
    const reject = values.reject === true;
    const remap = values.remap !== false;

    const model = new TreeData<Folder>({
      shape: 'hierarchical',
      data: [
        {
          id: 'root',
          name: 'Projects',
          children: [
            { id: 'docs', name: 'Docs' },
            { id: 'src', name: 'Source' },
          ],
        },
      ],
    });
    model.expand('root');

    const host = doc.createElement('div');
    const status = doc.createElement('output');
    status.setAttribute('aria-label', 'Server status');
    const log = doc.createElement('pre');
    log.setAttribute('aria-label', 'Data events');
    target.append(host, status, log);
    model.on('dataChange', (change) => {
      log.textContent += `dataChange ${JSON.stringify(change)}\n`;
    });
    model.on('dataError', (error) => {
      log.textContent += `dataError ${error.code}\n`;
    });

    const draw = mountTree(host, model, (item) => item.name);
    let counter = 0;
    const create = (): void => {
      counter += 1;
      const n = counter;
      const temp = `tmp-${n}`;
      const focused = model.getFocused();
      const parent =
        focused !== undefined ? model.getInstance(focused) : undefined;
      const parentKey = parent?.key ?? 'root';
      if (!model.addNodes([{ id: temp, name: 'New folder (saving…)' }], parentKey))
        return;
      model.expand(parent?.instanceKey ?? 'root');
      const inst = model.getInstances(temp)[0];
      if (inst) {
        model.select(inst.instanceKey);
        model.focus(inst.instanceKey);
      }
      status.value = `Saving ${temp}…`;
      draw();
      setTimeout(() => {
        if (reject) {
          model.removeNode(temp);
          status.value = `Server rejected ${temp}; the temporary node was removed`;
        } else {
          const real = `srv-${n}`;
          if (remap) {
            model.remapKey(temp, real);
            model.updateItem(real, { name: 'New folder' });
            status.value = `${temp} is now ${real}; selection and focus kept`;
          } else {
            model.removeNode(temp);
            model.addNodes([{ id: real, name: 'New folder' }], parentKey);
            status.value = `${temp} was replaced by ${real}; selection lost`;
          }
        }
        draw();
      }, latency);
    };
    target.append(action(doc, 'New folder', create));
  },
} satisfies Example;