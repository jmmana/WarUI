/**
 * All WarCodeView feature specs: the P0 table plus the P1 tables. Docs examples and unit tests read
 * this one list, so what a page claims is what the tests run.
 */
import { codeViewSpecs, type CodeViewSpec } from './code-view-specs.js';
import { languageSpecs } from './code-view-specs-p1-language.js';
import { formatSpecs } from './code-view-specs-p1-format.js';
import { coreSpecs } from './code-view-specs-p1-core.js';
import { elementSpecs } from './code-view-specs-p1-element.js';
import { moreSpecs } from './code-view-specs-p1-more.js';
import { p2Specs } from './code-view-specs-p2.js';
import {
  languageSpecs as p3LanguageSpecs,
  viewFeatureSpecs as p3ViewSpecs,
} from './code-view-specs-p3.js';

export const allCodeViewSpecs: readonly CodeViewSpec[] = [
  ...codeViewSpecs,
  ...languageSpecs,
  ...formatSpecs,
  ...coreSpecs,
  ...elementSpecs,
  ...moreSpecs,
  ...p2Specs,
  ...p3LanguageSpecs,
  ...p3ViewSpecs,
];
