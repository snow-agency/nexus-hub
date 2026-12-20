import { describe, expect, it } from 'vitest';
import { parseNextAction } from './response-parser.js';

describe('parseNextAction', () => {
  it("extrait le titre, la raison et l'impact quand le format est respecté", () => {
    const text = `Titre : Réduire les dépenses
Raison : Le budget est presque épuisé.
Impact : Permet d'éviter un dépassement complet.`;

    const result = parseNextAction(text);

    expect(result?.title).toBe('Réduire les dépenses');
    expect(result?.reason).toBe('Le budget est presque épuisé.');
    expect(result?.impact).toBe("Permet d'éviter un dépassement complet.");
  });

  it.each(['Réponse mal formée sans les bons mots-clés.', 'Titre : Réduire les dépenses', ''])(
    'refuse une réponse incomplète : « %s »',
    (text) => {
      expect(parseNextAction(text)).toBeNull();
    },
  );

  it('accepte une réponse sans impact', () => {
    expect(parseNextAction('Titre : Trier les factures\nRaison : Le budget est serré.')).toEqual({
      title: 'Trier les factures',
      reason: 'Le budget est serré.',
      impact: null,
    });
  });

  it("fonctionne même si les lignes ne sont pas dans l'ordre habituel", () => {
    const text = `Impact : Débloque la suite.
Titre : Valider l'étude de marché
Raison : Le positionnement n'est pas confirmé.`;

    const result = parseNextAction(text);

    expect(result?.title).toBe("Valider l'étude de marché");
    expect(result?.reason).toBe("Le positionnement n'est pas confirmé.");
    expect(result?.impact).toBe('Débloque la suite.');
  });
});
