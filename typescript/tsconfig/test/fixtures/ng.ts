export class Base {
  greet(): string {
    return "base";
  }
}

export class Child extends Base {
  greet(): string {
    return "child";
  }
}

export interface Options {
  label?: string;
}

export const options: Options = { label: undefined };

export function pick(table: Record<string, number>, kind: number): number {
  const unused = 1;
  switch (kind) {
    case 0:
      table.total = 1;
    case 1:
      return table.total ?? 0;
  }
}

export function ignore(value: number): void {}

export function stop(): number {
  return 1;
  stop();
}

export function loop(): void {
  outer: for (const n of [1]) {
    void n;
  }
}

export function implicit(flag: boolean): number | undefined {
  if (flag) {
    return 1;
  }
}
