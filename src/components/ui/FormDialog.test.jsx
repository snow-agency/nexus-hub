import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { FormDialog } from './FormDialog.jsx';

function renderDialog(onSubmit) {
  const onOpenChange = vi.fn();
  render(
    <FormDialog
      description="Description"
      onOpenChange={onOpenChange}
      onSubmit={onSubmit}
      open
      title="Titre"
    >
      <input aria-label="Nom" defaultValue="Aminata" />
    </FormDialog>,
  );
  return { onOpenChange, submit: () => screen.getByText(/^Enregistre/) };
}

describe('FormDialog', () => {
  it("n'envoie qu'une fois malgré un double clic, puis se ferme", async () => {
    let finish;
    const onSubmit = vi.fn(() => new Promise((resolve) => (finish = resolve)));
    const { onOpenChange, submit } = renderDialog(onSubmit);

    fireEvent.click(submit());
    expect(submit()).toBeDisabled();
    fireEvent.submit(submit().closest('form'));
    expect(onSubmit).toHaveBeenCalledOnce();

    await act(async () => finish());
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
  });

  it("affiche l'erreur dans la fenêtre et conserve la saisie", async () => {
    const error = { response: { data: { error: 'Montant refusé.' } } };
    const { onOpenChange, submit } = renderDialog(() => Promise.reject(error));

    fireEvent.click(submit());

    expect(await screen.findByRole('alert')).toHaveTextContent('Montant refusé.');
    expect(screen.getByLabelText('Nom')).toHaveValue('Aminata');
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(submit()).toBeEnabled();
  });
});
