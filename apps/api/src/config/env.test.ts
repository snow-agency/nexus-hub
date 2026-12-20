import { describe, expect, it } from 'vitest';
import { loadConfig } from './env.js';

const production = {
  NODE_ENV: 'production',
  JWT_SECRET: 'une-vraie-cle',
  CORS_ORIGINS: 'https://app.exemple.com',
};

describe('loadConfig', () => {
  it('exige JWT_SECRET dans tous les environnements', () => {
    expect(() => loadConfig({})).toThrow('JWT_SECRET est manquant');
  });

  it('accepte toutes les origines en développement quand CORS_ORIGINS est vide', () => {
    expect(loadConfig({ JWT_SECRET: 'cle', CORS_ORIGINS: '' }).corsOrigins).toBeNull();
  });

  it('nettoie la liste des origines', () => {
    const { corsOrigins } = loadConfig({
      ...production,
      CORS_ORIGINS: ' https://a.com/ , https://b.com,, ',
    });

    expect(corsOrigins).toEqual(['https://a.com', 'https://b.com']);
  });

  it.each([undefined, '', ' , '])('refuse de démarrer en production sans origine (%j)', (value) => {
    expect(() => loadConfig({ ...production, CORS_ORIGINS: value })).toThrow('CORS_ORIGINS');
  });

  it("refuse la clé d'exemple en production", () => {
    expect(() =>
      loadConfig({ ...production, JWT_SECRET: 'remplacer_par_une_longue_chaine_aleatoire' }),
    ).toThrow("valeur d'exemple");
  });
});
