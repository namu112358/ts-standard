export function concat(label: string, size: number): string {
  var total = size;
  let unchanged = label;
  if (total > 1) {
    throw "too large";
  }
  return label + total + unchanged;
}

export async function noAwait(): Promise<number> {
  return 1;
}

export function parse(text: string): number {
  const value = JSON.parse(text);
  return value.size;
}
