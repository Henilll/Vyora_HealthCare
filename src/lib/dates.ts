/**
 * Deterministic date/number formatting — NO locale APIs.
 *
 * `toLocaleDateString` / `toLocaleString` render differently in Node (server)
 * vs the browser (client) — e.g. Node's en-IN gives "Mon, 21 Dec, 2026"
 * while Chrome gives "Mon, 21 Dec 2026". That mismatch is a React hydration
 * failure. Every date/number that appears in rendered HTML must go through
 * these helpers, which build the string manually from fixed name arrays.
 */

const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAYS_LONG = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** "Mon, 21 Dec 2026" — the one format used for booking dates everywhere. */
export function formatShortDate(d: Date): string {
  return `${DAYS_SHORT[d.getDay()]}, ${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

/** "Mon 21" — short chart-axis label. */
export function formatShortDay(d: Date): string {
  return `${DAYS_SHORT[d.getDay()]} ${d.getDate()}`;
}

/** "Monday, 21 December 2026" */
export function formatLongDate(d: Date): string {
  return `${DAYS_LONG[d.getDay()]}, ${d.getDate()} ${MONTHS_LONG[d.getMonth()]} ${d.getFullYear()}`;
}

/** "21 Dec 2026" */
export function formatDayMonthYear(d: Date): string {
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}`;
}

/** "21 Dec 2026, 10:30 am" */
export function formatDateTime(d: Date): string {
  const h = d.getHours();
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  const ampm = h < 12 ? "am" : "pm";
  return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]} ${d.getFullYear()}, ${hour12}:${String(d.getMinutes()).padStart(2, "0")} ${ampm}`;
}

/** Indian digit grouping: 1234567 -> "12,34,567". Same result as
    n.toLocaleString("en-IN") but identical on server and client. */
export function formatIndianNumber(n: number): string {
  const [int, dec] = String(n).split(".");
  const last3 = int.slice(-3);
  const rest = int.slice(0, -3);
  const grouped = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
  return (grouped ? `${grouped},${last3}` : last3) + (dec ? `.${dec}` : "");
}
