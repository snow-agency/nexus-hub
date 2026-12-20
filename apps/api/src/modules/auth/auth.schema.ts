import { z } from 'zod';

// bcrypt ignore tout ce qui dépasse 72 octets : on refuse plutôt que de tronquer en silence.
const BCRYPT_MAX_BYTES = 72;

const newPassword = z
  .string()
  .min(8, 'Le mot de passe doit contenir au moins 8 caractères.')
  .refine((value) => Buffer.byteLength(value) <= BCRYPT_MAX_BYTES, {
    message: 'Le mot de passe est trop long (72 octets maximum).',
  });

export const registerSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email invalide.').max(254, 'Email invalide.'),
  password: newPassword,
  name: z
    .string()
    .trim()
    .min(2, 'Le nom doit contenir au moins 2 caractères.')
    .max(120, 'Le nom ne peut pas dépasser 120 caractères.'),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Email invalide.'),
  password: z.string().min(1, 'Mot de passe requis.'),
});
