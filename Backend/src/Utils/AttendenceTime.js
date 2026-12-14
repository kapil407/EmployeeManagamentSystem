export const getISTMinutes = (dateObj) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(dateObj);

  const hour = Number(parts.find((p) => p.type === "hour").value);
  const minute = Number(parts.find((p) => p.type === "minute").value);

  return hour * 60 + minute;
};

export const calculateAttendanceStatus = (checkInDate, checkOutDate) => {
  if (!checkInDate || !checkOutDate) return "Absent";

  const inDate = new Date(checkInDate);
  const outDate = new Date(checkOutDate);

  const inMins = getISTMinutes(inDate);
  const outMins = getISTMinutes(outDate);

  // Total kitne minutes kaam kiya (e.g., 210 mins = 3.5 hours)
  const workedMinutes = (outDate - inDate) / (1000 * 60);

  const NINE_THIRTY_AM = 9 * 60 + 30; 
  const ELEVEN_AM = 11 * 60;           
  const FIVE_THIRTY_PM = 17 * 60 + 30; 


  if (inMins >= NINE_THIRTY_AM && inMins <= ELEVEN_AM && outMins >= FIVE_THIRTY_PM) {
    return "Present";
  }

  
  if (workedMinutes >= 210) {
    return "Half-Day";
  }

 
  return "Absent";
};