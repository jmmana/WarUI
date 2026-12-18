import { enInput } from '../text-area-messages/en-input.js';
import { enAttachments } from '../text-area-messages/en-attachments.js';
import { esInput } from '../text-area-messages/es-input.js';
import { esAttachments } from '../text-area-messages/es-attachments.js';

export const en = { ...enInput, ...enAttachments } as const;

export const es = { ...esInput, ...esAttachments } as const;
