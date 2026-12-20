import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { HomePage } from './HomePage.jsx';

describe('HomePage', () => {
  it.each(['Créer mon espace', 'Construire mon plan', 'C’est parti', "S'inscrire"])(
    '« %s » mène à l’inscription',
    (name) => {
      render(
        <MemoryRouter>
          <HomePage />
        </MemoryRouter>,
      );

      expect(screen.getByRole('link', { name })).toHaveAttribute('href', '/register');
    },
  );
});
