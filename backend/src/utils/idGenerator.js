// ID Generator utility functions

/**
 * Generate random alphanumeric string of specified length
 */
function generateRandomString(length) {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Generate order ID in format: order_XXXXXXXXXXXXXXXX (16 alphanumeric chars)
 */
function generateOrderId() {
  return `order_${generateRandomString(16)}`;
}

/**
 * Generate payment ID in format: pay_XXXXXXXXXXXXXXXX (16 alphanumeric chars)
 */
function generatePaymentId() {
  return `pay_${generateRandomString(16)}`;
}

module.exports = {
  generateOrderId,
  generatePaymentId,
  generateRandomString,
};
