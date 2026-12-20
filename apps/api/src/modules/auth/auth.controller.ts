import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { Prisma } from '@prisma/client';
import { prisma } from '../../db/prisma.js';
import { registerSchema, loginSchema } from './auth.schema.js';
import { JWT_SECRET } from '../../config/env.js';
import { AuthRequest } from '../../middlewares/auth.middleware.js';

const BCRYPT_COST = 10;
const UNKNOWN_USER_HASH = bcrypt.hashSync('compte-inexistant', BCRYPT_COST);

/**
 * Les emails sont enregistrés en minuscules. L'adresse exacte est essayée d'abord pour les anciens
 * comptes qui ne différaient que par les majuscules et n'ont pas pu être normalisés.
 */
async function findUserByEmail(email: string) {
  return (
    (await prisma.user.findUnique({ where: { email } })) ??
    (await prisma.user.findUnique({ where: { email: email.toLowerCase() } }))
  );
}

export async function register(req: Request, res: Response) {
  const result = registerSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({ error: result.error.issues[0].message });
  }

  const { email, password, name } = result.data;
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  try {
    const user = await prisma.user.create({
      data: { email, passwordHash, name },
    });

    res.status(201).json({ id: user.id, email: user.email, name: user.name });
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      return res.status(400).json({ error: 'Cet email est déjà utilisé.' });
    }
    throw err;
  }
}

export async function login(req: Request, res: Response) {
  const result = loginSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({ error: result.error.issues[0].message });
  }

  const { email, password } = result.data;

  const user = await findUserByEmail(email);

  // Sans compte, on compare quand même : le temps de réponse ne révèle pas si l'email existe.
  const passwordValid = await bcrypt.compare(password, user?.passwordHash ?? UNKNOWN_USER_HASH);
  if (!user || !passwordValid) {
    return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
  }

  const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '7d' });

  res.json({
    token,
    user: { id: user.id, email: user.email, name: user.name },
  });
}

export async function getMe(req: AuthRequest, res: Response) {
  const user = await prisma.user.findUnique({
    where: { id: req.userId as string },
    select: { id: true, email: true, name: true },
  });

  if (!user) {
    return res.status(404).json({ error: 'Utilisateur introuvable.' });
  }

  res.json(user);
}
