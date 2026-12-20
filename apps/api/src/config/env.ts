const PLACEHOLDER_JWT_SECRET = 'remplacer_par_une_longue_chaine_aleatoire';

export interface AppConfig {
  jwtSecret: string;
  /** `null` : toutes les origines sont acceptées (hors production uniquement). */
  corsOrigins: string[] | null;
}

function parseOrigins(value: string | undefined): string[] {
  return (value ?? '')
    .split(',')
    .map((origin) => origin.trim().replace(/\/+$/, ''))
    .filter(Boolean);
}

/** Lit et vérifie la configuration : en production, un réglage dangereux empêche le démarrage. */
export function loadConfig(env: NodeJS.ProcessEnv): AppConfig {
  const isProduction = env.NODE_ENV === 'production';
  const jwtSecret = env.JWT_SECRET;
  const corsOrigins = parseOrigins(env.CORS_ORIGINS);

  if (!jwtSecret) {
    throw new Error(
      'JWT_SECRET est manquant dans le fichier .env. Le serveur ne peut pas démarrer.',
    );
  }

  if (isProduction && jwtSecret === PLACEHOLDER_JWT_SECRET) {
    throw new Error("JWT_SECRET contient encore la valeur d'exemple de .env.example.");
  }

  if (isProduction && corsOrigins.length === 0) {
    throw new Error(
      "CORS_ORIGINS est obligatoire en production : indique l'adresse du frontend (ex. https://app.exemple.com).",
    );
  }

  return { jwtSecret, corsOrigins: corsOrigins.length > 0 ? corsOrigins : null };
}

const config = loadConfig(process.env);

export const JWT_SECRET = config.jwtSecret;
export const CORS_ORIGINS = config.corsOrigins;
