/**
 * Une échéance est un jour, enregistré à minuit UTC : elle n'est dépassée que le lendemain.
 * Renvoie le début du jour courant ; toute échéance antérieure est en retard.
 */
export function startOfToday(now: Date): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}
