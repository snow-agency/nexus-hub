import { useState } from 'react';
import { api } from '../../services/api.js';
import { toDay } from '../../utils/dates.js';
import { Field, FormDialog } from '../ui/FormDialog.jsx';
import { inputClass } from '../ui/formStyles.js';

/** Création d'une tâche, ou modification si `task` est fournie. À monter à chaque ouverture. */
export function TaskDialog({ task, projectId, members, onClose, onSaved }) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [dueDay, setDueDay] = useState(toDay(task?.dueDate));
  const [assigneeId, setAssigneeId] = useState('');

  async function handleSubmit() {
    const dueDate = dueDay ? new Date(dueDay).toISOString() : null;

    if (task) {
      await api.patch(`/tasks/${task.id}`, { title: title.trim(), dueDate });
    } else {
      await api.post('/tasks', {
        projectId,
        title: title.trim(),
        dueDate: dueDate ?? undefined,
        assigneeId: assigneeId || undefined,
      });
    }
    await onSaved();
  }

  return (
    <FormDialog
      description={
        task
          ? 'Corrige son intitulé ou son échéance.'
          : 'Ajoute une priorité à la liste « À faire ».'
      }
      onOpenChange={(open) => !open && onClose()}
      onSubmit={handleSubmit}
      open
      submitLabel={task ? 'Enregistrer' : 'Ajouter la tâche'}
      title={task ? 'Modifier la tâche' : 'Nouvelle tâche'}
    >
      <Field label="Intitulé">
        <input
          autoFocus
          className={inputClass}
          maxLength={200}
          minLength={2}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Ex. Préparer la campagne de lancement"
          required
          value={title}
        />
      </Field>
      <Field label="Échéance (optionnel)">
        <input
          className={inputClass}
          onChange={(event) => setDueDay(event.target.value)}
          type="date"
          value={dueDay}
        />
      </Field>
      {!task && members.length > 0 && (
        <Field label="Assignée à (optionnel)">
          <select
            className={inputClass}
            onChange={(event) => setAssigneeId(event.target.value)}
            value={assigneeId}
          >
            <option value="">Non assignée</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
        </Field>
      )}
    </FormDialog>
  );
}
