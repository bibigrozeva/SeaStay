const datePattern = /^\d{4}-\d{2}-\d{2}$/;

export const parseDateInput = (value: string) => {
  if (!datePattern.test(value)) return null;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const toDateInputValue = (date: Date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const getNights = (checkIn: string, checkOut: string) => {
  const start = parseDateInput(checkIn);
  const end = parseDateInput(checkOut);
  if (!start || !end) return 0;
  return Math.max(0, Math.round((end.getTime() - start.getTime()) / 86400000));
};

export const getStayDates = (checkIn: string, checkOut: string) => {
  const start = parseDateInput(checkIn);
  const end = parseDateInput(checkOut);
  if (!start || !end || end <= start) return [];

  const dates: string[] = [];
  const cursor = new Date(start);

  while (cursor < end) {
    dates.push(toDateInputValue(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }

  return dates;
};

export const rangesOverlap = (firstStart: string, firstEnd: string, secondStart: string, secondEnd: string) => {
  const startA = parseDateInput(firstStart);
  const endA = parseDateInput(firstEnd);
  const startB = parseDateInput(secondStart);
  const endB = parseDateInput(secondEnd);
  if (!startA || !endA || !startB || !endB) return false;
  return startA < endB && startB < endA;
};
