export function generateProductId(): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const numbers = '0123456789';

  let result = '';

  for (let i = 0; i < 6; i++) {
    result += letters[Math.floor(Math.random() * letters.length)];
  }

  for (let i = 0; i < 2; i++) {
    result += numbers[Math.floor(Math.random() * numbers.length)];
  }

  return result;
}