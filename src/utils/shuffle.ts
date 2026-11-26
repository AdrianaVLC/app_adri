/**
 * Baralha uma lista com Fisher-Yates.
 * Se for fornecida uma assinatura da ordem anterior (ex.: IDs concatenados),
 * garante que uma lista com 2 ou mais elementos distintos resulta numa ordem diferente.
 */
export function shuffleItems<T>(
  items: readonly T[],
  getKey?: (item: T) => string,
  previousSignature?: string,
): T[] {
  if (items.length <= 1) {
    return [...items];
  }

  const makeCopyAndShuffle = () => {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  };

  let shuffled = makeCopyAndShuffle();

  if (getKey && previousSignature) {
    let attempts = 0;
    while (shuffled.map(getKey).join('|') === previousSignature && attempts < 6) {
      shuffled = makeCopyAndShuffle();
      attempts++;
    }
  }

  return shuffled;
}
