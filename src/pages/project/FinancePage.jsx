import { useCallback, useEffect, useMemo, useState } from 'react';
import { Card } from '../../components/ui/Card';
import { Field, FormDialog } from '../../components/ui/FormDialog.jsx';
import { inputClass } from '../../components/ui/formStyles.js';
import { AppSidebar } from '../../components/layout/AppSidebar.jsx';
import { AppHeader } from '../../components/layout/AppHeader.jsx';
import { useProject } from '../../context/ProjectContext.jsx';
import { api, getApiErrorMessage } from '../../services/api.js';
import { formatAmount } from '../../utils/format.js';
import { Plus, Trash2 } from 'lucide-react';

const CATEGORY_LABELS = {
  MARKETING: 'Marketing',
  DEVELOPPEMENT: 'Développement',
  LOGISTIQUE: 'Logistique',
  SALAIRES: 'Salaires',
  LOYER: 'Loyer',
  MATERIEL: 'Matériel',
  ADMINISTRATIF: 'Administratif',
  AUTRE: 'Autre',
};

const DONUT_COLORS = [
  'text-primary',
  'text-warning',
  'text-success',
  'text-danger',
  'text-accent-hover',
  'text-dark',
  'text-gray-400',
  'text-gray-600',
];

function todayISODate() {
  return new Date().toISOString().slice(0, 10);
}

const EMPTY_TRANSACTIONS = [];

