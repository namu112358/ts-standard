export class Base {
  greet(): string {
    return "base";
  }
}

export class Child extends Base {
  override greet(): string {
    return "child";
  }
}

export interface Options {
  label?: string;
}

export const options: Options = {};

export function pick(table: Record<string, number>, kind: number): number {
  switch (kind) {
    case 0:
      return table["total"] ?? 0;
    default:
      return 0;
  }
}
