
export const codes = (list: string): string[] => list.split(/[\s,]+/).filter(Boolean);
