import { describe, expect, it } from 'vitest';
import { loginSchema, registerSchema } from './auth.schema.js';

describe('registerSchema', () => {
  it('accepte un utilisateur valide', () => {
    const result = registerSchema.safeParse({
      email: 'ada@nexus.hub',
      password: 'secret-1',
      name: 'Ada',
    });

    expect(result.success).toBe(true);
  });

  it('rejette un mot de passe trop court', () => {
    const result = registerSchema.safeParse({
      email: 'ada@nexus.hub',
      password: '123',
      name: 'Ada',
    });

    expect(result.success).toBe(false);
  });

  it('normalise l’email', () => {
    const result = registerSchema.safeParse({
      email: ' Ada@Nexus.HUB ',
      password: 'secret-1',
      name: 'Ada',
    });

    expect(result.data?.email).toBe('ada@nexus.hub');
  });

  it('rejette un mot de passe que bcrypt tronquerait', () => {
    const base = { email: 'ada@nexus.hub', name: 'Ada' };

    expect(registerSchema.safeParse({ ...base, password: 'a'.repeat(72) }).success).toBe(true);
    expect(registerSchema.safeParse({ ...base, password: 'é'.repeat(37) }).success).toBe(false);
  });

  it('rejette un email invalide', () => {
    const result = registerSchema.safeParse({
      email: 'pas-un-email',
      password: 'secret-1',
      name: 'Ada',
    });

    expect(result.success).toBe(false);
  });
});

describe('loginSchema', () => {
  it('exige email et mot de passe', () => {
    expect(loginSchema.safeParse({ email: 'ada@nexus.hub' }).success).toBe(false);
    expect(loginSchema.safeParse({ email: 'ada@nexus.hub', password: 'secret-1' }).success).toBe(
      true,
    );
  });
});
