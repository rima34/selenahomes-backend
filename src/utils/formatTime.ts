import { format } from 'date-fns';

export function fDateTime(
  date: string | Date | null | undefined,
  newFormat?: string
): string {
  const fm: string = newFormat || 'MM/dd/yyyy HH:mm:ss';

  // Check if the date is provided and create a Date object
  return date ? format(new Date(date), fm) : '';
}

export const formatDate = (date, locale = 'en-GB') =>
  new Date(date).toLocaleString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
