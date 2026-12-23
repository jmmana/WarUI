
export interface Memory {
  done: Record<string, string>;
  hidden: string[];
  views: Record<string, number>;
  tasks: string[];
  read: string[];
  dismissed: string[];
  resume: { tour: string; index: number } | null;
}

export const createEmptyMemory = (): Memory => ({
  done: {},
  hidden: [],
  views: {},
  tasks: [],
  read: [],
  dismissed: [],
  resume: null,
});
