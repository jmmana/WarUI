import { describe, expect, it } from 'vitest';
import {
  addStep,
  canConnect,
  connectSteps,
  copySteps,
  createStep,
  pasteSteps,
  readWorkflow,
  removeSteps,
  updateStep,
} from './model.js';
import { getWorkflowOutline } from './outline.js';
import { getWorkflowTypes } from './step-types.js';
import type { WorkflowValue } from './types.js';
import { validateWorkflow } from './validate.js';

const types = getWorkflowTypes([
  {
    id: 'mail',
    label: 'Send mail',
    properties: {
      to: { required: true, label: 'To' },
      retries: { type: 'number', max: 3, defaultValue: 1 },
    },
  },
]);
const flow: WorkflowValue = {
  steps: [
    { id: 's', type: 'start' },
    { id: 'd', type: 'decision' },
    { id: 'e', type: 'end' },
  ],
  connections: [
    { id: 'a', from: 's', to: 'd' },
    { id: 'b', from: 'd', to: 'e', output: 'yes' },
    { id: 'c', from: 'd', to: 'e', output: 'no' },
  ],
};
const codes = (value: WorkflowValue) =>
  validateWorkflow(value, types).map((problem) => problem.code);

describe('workflow model', () => {
  it('reads JSON text and drops what is not a step or a connection', () => {
    expect(readWorkflow(JSON.stringify(flow))).toEqual(flow);
    expect(readWorkflow('{')).toEqual({ steps: [], connections: [] });
    expect(
      readWorkflow({ steps: [null, { id: 1 }], connections: 'x' }),
    ).toEqual({ steps: [], connections: [] });
  });

  it('forbids connections into a start, out of an end, to itself and twice from one way out', () => {
    expect(canConnect(flow, types, 'd', 's', 'yes')).toBe(false);
    expect(canConnect(flow, types, 'e', 'd')).toBe(false);
    expect(canConnect(flow, types, 'd', 'd', 'yes')).toBe(false);
    expect(canConnect(flow, types, 's', 'e')).toBe(false);
    expect(connectSteps(flow, types, 's', 'e')?.connections).toHaveLength(3);
  });

  it('inserts a step on a connection and after a step', () => {
    const step = createStep(flow, types.get('mail')!);
    expect(step).toEqual({
      id: 'mail-1',
      type: 'mail',
      properties: { retries: 1 },
    });
    const next = addStep(flow, types, step, { connection: 'b' });
    expect(next.connections.map((c) => [c.from, c.to])).toEqual([
      ['s', 'd'],
      ['d', 'mail-1'],
      ['d', 'e'],
      ['mail-1', 'e'],
    ]);
    expect(addStep(flow, types, step, { after: 's' }).connections[0]!.to).toBe(
      'mail-1',
    );
  });

  it('puts a step added after an end before it, on every way in', () => {
    const next = addStep(flow, types, createStep(flow, types.get('action')!), {
      after: 'e',
    });
    expect(next.connections.map((c) => [c.from, c.to])).toEqual([
      ['s', 'd'],
      ['d', 'action-1'],
      ['d', 'action-1'],
      ['action-1', 'e'],
    ]);
    expect(validateWorkflow(next, types)).toEqual([]);
  });

  it('joins the neighbours of a removed step', () => {
    const next = addStep(flow, types, createStep(flow, types.get('action')!), {
      after: 's',
    });
    expect(
      removeSteps(next, ['action-1']).connections.map((c) => [c.from, c.to]),
    ).toContainEqual(['s', 'd']);
  });

  it('drops the connections of removed branches', () => {
    expect(
      updateStep(flow, 'd', { branches: [{ id: 'yes' }] }).connections.map(
        (c) => c.id,
      ),
    ).toEqual(['a', 'b']);
  });

  it('pastes copies under new ids', () => {
    const { value, ids } = pasteSteps(flow, copySteps(flow, ['d', 'e']));
    expect(ids).toEqual(['decision-1', 'end-1']);
    expect(value.connections).toHaveLength(5);
    expect(flow.steps).toHaveLength(3);
  });
});

describe('workflow validation', () => {
  it('accepts a complete flow', () => {
    expect(codes(flow)).toEqual([]);
  });

  it('reports missing ends, unreachable steps, open branches and bad properties', () => {
    expect(codes({ steps: [], connections: [] })).toEqual([
      'missingStart',
      'missingEnd',
    ]);
    const broken = {
      steps: [...flow.steps, { id: 'm', type: 'mail' }],
      connections: flow.connections.slice(0, 2),
    };
    expect(codes(broken)).toEqual([
      'unreachable',
      'danglingBranch',
      'danglingBranch',
      'property',
    ]);
  });

  it('allows a cycle only through a loop step', () => {
    const cycle = (type: string): WorkflowValue => ({
      steps: [
        { id: 's', type: 'start' },
        { id: 'x', type },
        { id: 'y', type: 'action' },
        { id: 'e', type: 'end' },
      ],
      connections: [
        { id: '1', from: 's', to: 'x' },
        { id: '2', from: 'x', to: 'y' },
        { id: '3', from: 'y', to: 'x' },
        {
          id: '4',
          from: 'x',
          to: 'e',
          output: type === 'loop' ? 'done' : 'no',
        },
      ],
    });
    expect(codes(cycle('loop'))).toEqual([]);
    expect(
      codes({
        ...cycle('decision'),
        connections: cycle('decision').connections.map((c) =>
          c.id === '2' ? { ...c, output: 'yes' } : c,
        ),
      }),
    ).toEqual(['cycle']);
  });
});

describe('workflow outline', () => {
  it('numbers steps in reading order and names branches', () => {
    const outline = getWorkflowOutline(flow, types);
    expect(outline.map((item) => item.step.id)).toEqual(['s', 'd', 'e']);
    expect(outline[1]!.links.map((link) => [link.output, link.number])).toEqual(
      [
        ['yes', 3],
        ['no', 3],
      ],
    );
  });
});
