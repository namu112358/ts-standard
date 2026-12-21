export function nullableString(name: string | undefined): string {
  if (name) {
    return name;
  }
  return "";
}

export function nullableBoolean(done: boolean | null): number {
  if (done) {
    return 1;
  }
  return 0;
}

export function anyValue(text: string): number {
  if (JSON.parse(text)) {
    return 1;
  }
  return 0;
}

export function plainNumber(count: number): number {
  if (count) {
    return count;
  }
  return 0;
}
