import { demosMedia } from './file-uploader-demos-a05.js';
import { demosA10 } from './file-uploader-demos-a10.js';
import { demosA11 } from './file-uploader-demos-a11.js';
import type { Demo } from './file-uploader-example.js';
import { demosA01 } from './file-uploader-demos-a01.js';
import { demosA03 } from './file-uploader-demos-a03.js';
import { demosA04 } from './file-uploader-demos-a04.js';
import { demosA07 } from './file-uploader-demos-a07.js';
import { demosA08 } from './file-uploader-demos-a08.js';
import { demosA09 } from './file-uploader-demos-a09.js';
import { demosA06 } from './file-uploader-demos-a06.js';
import { demosA02 } from './file-uploader-demos-a02.js';

export const demos: Record<string, Demo> = {
  ...demosA01,
  ...demosA02,
  ...demosA03,
  ...demosA04,
  ...demosA06,
  ...demosA07,
  ...demosA08,
  ...demosA09,
  ...demosMedia,
  ...demosA10,
  ...demosA11,
};
