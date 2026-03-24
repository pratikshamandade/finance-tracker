// Input sanitization and validation
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/[<>]/g, '')
    .trim();
};

export const validateExpense = (expense) => {
  const errors = [];

  // Amount validation
  if (!expense.amount || isNaN(expense.amount) || parseFloat(expense.amount) <= 0) {
    errors.push('Amount must be a positive number');
  }

  if (parseFloat(expense.amount) > 1000000000) { // 1 billion limit
    errors.push('Amount is too large');
  }

  // Category validation
  const validCategories = [
    'Food & Dining', 'Transportation', 'Shopping', 'Entertainment',
    'Bills & Utilities', 'Healthcare', 'Education', 'Travel',
    'Groceries', 'Personal Care', 'Savings & Investments', 'Other'
  ];

  if (!expense.category || !validCategories.includes(expense.category)) {
    errors.push('Invalid category selected');
  }

  // Date validation
  if (!expense.date) {
    errors.push('Date is required');
  } else {
    const inputDate = new Date(expense.date);
    const today = new Date();
    const oneYearAgo = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());

    if (inputDate > today) {
      errors.push('Date cannot be in the future');
    }

    if (inputDate < oneYearAgo) {
      errors.push('Date cannot be more than 1 year in the past');
    }
  }

  // Description validation
  if (expense.description && expense.description.length > 500) {
    errors.push('Description must be less than 500 characters');
  }

  return {
    isValid: errors.length === 0,
    errors,
    sanitizedData: {
      ...expense,
      description: expense.description ? sanitizeInput(expense.description) : '',
      note: expense.note ? sanitizeInput(expense.note) : '',
      amount: parseFloat(expense.amount)
    }
  };
};