/** Direction of the first strongly directional character. */
export function getFirstStrongDirection(text: string): 'ltr' | 'rtl' {
  const strong = /\p{L}/u.exec(text)?.[0];
  return strong &&
    /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Thaana}\p{Script=Syriac}\p{Script=Nko}\p{Script=Adlam}]/u.test(
      strong,
    )
    ? 'rtl'
    : 'ltr';
}
