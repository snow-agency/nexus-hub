import { Calendar, Check, Pencil, Trash2 } from 'lucide-react';
import { isPastDay } from '../../utils/dates.js';
import { initialsOf } from '../../utils/format.js';

export function TaskCard({ task, members, onToggle, onAssign, onEdit, onDelete }) {
  const overdue = task.status === 'A_FAIRE' && isPastDay(task.dueDate);

  return (
    <div className="space-y-3 rounded-2xl bg-bg-light p-4">
      <div className="flex items-start justify-between gap-2">
        <p
          className={`text-xs font-bold leading-snug ${task.status === 'FAIT' ? 'text-gray-400 line-through' : 'text-gray-900'}`}
        >
          {task.title}
        </p>
        <button
          aria-label={task.status === 'FAIT' ? 'Remettre à faire' : 'Marquer comme fait'}
          className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border ${
            task.status === 'FAIT'
              ? 'border-success bg-success text-white'
              : 'border-gray-300 text-transparent hover:border-primary'
          }`}
          onClick={() => onToggle(task)}
          type="button"
        >
          <Check size={12} strokeWidth={3} />
        </button>
      </div>
      {task.dueDate && (
        <div
          className={`flex items-center gap-1.5 text-[10px] font-medium ${overdue ? 'text-danger' : 'text-gray-400'}`}
        >
          <Calendar size={12} />
          <span>
            {overdue ? 'En retard · ' : ''}
            {new Date(task.dueDate).toLocaleDateString('fr-FR')}
          </span>
        </div>
      )}
      {members.length > 0 && (
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${
              task.assignee ? 'bg-primary text-white' : 'bg-gray-200 text-gray-400'
            }`}
          >
            {task.assignee ? initialsOf(task.assignee.name) : '–'}
          </span>
          <select
            aria-label={`Assigner « ${task.title} »`}
            className="min-w-0 flex-1 rounded-md border border-gray-200 bg-white px-2 py-1 text-[10px] text-gray-600"
            onChange={(event) => onAssign(task, event.target.value)}
            value={task.assigneeId ?? ''}
          >
            <option value="">Non assignée</option>
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="flex justify-end gap-1">
        <button
          aria-label={`Modifier « ${task.title} »`}
          className="rounded-full p-2 text-gray-500 hover:bg-gray-200/60 hover:text-gray-900"
          onClick={() => onEdit(task)}
          type="button"
        >
          <Pencil aria-hidden="true" size={14} />
        </button>
        <button
          aria-label={`Supprimer « ${task.title} »`}
          className="rounded-full p-2 text-gray-500 hover:bg-gray-200/60 hover:text-danger"
          onClick={() => onDelete(task)}
          type="button"
        >
          <Trash2 aria-hidden="true" size={14} />
        </button>
      </div>
    </div>
  );
}
