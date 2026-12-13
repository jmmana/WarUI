import { afterEach, expect, test } from 'vitest';
import type { Example } from './examples.js';

// Examples that drive a pure core helper and report the result in a readout.
const modules = import.meta.glob<{ default: Example }>(
  '../examples/diagram/DIAG-A*-F*.ts',
  { eager: true },
);
const CORE = new Set([
  'DIAG-A02-F10', 'DIAG-A02-F11', 'DIAG-A02-F12', 'DIAG-A02-F13', 'DIAG-A02-F21',
  'DIAG-A02-F22', 'DIAG-A02-F24', 'DIAG-A02-F25', 'DIAG-A02-F27',
  'DIAG-A04-F07', 'DIAG-A04-F28', 'DIAG-A06-F19', 'DIAG-A06-F20', 'DIAG-A06-F24', 'DIAG-A06-F27',
  ...['11', '12', '13', '15', '16', '17', '18', '19', '20', '22', '23', '24', '25', '26'].map((n) => `DIAG-A03-F${n}`),
  ...['09', '11', '12', '13', '15', '17', '18', '19', '20', '22', '23', '24', '26', '27'].map((n) => `DIAG-A05-F${n}`),
  ...['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25', 'F26', 'F27'].map((n) => `DIAG-A08-${n}`),
  ...['F02', 'F03', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25', 'F26'].map((n) => `DIAG-A09-${n}`),
  ...['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25', 'F26'].map((n) => `DIAG-A10-${n}`),
  ...['F16', 'F17', 'F26'].map((n) => `DIAG-A11-${n}`),
  ...['F26'].map((n) => `DIAG-A02-${n}`),
  ...['F14'].map((n) => `DIAG-A03-${n}`),
  ...['F01', 'F02', 'F04'].map((n) => `DIAG-A05-${n}`),
  ...['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25', 'F26', 'F27', 'F28'].map((n) => `DIAG-A12-${n}`),
  ...['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25', 'F26', 'F27'].map((n) => `DIAG-A13-${n}`),
  ...['F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25'].map((n) => `DIAG-A14-${n}`),
  ...['F03', 'F04', 'F05', 'F06', 'F07', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25', 'F26'].map((n) => `DIAG-A15-${n}`),
  ...['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25', 'F26'].map((n) => `DIAG-A16-${n}`),
  ...['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F11', 'F12', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25', 'F26', 'F27'].map((n) => `DIAG-A17-${n}`),
  ...['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25', 'F26', 'F27'].map((n) => `DIAG-A18-${n}`),
  ...['F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25', 'F26', 'F27'].map((n) => `DIAG-A19-${n}`),
  ...['F01', 'F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25'].map((n) => `DIAG-A20-${n}`),
  ...['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F08', 'F09', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25', 'F26'].map((n) => `DIAG-A21-${n}`),
  ...['F04', 'F05', 'F06', 'F07', 'F08', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F22', 'F23'].map((n) => `DIAG-A22-${n}`),
  ...['F02', 'F04', 'F05', 'F07', 'F08', 'F09', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25', 'F26'].map((n) => `DIAG-A23-${n}`),
  ...['F10', 'F13', 'F14', 'F16', 'F20', 'F21', 'F22', 'F24', 'F25'].map((n) => `DIAG-A24-${n}`),
  ...['F04', 'F06', 'F09', 'F10', 'F15', 'F18', 'F24'].map((n) => `DIAG-A25-${n}`),
  ...['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25', 'F26', 'F27'].map((n) => `DIAG-A26-${n}`),
  ...['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25'].map((n) => `DIAG-A28-${n}`),
  ...['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25', 'F26'].map((n) => `DIAG-A29-${n}`),
  ...['F01', 'F02', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25', 'F26', 'F27'].map((n) => `DIAG-A27-${n}`),
  ...['F01', 'F02', 'F03', 'F04', 'F05', 'F06', 'F07', 'F08', 'F09', 'F10', 'F11', 'F12', 'F13', 'F14', 'F15', 'F16', 'F17', 'F18', 'F19', 'F20', 'F21', 'F22', 'F23', 'F24', 'F25'].map((n) => `DIAG-A30-${n}`),
  ...['F14'].map((n) => `DIAG-A02-${n}`),
]);

afterEach(() => document.body.replaceChildren());

test('every core-helper demo renders a diagram and a non-empty readout', async () => {
  const found = Object.values(modules).filter((m) => CORE.has(m.default.featureId));
  expect(found.length).toBe(CORE.size);
  for (const { default: example } of found) {
    const target = document.createElement('div');
    document.body.append(target);
    const values = Object.fromEntries(example.controls.map((c) => [c.name, c.default]));
    await example.render(target, values);
    expect(target.querySelector('war-diagram'), example.featureId).not.toBeNull();
    const text = target.querySelector('output.readout')?.textContent ?? '';
    expect(text.length, example.featureId).toBeGreaterThan(5);
    expect(example.status, example.featureId).toBe('experimental');
  }
});
