export function nextCartQuantity(currentQuantity, moq, step) {
  const minimum = Math.max(1, Number(moq) || 1);
  const increment = Math.max(1, Number(step) || 1);
  const current = Math.max(minimum, Number(currentQuantity) || minimum);
  const normalized = minimum + Math.ceil((current - minimum) / increment) * increment;
  return normalized + increment;
}
