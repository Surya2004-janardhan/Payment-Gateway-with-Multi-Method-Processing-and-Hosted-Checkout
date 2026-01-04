/**
 * Validate VPA (Virtual Payment Address) format
 * Pattern: ^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$
 */
export function validateVPA(vpa: string): boolean {
  if (!vpa || typeof vpa !== 'string') {
    return false;
  }
  const vpaRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/;
  return vpaRegex.test(vpa);
}

/**
 * Validate card number using Luhn algorithm
 */
export function validateCardNumber(cardNumber: string): boolean {
  // Remove spaces and dashes
  const cleaned = cardNumber.replace(/[\s-]/g, '');
  
  // Check if only digits and valid length
  if (!/^\d{13,19}$/.test(cleaned)) {
    return false;
  }
  
  // Luhn algorithm
  let sum = 0;
  let isEven = false;
  
  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned[i], 10);
    
    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    
    sum += digit;
    isEven = !isEven;
  }
  
  return sum % 10 === 0;
}

/**
 * Detect card network from card number
 */
export function detectCardNetwork(cardNumber: string): string {
  const cleaned = cardNumber.replace(/[\s-]/g, '');
  
  if (/^4/.test(cleaned)) {
    return 'visa';
  }
  
  if (/^5[1-5]/.test(cleaned)) {
    return 'mastercard';
  }
  
  if (/^3[47]/.test(cleaned)) {
    return 'amex';
  }
  
  if (/^(60|65|8[1-9])/.test(cleaned)) {
    return 'rupay';
  }
  
  return 'unknown';
}

/**
 * Validate card expiry date
 */
export function validateCardExpiry(expiryMonth: string, expiryYear: string): boolean {
  try {
    const month = parseInt(expiryMonth, 10);
    const year = parseInt(expiryYear, 10);
    
    // Validate month
    if (month < 1 || month > 12) {
      return false;
    }
    
    // Normalize year to 4-digit format
    let fullYear = year;
    if (year < 100) {
      fullYear = 2000 + year;
    }
    
    // Get current date
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1;
    
    // Check if expiry is in future or current month
    if (fullYear < currentYear) {
      return false;
    }
    
    if (fullYear === currentYear && month < currentMonth) {
      return false;
    }
    
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Validate amount is minimum 100 paise
 */
export function validateAmount(amount: number): boolean {
  return typeof amount === 'number' && amount >= 100 && Number.isInteger(amount);
}
