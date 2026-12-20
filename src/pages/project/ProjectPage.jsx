import { useCallback, useEffect, useState } from 'react';
import { AppSidebar } from '../../components/layout/AppSidebar.jsx';
import { AppHeader } from '../../components/layout/AppHeader.jsx';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { useProject } from '../../context/ProjectContext.jsx';
import { api, getApiErrorMessage } from '../../services/api.js';
import { BmcGrid } from '../../components/bmc/BmcGrid.jsx';
import { Check, Save } from 'lucide-react';

const PHASES = [
  { value: 'IDEE_VALIDATION', label: 'Idée / validation' },
  { value: 'LANCEMENT', label: 'Lancement' },
  { value: 'CROISSANCE', label: 'Croissance' },
];

const EMPTY_FORM = {
  name: '',
  sector: '',
  country: '',
  budgetTotal: '',
  objective: '',
  phase: 'IDEE_VALIDATION',
};

function toForm(project) {
  return {
    name: project.name,
    sector: project.sector,
    country: project.country,
    budgetTotal: String(project.budgetTotal),
    objective: project.objective ?? '',
    phase: project.phase,
  };
}

function ProjectField({ label, value, onChange, ...inputProps }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-gray-600">{label}</span>
      <input
        className="w-full rounded-2xl border-0 bg-bg-light px-4 py-3 text-sm font-semibold text-gray-900 outline-none focus:ring-2 focus:ring-primary"
        onChange={(event) => onChange(event.target.value)}
        value={value}
        {...inputProps}
      />
    </label>
  );
}

export function ProjectPage() {
  const { currentProjectId, refreshProjects } = useProject();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaved, setIsSaved] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadProject = useCallback(async () => {
    if (!currentProjectId) return;
    try {
      const response = await api.get(`/projects/${currentProjectId}`);
      setForm(toForm(response.data));
      setIsSaved(true);
    } catch (loadError) {
      setError(getApiErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  }, [currentProjectId]);

  useEffect(() => {
    setIsLoading(true);
    loadProject();
  }, [loadProject]);

  function updateField(field, value) {
    setIsSaved(false);
    setForm((previous) => ({ ...previous, [field]: value }));
  }

  async function handleSave(event) {
    event.preventDefault();
    if (isSaving) return;

    setError('');
    setIsSaving(true);
    try {
      const response = await api.patch(`/projects/${currentProjectId}`, {
        ...form,
        budgetTotal: Number(form.budgetTotal),
      });
      setForm(toForm(response.data));
      setIsSaved(true);
      await refreshProjects();
    } catch (saveError) {
      setError(getApiErrorMessage(saveError));
    } finally {
      setIsSaving(false);
    }
  }

  const currentPhaseIndex = PHASES.findIndex((item) => item.value === form.phase);

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg-light">
        <p className="text-sm text-gray-500">Chargement...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-light flex text-gray-900 font-sans p-4 md:p-6">
      <div className="max-w-[1440px] mx-auto w-full flex gap-6">
        <AppSidebar />

        <main className="flex-1 space-y-6 overflow-y-auto">
          <AppHeader />
          <form className="space-y-6" onSubmit={handleSave}>
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
              <div className="space-y-1 max-w-2xl">
                <p className="text-[11px] font-bold tracking-wider text-gray-400 uppercase">
                  MON PROJET
                </p>
                <h1 className="text-3xl md:text-4xl font-black text-gray-900 leading-tight">
                  {form.name}
                </h1>
                <p className="text-xs md:text-sm text-gray-600 leading-relaxed pt-1">
                  {form.sector} · {form.country}
                </p>
              </div>
              <Button
                type="submit"
                disabled={isSaved || isSaving}
                className="bg-accent hover:bg-accent-hover text-black font-bold px-6 py-2.5 rounded-xl flex items-center gap-2 self-start shadow-sm"
              >
                {isSaved ? <Check size={16} strokeWidth={2.5} /> : <Save size={16} />}
                {isSaving ? 'Enregistrement...' : isSaved ? 'Enregistré' : 'Enregistrer'}
              </Button>
            </div>

            {error && (
              <p aria-live="polite" className="text-xs font-medium text-red-700">
                {error}
              </p>
            )}

            <div className="grid lg:grid-cols-12 gap-6 items-stretch">
              <Card className="lg:col-span-8 p-6 bg-white border border-gray-200/60 rounded-3xl shadow-sm space-y-5">
                <h3 className="font-extrabold text-base text-gray-900">Carte d'identité</h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <ProjectField
                    label="Nom du projet"
                    onChange={(value) => updateField('name', value)}
                    value={form.name}
                    maxLength={120}
                    minLength={2}
                    required
                  />
                  <ProjectField
                    label="Secteur"
                    onChange={(value) => updateField('sector', value)}
                    value={form.sector}
                    maxLength={120}
                    minLength={2}
                    required
                  />
                  <ProjectField
                    label="Pays pilote"
                    onChange={(value) => updateField('country', value)}
                    value={form.country}
                    maxLength={120}
                    minLength={2}
                    required
                  />
                  <ProjectField
                    label="Budget global (FCFA)"
                    onChange={(value) => updateField('budgetTotal', value)}
                    value={form.budgetTotal}
                    min="0"
                    required
                    step="any"
                    type="number"
                  />
                  <ProjectField
                    label="Objectif"
                    onChange={(value) => updateField('objective', value)}
                    value={form.objective}
                    maxLength={500}
                    placeholder="Ex. 100 commandes / mois"
                  />
                </div>
              </Card>

              <Card className="lg:col-span-4 p-6 bg-white border border-gray-200/60 rounded-3xl shadow-sm space-y-4">
                <div className="space-y-1">
                  <p className="text-[10px] font-bold tracking-wider text-gray-400 uppercase">
                    PHASE DU PROJET
                  </p>
                  <p className="text-xs text-gray-500 leading-relaxed pt-1">
                    Mets à jour la phase quand ton projet avance.
                  </p>
                </div>

                <div className="space-y-2 pt-1">
                  {PHASES.map((item, index) => (
                    <button
                      key={item.value}
                      onClick={() => updateField('phase', item.value)}
                      type="button"
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors ${
                        item.value === form.phase ? 'bg-primary/10' : 'hover:bg-bg-light'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                          index < currentPhaseIndex
                            ? 'bg-success text-white'
                            : index === currentPhaseIndex
                              ? 'bg-primary text-white'
                              : 'bg-gray-200 text-gray-500'
                        }`}
                      >
                        {index < currentPhaseIndex ? (
                          <Check size={14} strokeWidth={3} />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <span
                        className={`text-xs font-bold ${
                          item.value === form.phase ? 'text-primary' : 'text-gray-700'
                        }`}
                      >
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </Card>
            </div>
          </form>
          <BmcGrid projectId={currentProjectId} />
        </main>
      </div>
    </div>
  );
}
