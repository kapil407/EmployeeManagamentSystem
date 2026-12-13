function fieldDate(value) {
  return value instanceof Date && Number.isFinite(value.getTime()) ? value : new Date();
}

export function pickerFields(value, mode) {
  const date = fieldDate(value);
  const pad = (number) => String(number).padStart(2, "0");
  return mode === "time"
    ? { hour: pad(date.getHours()), minute: pad(date.getMinutes()) }
    : { year: String(date.getFullYear()), month: pad(date.getMonth() + 1), day: pad(date.getDate()) };
}

function dayNumber(value) {
  return value.getFullYear() * 10000 + (value.getMonth() + 1) * 100 + value.getDate();
}

export function parsePickerFields(fields, mode, value, minimumDate, maximumDate) {
  const date = new Date(fieldDate(value).getTime());
  if (mode === "time") {
    const { hour, minute } = fields;
    if (!/^\d{1,2}$/.test(hour) || !/^\d{1,2}$/.test(minute) || Number(hour) > 23 || Number(minute) > 59) {
      return { error: "Enter a valid time in 24-hour format." };
    }
    date.setHours(Number(hour), Number(minute), 0, 0);
  } else {
    const { year, month, day } = fields;
    if (!/^\d{4}$/.test(year) || !/^\d{1,2}$/.test(month) || !/^\d{1,2}$/.test(day) || Number(year) < 1) {
      return { error: "Enter a valid year, month and day." };
    }
    date.setFullYear(Number(year), Number(month) - 1, Number(day));
    if (date.getFullYear() !== Number(year) || date.getMonth() !== Number(month) - 1 || date.getDate() !== Number(day)) {
      return { error: "Enter a valid calendar date." };
    }
    if ((minimumDate && dayNumber(date) < dayNumber(minimumDate)) ||
        (maximumDate && dayNumber(date) > dayNumber(maximumDate))) {
      return { error: "Choose a date within the allowed range." };
    }
  }
  return { date };
}
