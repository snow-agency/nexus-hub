/** Jour d'une échéance enregistrée par l'API, au format AAAA-MM-JJ. */
export function toDay(value) {
  return value ? new Date(value).toISOString().slice(0, 10) : '';
}

/** Une échéance est un jour entier : elle n'est dépassée que le lendemain. */
export function isPastDay(value, now = new Date()) {
  return Boolean(value) && toDay(value) < toDay(now);
}
