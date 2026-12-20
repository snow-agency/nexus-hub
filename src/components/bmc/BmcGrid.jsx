import { useCallback, useEffect, useState } from 'react';
import { Card } from '../ui/Card';
import { FormDialog } from '../ui/FormDialog.jsx';
import { inputClass } from '../ui/formStyles.js';
import { api, getApiErrorMessage } from '../../services/api.js';
import { BMC_LABELS } from './bmcLabels.js';

export function BmcGrid({ projectId }) {
  const [blocks, setBlocks] = useState([]);
  const [filled, setFilled] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState('');

  const load = useCallback(async () => {
    if (!projectId) return;
    try {
      const response = await api.get(`/bmc/project/${projectId}`);
      setBlocks(response.data.blocks);
      setFilled(response.data.filled);
      setError('');
    } catch (loadError) {
      setError(getApiErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    setIsLoading(true);
    load();
  }, [load]);

  function openEditor(block) {
    setEditing(block.block);
    setDraft(block.content);
  }

  async function handleSave() {
    await api.put(`/bmc/project/${projectId}/${editing}`, { content: draft });
    await load();
  }

  return (
    <Card className="space-y-5 rounded-3xl border border-gray-200/60 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-extrabold text-gray-900">Business Model Canvas</h3>
        <span className="text-xs font-medium text-gray-400">{filled}/9 blocs complétés</span>
      </div>

      {error && (
        <p aria-live="polite" className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      {isLoading ? (
        <p className="text-xs text-gray-400">Chargement...</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {blocks.map((block) => (
            <button
              key={block.block}
              className={`space-y-1 rounded-2xl p-4 text-left transition-colors ${
                block.content
                  ? 'bg-bg-light hover:bg-primary/10'
                  : 'border border-dashed border-gray-300 hover:border-primary/40'
              }`}
              onClick={() => openEditor(block)}
              type="button"
            >
              <p className="text-[11px] font-bold text-gray-900">{BMC_LABELS[block.block]}</p>
              <p
                className={`whitespace-pre-line text-xs ${block.content ? 'text-gray-500' : 'text-gray-400'}`}
              >
                {block.content || 'À compléter'}
              </p>
            </button>
          ))}
        </div>
      )}

      <FormDialog
        description="Décris ce bloc en quelques lignes. Laisse vide pour l'effacer."
        onOpenChange={(open) => !open && setEditing(null)}
        onSubmit={handleSave}
        open={editing !== null}
        title={editing ? BMC_LABELS[editing] : ''}
      >
        <textarea
          aria-label="Contenu du bloc"
          autoFocus
          className={`${inputClass} min-h-[140px] py-3`}
          maxLength={1000}
          onChange={(event) => setDraft(event.target.value)}
          value={draft}
        />
      </FormDialog>
    </Card>
  );
}
