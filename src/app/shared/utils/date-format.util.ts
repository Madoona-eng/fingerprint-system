export function displayDateToApi(displayDate: string): string {
  const text = String(displayDate || '').trim();

  if (!text) {
    return '';
  }

  const normalizedText = text.replace(/[.\-]/g, '/');

  let day = 0;
  let month = 0;
  let year = 0;

  const slashMatch = normalizedText.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);

  if (slashMatch) {
    day = Number(slashMatch[1]);
    month = Number(slashMatch[2]);
    year = Number(slashMatch[3]);
  } else {
    const digits = normalizedText.replace(/\D/g, '');

    if (!/^\d{8}$/.test(digits)) {
      return '';
    }

    day = Number(digits.slice(0, 2));
    month = Number(digits.slice(2, 4));
    year = Number(digits.slice(4, 8));
  }

  const date = new Date(year, month - 1, day);

  const isValidDate =
    date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;

  if (!isValidDate) {
    return '';
  }

  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}
