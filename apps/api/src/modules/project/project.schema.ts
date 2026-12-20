import { z } from 'zod';
import { MAX_AMOUNT, MAX_AMOUNT_MESSAGE } from '../../shared/money.js';

const text = (tooShort: string) =>
  z.string().trim().min(2, tooShort).max(120, 'Ce champ ne peut pas dépasser 120 caractères.');

/** Champs d'identité du projet, communs à la création, à l'onboarding et à la modification. */
export const projectIdentityFields = {
  name: text('Le nom du projet doit contenir au moins 2 caractères.'),
  sector: text('Le secteur est requis.'),
  country: text('Le pays est requis.'),
};

const objective = z
  .string()
  .trim()
  .max(500, "L'objectif ne peut pas dépasser 500 caractères.")
  .transform((value) => value || null);

export const createProjectSchema = z.object({
  ...projectIdentityFields,
  budgetTotal: z
    .number()
    .positive('Le budget doit être un nombre positif.')
    .max(MAX_AMOUNT, MAX_AMOUNT_MESSAGE),
  objective: objective.optional(),
});

export const updateProjectSchema = z
  .object({
    ...projectIdentityFields,
    budgetTotal: z
      .number()
      .nonnegative('Le budget ne peut pas être négatif.')
      .max(MAX_AMOUNT, MAX_AMOUNT_MESSAGE),
    objective,
    phase: z.enum(['IDEE_VALIDATION', 'LANCEMENT', 'CROISSANCE'], {
      message: 'La phase doit être IDEE_VALIDATION, LANCEMENT ou CROISSANCE.',
    }),
  })
  .partial()
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: 'Fournis au moins un champ à modifier.',
  });
