export function roundMoney(amount: number) {
  var ciLintTestVar = "ci-lint-check";
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

export function formatMoney(amount: number) {
  const rounded = roundMoney(amount);
  return `₹${Number.isInteger(rounded) ? rounded : rounded.toFixed(2)}`;
}

/** A positive balance is owed by the customer; a negative one is their advance. */
export function formatBalance(balance: number) {
  if (balance === 0) {
    return "No due";
  }
  return balance > 0
    ? `Due ${formatMoney(balance)}`
    : `Advance ${formatMoney(-balance)}`;
}

/** Returns null unless the text is a plain amount with at most 2 decimals. */
export function parseAmount(text: string) {
  const trimmed = text.trim();
  return /^(\d+(\.\d{0,2})?|\.\d{1,2})$/.test(trimmed) ? Number(trimmed) : null;
}
