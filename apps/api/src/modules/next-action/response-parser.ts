export interface ParsedNextAction {
  title: string;
  reason: string;
  impact: string | null;
}

/** Renvoie `null` si l'IA n'a pas respecté le format : mieux vaut garder le texte existant. */
export function parseNextAction(text: string): ParsedNextAction | null {
  const field = (name: string) => text.match(new RegExp(`${name}\\s*:\\s*(.+)`, 'i'))?.[1].trim();

  const title = field('Titre');
  const reason = field('Raison');

  if (!title || !reason) return null;

  return { title, reason, impact: field('Impact') ?? null };
}
