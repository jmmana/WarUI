
export const list = {
  fromAttribute: (text: string | null) =>
    (text ?? '')
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean),
};
