import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AppSidebar } from '../../components/layout/AppSidebar.jsx';
import { AppHeader } from '../../components/layout/AppHeader.jsx';
import { Card } from '../../components/ui/Card';
import { TaskCard } from '../../components/tasks/TaskCard.jsx';
import { TaskDialog } from '../../components/tasks/TaskDialog.jsx';
import { useProject } from '../../context/ProjectContext.jsx';
import { api, getApiErrorMessage } from '../../services/api.js';
import { Plus } from 'lucide-react';

const FILTER_BY_PARAM = { todo: 'À faire', done: 'Terminé' };
const PARAM_BY_FILTER = { 'À faire': 'todo', Terminé: 'done' };

export function OrganizationPage() {
  const { currentProjectId } = useProject();
  const [searchParams, setSearchParams] = useSearchParams();
  const filter = FILTER_BY_PARAM[searchParams.get('filter')] || 'Toutes';

  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  // `null` : fenêtre fermée ; `{ task }` : modification ; `{ task: null }` : création.
  const [taskDialog, setTaskDialog] = useState(null);
  const [members, setMembers] = useState([]);

  const loadTasks = useCallback(async () => {
    if (!currentProjectId) return;
    try {
      const [tasksResponse, teamResponse] = await Promise.all([
        api.get(`/tasks/project/${currentProjectId}`),
        api.get(`/team/project/${currentProjectId}`),
      ]);
      setTasks(tasksResponse.data);
      setMembers(teamResponse.data.members);
    } catch (loadError) {
      setError(getApiErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  }, [currentProjectId]);

  useEffect(() => {
    setIsLoading(true);
    loadTasks();
  }, [loadTasks]);

  function setFilter(nextFilter) {
    const nextParam = PARAM_BY_FILTER[nextFilter];
    setSearchParams(nextParam ? { filter: nextParam } : {}, { replace: true });
  }

  async function toggleStatus(task) {
    const nextStatus = task.status === 'FAIT' ? 'A_FAIRE' : 'FAIT';
    try {
      await api.patch(`/tasks/${task.id}/status`, { status: nextStatus });
      await loadTasks();
    } catch (toggleError) {
      setError(getApiErrorMessage(toggleError));
    }
  }

  async function assignTask(task, assigneeId) {
    try {
      await api.patch(`/tasks/${task.id}/assignee`, { assigneeId: assigneeId || null });
      await loadTasks();
    } catch (assignError) {
      setError(getApiErrorMessage(assignError));
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Supprimer la tâche « ${task.title} » ?`)) return;
    try {
      await api.delete(`/tasks/${task.id}`);
      await loadTasks();
    } catch (deleteError) {
      setError(getApiErrorMessage(deleteError));
    }
  }

  const taskCardProps = {
    members,
    onToggle: toggleStatus,
    onAssign: assignTask,
    onEdit: (task) => setTaskDialog({ task }),
    onDelete: deleteTask,
  };

  const todoTasks = tasks.filter((task) => task.status === 'A_FAIRE');
  const doneTasks = tasks.filter((task) => task.status === 'FAIT');

  return (
    <div className="min-h-screen bg-bg-light flex text-gray-900 font-sans p-4 md:p-6">
      <div className="max-w-[1440px] mx-auto w-full flex gap-6">
        <AppSidebar />

        <main className="flex-1 space-y-6 overflow-y-auto">
          <AppHeader />

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <p className="text-[11px] font-bold tracking-wider text-gray-400 uppercase">
                ORGANISATION
              </p>
              <h1 className="text-3xl md:text-4xl font-black text-gray-900 leading-tight">
                La semaine reste simple quand chacun voit l'essentiel.
              </h1>
              <p className="text-xs md:text-sm text-gray-600 leading-relaxed pt-1">
                Planifie tes tâches et avance sans perdre de vue les échéances.
              </p>
            </div>
            <button
              onClick={() => setTaskDialog({ task: null })}
              className="flex items-center gap-2 self-start rounded-full bg-warning px-5 py-2.5 font-bold text-black shadow-sm transition-colors hover:bg-warning-hover"
              type="button"
            >
              <Plus size={18} strokeWidth={2.5} /> Nouvelle tâche
            </button>
          </div>

          {error && (
            <p aria-live="polite" className="text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-2">
            {['Toutes', 'À faire', 'Terminé'].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  filter === tab
                    ? 'bg-dark text-white'
                    : 'bg-white/80 text-gray-600 hover:bg-white border border-gray-200/60'
                }`}
                type="button"
              >
                {tab}
              </button>
            ))}
          </div>

          {isLoading ? (
            <p className="text-xs text-gray-400">Chargement...</p>
          ) : (
            <div
              className={`grid grid-cols-1 gap-6 pt-2 ${filter === 'Toutes' ? 'md:grid-cols-2' : 'md:grid-cols-1'}`}
            >
              {(filter === 'Toutes' || filter === 'À faire') && (
                <Card className="p-5 bg-white border border-gray-200/60 rounded-3xl shadow-sm space-y-4">
                  <div className="flex justify-between items-center pb-1">
                    <h3 className="font-extrabold text-sm text-gray-900">À faire</h3>
                    <span className="w-5 h-5 rounded-full bg-bg-light text-gray-500 text-xs font-bold flex items-center justify-center">
                      {todoTasks.length}
                    </span>
                  </div>
                  {todoTasks.length === 0 && (
                    <p className="text-xs text-gray-400">Aucune tâche en attente.</p>
                  )}
                  {todoTasks.map((task) => (
                    <TaskCard key={task.id} task={task} {...taskCardProps} />
                  ))}
                </Card>
              )}

              {(filter === 'Toutes' || filter === 'Terminé') && (
                <Card className="p-5 bg-white border border-gray-200/60 rounded-3xl shadow-sm space-y-4">
                  <div className="flex justify-between items-center pb-1">
                    <h3 className="font-extrabold text-sm text-gray-900">Terminé</h3>
                    <span className="w-5 h-5 rounded-full bg-bg-light text-gray-500 text-xs font-bold flex items-center justify-center">
                      {doneTasks.length}
                    </span>
                  </div>
                  {doneTasks.length === 0 && (
                    <p className="text-xs text-gray-400">Rien de terminé pour l'instant.</p>
                  )}
                  {doneTasks.map((task) => (
                    <TaskCard key={task.id} task={task} {...taskCardProps} />
                  ))}
                </Card>
              )}
            </div>
          )}
        </main>
      </div>
      {taskDialog && (
        <TaskDialog
          members={members}
          onClose={() => setTaskDialog(null)}
          onSaved={loadTasks}
          projectId={currentProjectId}
          task={taskDialog.task}
        />
      )}
    </div>
  );
}
