const amountFormatter = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });

/** Montant arrondi au franc, avec séparateurs de milliers. */
export function formatAmount(amount) {
  return amountFormatter.format(amount ?? 0);
}

/** Deux premières initiales d'un nom, pour les avatars. */
export function initialsOf(name) {
  return (name ?? '?')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