export function FinancePage() {
  const { currentProjectId } = useProject();

  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [type, setType] = useState('DEPENSE');
  const [category, setCategory] = useState('AUTRE');
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayISODate());

  const loadData = useCallback(async () => {
    if (!currentProjectId) return;
    try {
      const [summaryResponse, categoriesResponse] = await Promise.all([
        api.get(`/finance/project/${currentProjectId}`),
        api.get('/finance/categories'),
      ]);
      setSummary(summaryResponse.data);
      setCategories(categoriesResponse.data.categories);
    } catch (loadError) {
      setError(getApiErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  }, [currentProjectId]);

  useEffect(() => {
    setIsLoading(true);
    loadData();
  }, [loadData]);

  async function handleSubmit() {
    await api.post('/finance', {
      projectId: currentProjectId,
      type,
      label: label.trim() || undefined,
      amount: Number(amount),
      category,
      date: new Date(date).toISOString(),
    });
    setLabel('');
    setAmount('');
    setType('DEPENSE');
    setCategory('AUTRE');
    setDate(todayISODate());
    await loadData();
  }

  async function handleDelete(operation) {
    const name = operation.label ?? CATEGORY_LABELS[operation.category] ?? 'Autre';
    if (!window.confirm(`Supprimer l'opération « ${name} » ?`)) return;
    setError('');
    try {
      await api.delete(`/finance/${operation.id}`);
      await loadData();
    } catch (deleteError) {
      setError(getApiErrorMessage(deleteError));
    }
  }

  const transactions = summary?.transactions ?? EMPTY_TRANSACTIONS;
  const totalDepenses = summary?.totalDepenses ?? 0;
  const totalRevenus = summary?.totalRevenus ?? 0;
  const budgetTotal = summary?.budgetTotal ?? 0;
  const budgetRestant = summary?.budgetRestant ?? 0;
  const consumedPercentage = budgetTotal > 0 ? Math.round((totalDepenses / budgetTotal) * 100) : 0;

  const categoryTotals = useMemo(() => {
    const totals = new Map();
    for (const transaction of transactions) {
      if (transaction.type !== 'DEPENSE') continue;
      const key = transaction.category ?? 'AUTRE';
      totals.set(key, (totals.get(key) ?? 0) + Number(transaction.amount));
    }
    return Array.from(totals.entries())
      .map(([key, value], index) => ({
        name: CATEGORY_LABELS[key] ?? key,
        amount: value,
        color: DONUT_COLORS[index % DONUT_COLORS.length],
      }))
      .sort((a, b) => b.amount - a.amount);
  }, [transactions]);

  const donutSegments = categoryTotals.map((segment, index) => {
    const percentage = totalDepenses > 0 ? (segment.amount / totalDepenses) * 100 : 0;
    const offset = categoryTotals
      .slice(0, index)
      .reduce(
        (total, previous) =>
          total + (totalDepenses > 0 ? (previous.amount / totalDepenses) * 100 : 0),
        0,
      );
    return { ...segment, percentage, offset };
  });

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

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <p className="text-[11px] font-bold tracking-wider text-gray-400 uppercase">
                FINANCE
              </p>
              <h1 className="text-3xl md:text-4xl font-black text-gray-900 leading-tight">
                Chaque franc a une mission.
              </h1>
              <p className="text-xs md:text-sm text-gray-600 leading-relaxed pt-1">
                Suis les dépenses et les revenus, protège ta trésorerie.
              </p>
            </div>
            <button
              onClick={() => setIsDialogOpen(true)}
              type="button"
              className="bg-warning hover:bg-warning-hover text-black font-bold px-5 py-2.5 rounded-full flex items-center gap-2 self-start shadow-sm"
            >
              <Plus size={18} strokeWidth={2.5} /> Ajouter une opération
            </button>
          </div>

          {error && (
            <p aria-live="polite" className="text-xs font-medium text-red-700">
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-white/60 border border-gray-200/60 rounded-2xl space-y-1">
              <p className="text-[11px] text-gray-400 font-medium">Budget restant</p>
              <p className="text-2xl font-black text-success">{formatAmount(budgetRestant)}</p>
              <p className="text-[10px] text-gray-400">FCFA</p>
            </div>

            <div className="p-4 bg-white/60 border border-gray-200/60 rounded-2xl space-y-1">
              <p className="text-[11px] text-gray-400 font-medium">Dépenses totales</p>
              <p className="text-2xl font-black text-danger">{formatAmount(totalDepenses)}</p>
              <p className="text-[10px] text-gray-400">{consumedPercentage} % du budget</p>
            </div>

            <div className="p-4 bg-white/60 border border-gray-200/60 rounded-2xl space-y-1">
              <p className="text-[11px] text-gray-400 font-medium">Revenus totaux</p>
              <p className="text-2xl font-black text-success">{formatAmount(totalRevenus)}</p>
              <p className="text-[10px] text-gray-400">
                Budget total : {formatAmount(budgetTotal)}
              </p>
            </div>
          </div>

          <div className="grid lg:grid-cols-12 gap-6 items-stretch">
            <Card className="lg:col-span-4 p-6 bg-white border border-gray-200/60 rounded-3xl shadow-sm space-y-5">
              <h3 className="font-extrabold text-sm text-gray-900">Répartition des dépenses</h3>

              {donutSegments.length === 0 ? (
                <p className="text-xs text-gray-400">Aucune dépense enregistrée pour l'instant.</p>
              ) : (
                <>
                  <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
                    <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                      {donutSegments.map((segment) => (
                        <path
                          key={segment.name}
                          className={segment.color}
                          strokeDasharray={`${segment.percentage} ${100 - segment.percentage}`}
                          strokeDashoffset={`${-segment.offset}`}
                          strokeWidth="4.5"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                      ))}
                    </svg>
                    <div className="absolute text-center">
                      <p className="text-sm font-black text-gray-900">
                        {formatAmount(totalDepenses / 1000)} k
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    {donutSegments.map((segment) => (
                      <div
                        key={segment.name}
                        className="flex items-center justify-between rounded-xl bg-bg-light p-2 text-[10px]"
                      >
                        <span className="font-medium text-gray-600">{segment.name}</span>
                        <span className="font-extrabold text-gray-900">
                          {Math.round(segment.percentage)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </Card>

            <Card className="lg:col-span-8 p-6 bg-white border border-gray-200/60 rounded-3xl shadow-sm space-y-4">
              <h3 className="font-extrabold text-sm text-gray-900">Dernières opérations</h3>

              {transactions.length === 0 ? (
                <p className="text-xs text-gray-400">
                  Aucune opération enregistrée pour l'instant.
                </p>
              ) : (
                <div className="divide-y divide-gray-100 max-h-[320px] overflow-y-auto">
                  {transactions.map((operation) => {
                    const category = CATEGORY_LABELS[operation.category] ?? 'Autre';
                    return (
                      <div key={operation.id} className="flex items-center gap-3 py-3 text-xs">
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-gray-900">
                            {operation.label ?? category}
                          </p>
                          <p className="mt-0.5 text-gray-500">
                            {new Date(operation.date).toLocaleDateString('fr-FR')}
                            {operation.label && ` · ${category}`}
                          </p>
                        </div>
                        <span
                          className={`whitespace-nowrap font-extrabold ${operation.type === 'REVENU' ? 'text-success' : 'text-gray-900'}`}
                        >
                          {operation.type === 'REVENU' ? '+' : '−'} {formatAmount(operation.amount)}{' '}
                          FCFA
                        </span>
                        <button
                          aria-label={`Supprimer ${operation.label ?? category}`}
                          className="rounded-full p-2 text-gray-500 hover:bg-gray-100 hover:text-danger"
                          onClick={() => handleDelete(operation)}
                          type="button"
                        >
                          <Trash2 aria-hidden="true" size={14} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </Card>
          </div>
        </main>
      </div>
      <FormDialog
        description="Renseigne les détails pour mettre à jour ton suivi financier."
        onOpenChange={setIsDialogOpen}
        onSubmit={handleSubmit}
        open={isDialogOpen}
        title="Ajouter une opération"
      >
        <div className="flex gap-2">
          {[
            { value: 'DEPENSE', label: 'Dépense' },
            { value: 'REVENU', label: 'Revenu' },
          ].map((option) => (
            <button
              key={option.value}
              className={`flex-1 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${
                type === option.value
                  ? 'border-primary bg-primary/10 text-primary'
                  : 'border-gray-300 text-gray-600 hover:border-primary/40'
              }`}
              onClick={() => setType(option.value)}
              type="button"
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Catégorie">
            <select
              className={inputClass}
              onChange={(event) => setCategory(event.target.value)}
              value={category}
            >
              {categories.map((key) => (
                <option key={key} value={key}>
                  {CATEGORY_LABELS[key] ?? key}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Montant (FCFA)">
            <input
              className={inputClass}
              min="1"
              onChange={(event) => setAmount(event.target.value)}
              placeholder="Ex. 25000"
              required
              step="1"
              type="number"
              value={amount}
            />
          </Field>
        </div>

        <Field label="Libellé (optionnel)">
          <input
            className={inputClass}
            maxLength={120}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="Ex. Achat d'emballages"
            value={label}
          />
        </Field>
        <Field label="Date">
          <input
            className={inputClass}
            onChange={(event) => setDate(event.target.value)}
            required
            type="date"
            value={date}
          />
        </Field>
      </FormDialog>
    </div>
  );
}
