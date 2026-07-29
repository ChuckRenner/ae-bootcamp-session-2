const { validateName, validateDueDate } = require('../src/app');

describe('validateName', () => {
  it('returns an error when name is missing', () => {
    expect(validateName(undefined)).toBe('Task name is required');
  });

  it('returns an error when name is an empty string', () => {
    expect(validateName('')).toBe('Task name is required');
  });

  it('returns an error when name is only whitespace', () => {
    expect(validateName('   ')).toBe('Task name is required');
  });

  it('returns an error when name is not a string', () => {
    expect(validateName(123)).toBe('Task name is required');
  });

  it('returns null for a valid name', () => {
    expect(validateName('Buy groceries')).toBeNull();
  });
});

describe('validateDueDate', () => {
  it('returns null when due date is null', () => {
    expect(validateDueDate(null)).toBeNull();
  });

  it('returns null when due date is undefined', () => {
    expect(validateDueDate(undefined)).toBeNull();
  });

  it('returns null for a valid date string', () => {
    expect(validateDueDate('2026-08-01')).toBeNull();
  });

  it('returns an error for an invalid date string', () => {
    expect(validateDueDate('not-a-date')).toBe('Due date must be a valid date string');
  });

  it('returns an error when due date is not a string', () => {
    expect(validateDueDate(12345)).toBe('Due date must be a valid date string');
  });
});
