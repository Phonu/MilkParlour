/** SQLite's datetime('now') is UTC without a timezone marker. */
export function formatDate(sqliteDate: string) {
  return new Date(`${sqliteDate.replace(" ", "T")}Z`).toLocaleString();
}
