// @vitest-environment happy-dom
import { afterEach, describe, expect, it } from 'vitest';
import { allCodeViewSpecs as codeViewSpecs } from '../../../../../apps/docs/src/lib/code-view-specs-p1.js';
import {
  runSpec,
  type CodeViewEl,
} from '../../../../../apps/docs/src/lib/code-view-specs.js';
import { WarCodeView } from './war-code-view.js';

afterEach(() => document.body.replaceChildren());

describe('WarCodeView features', () => {
  for (const spec of codeViewSpecs) {
    it(`${spec.id} ${spec.title}`, async () => {
      const el = new WarCodeView() as unknown as CodeViewEl;
      Object.assign(el, {
        code: spec.code,
        language: spec.language,
        ...(spec.dialect ? { dialect: spec.dialect } : {}),
        ...spec.props,
      });
      document.body.append(el);
      expect(await runSpec(spec, el)).toEqual([]);
    });
  }
});
