
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('fa-IR', {
    style: 'decimal',
    maximumFractionDigits: 0,
  }).format(value);
};

export const formatPercentage = (value: number): string => {
  return new Intl.NumberFormat('fa-IR', {
    style: 'percent',
    maximumFractionDigits: 2,
  }).format(value / 100);
};

export const addMonthsToDate = (dateStr: string, months: number): Date => {
  const d = new Date(dateStr);
  d.setMonth(d.getMonth() + months);
  return d;
};

// --- Jalaali Conversion Logic (Lightweight) ---

const g_days_in_month = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const j_days_in_month = [31, 31, 31, 31, 31, 31, 30, 30, 30, 30, 30, 29];

export const gregorianToJalaali = (g_y: number, g_m: number, g_d: number) => {
  g_y = parseInt(String(g_y));
  g_m = parseInt(String(g_m));
  g_d = parseInt(String(g_d));
  const gy = g_y - 1600;
  const gm = g_m - 1;
  const gd = g_d - 1;

  let g_day_no = 365 * gy + Math.floor((gy + 3) / 4) - Math.floor((gy + 99) / 100) + Math.floor((gy + 399) / 400);

  for (let i = 0; i < gm; ++i) g_day_no += g_days_in_month[i];
  if (gm > 1 && ((gy % 4 === 0 && gy % 100 !== 0) || (gy % 400 === 0))) ++g_day_no;
  g_day_no += gd;

  let j_day_no = g_day_no - 79;
  const j_np = Math.floor(j_day_no / 12053);
  j_day_no %= 12053;

  let jy = 979 + 33 * j_np + 4 * Math.floor(j_day_no / 1461);
  j_day_no %= 1461;

  if (j_day_no >= 366) {
    jy += Math.floor((j_day_no - 1) / 365);
    j_day_no = (j_day_no - 1) % 365;
  }

  let jm, jd;
  for (let i = 0; i < 11 && j_day_no >= j_days_in_month[i]; ++i) {
    j_day_no -= j_days_in_month[i];
    jm = i + 1;
  }
  jm = (jm || 0) + 1; // Fix logic if loop didn't run or completed
  // Actually simpler loop logic:
  let k = 0;
  while (k < 11 && j_day_no >= j_days_in_month[k]){
     j_day_no -= j_days_in_month[k];
     k++;
  }
  jm = k + 1;
  jd = j_day_no + 1;

  return { jy, jm, jd };
};

export const jalaaliToGregorian = (j_y: number, j_m: number, j_d: number) => {
  j_y = parseInt(String(j_y));
  j_m = parseInt(String(j_m));
  j_d = parseInt(String(j_d));
  
  const jy = j_y - 979;
  const jm = j_m - 1;
  const jd = j_d - 1;

  let j_day_no = 365 * jy + Math.floor(jy / 33) * 8 + Math.floor((jy % 33 + 3) / 4);
  for (let i = 0; i < jm; ++i) j_day_no += j_days_in_month[i];
  j_day_no += jd;

  let g_day_no = j_day_no + 79;

  let gy = 1600 + 400 * Math.floor(g_day_no / 146097);
  g_day_no = g_day_no % 146097;

  let leap = true;
  if (g_day_no >= 36525) {
    g_day_no--;
    gy += 100 * Math.floor(g_day_no / 36524);
    g_day_no = g_day_no % 36524;

    if (g_day_no >= 365) {
      g_day_no++;
    } else {
      leap = false;
    }
  }

  gy += 4 * Math.floor(g_day_no / 1461);
  g_day_no %= 1461;

  if (g_day_no >= 366) {
    leap = false;
    g_day_no--;
    gy += Math.floor(g_day_no / 365);
    g_day_no = g_day_no % 365;
  }

  let gm, gd;
  for (let i = 0; i < 11; ++i) {
      let days = g_days_in_month[i];
      if (i === 1 && leap) days++;
      if (g_day_no >= days) {
          g_day_no -= days;
      } else {
          gm = i + 1;
          gd = g_day_no + 1;
          return { gy, gm, gd };
      }
  }
  gm = 12;
  gd = g_day_no + 1;
  return { gy, gm, gd };
};

export const toPersianDate = (dateStr: string): string => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const j = gregorianToJalaali(date.getFullYear(), date.getMonth() + 1, date.getDate());
  return `${j.jy}/${j.jm}/${j.jd}`;
};

export const calculateEndDate = (startDate: string, durationYears: number, durationMonths: number): string => {
    const totalMonths = (durationYears * 12) + durationMonths;
    const start = new Date(startDate);
    // Subtract 1 day to get correct end date (e.g., Jan 1 to Dec 31)
    const end = new Date(start.setMonth(start.getMonth() + totalMonths));
    end.setDate(end.getDate() - 1); 
    return end.toISOString().split('T')[0];
};

export const PERSIAN_MONTHS = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'
];
