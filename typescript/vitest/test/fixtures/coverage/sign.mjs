export function sign(value) {
  if (value > 0) return "plus";
  if (value < 0) return "minus";
  return "zero";
}

export function double(value) {
  return value * 2;
}
