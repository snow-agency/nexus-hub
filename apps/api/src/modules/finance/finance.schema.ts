import { z } from 'zod';
import { MAX_AMOUNT, MAX_AMOUNT_MESSAGE } from '../../shared/money.js';

export const TRANSACTION_CATEGORIES = [
  'MARKETING',
  'DEVELOPPEMENT',
  'LOGISTIQUE',
  'SALAIRES',
  'LOYER',
  'MATERIEL',
  'ADMINISTRATIF',
  'AUTRE',
] as const;

export const createTransactionSchema = z.object({
  projectId: z.string().uuid("L'identifiant du projet est invalide."),
  type: z.enum(['DEPENSE', 'REVENU'], {
    message: 'Le type doit être DEPENSE ou REVENU.',
  }),
  amount: z
    .number()
    .positive('Le montant doit être un nombre positif.')
    .max(MAX_AMOUNT, MAX_AMOUNT_MESSAGE),
  label: z.string().trim().max(120, 'Le libellé ne peut pas dépasser 120 caractères.').optional(),
  category: z
    .enum(TRANSACTION_CATEGORIES, {
      message: `La catégorie doit être l'une de : ${TRANSACTION_CATEGORIES.join(', ')}.`,
    })
    .optional(),
  date: z.string().datetime('La date doit être au format ISO (ex. 2026-09-22T10:00:00.000Z).'),
});
