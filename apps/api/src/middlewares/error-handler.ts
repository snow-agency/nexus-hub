import { Request, Response, NextFunction } from 'express';

const CLIENT_ERROR_MESSAGES: Record<number, string> = {
  400: 'La requête est mal formée.',
  413: 'La requête est trop volumineuse.',
};

/** Statut 4xx porté par les erreurs d'Express et de ses middlewares (ex. JSON invalide). */
function clientErrorStatus(err: unknown): number | null {
  if (!(err instanceof Error) || !('status' in err)) return null;

  const { status } = err;
  return typeof status === 'number' && status >= 400 && status < 500 ? status : null;
}

export function errorHandler(err: unknown, _req: Request, res: Response, next: NextFunction) {
  if (res.headersSent) {
    return next(err);
  }

  const status = clientErrorStatus(err);

  if (status !== null) {
    return res
      .status(status)
      .json({ error: CLIENT_ERROR_MESSAGES[status] ?? 'La requête est invalide.' });
  }

  console.error(err);
  res.status(500).json({ error: 'Une erreur interne est survenue.' });
}
