// A valid stock number is a whole number that is zero or more.
function isNonNegativeInteger(value) {
  return Number.isSafeInteger(value) && value >= 0;
}

// Returns the stock left after sales, or throws an error for invalid input.
function calculateRemaining(quantity, sold) {
  if (!isNonNegativeInteger(quantity) || !isNonNegativeInteger(sold)) {
    throw new RangeError('quantity and sold must be non-negative integers');
  }
  if (sold > quantity) {
    throw new RangeError('sold cannot be greater than quantity');
  }
  return quantity - sold;
}

module.exports = { calculateRemaining };
