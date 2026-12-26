import { useState } from 'react';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { Card } from '../ui/Card.jsx';
import { Button } from '../ui/Button.jsx';

export function SettingsView({ user, snapshot, onBack, onResetDemoData }) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await onResetDemoData();
      setConfirmingReset(false);
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#2563EB] hover:underline mb-2 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Dashboard
        </button>
        <h1 className="text-[26px] font-bold tracking-[-0.025em] text-[#0F172A]">Settings</h1>
        <p className="text-sm text-[#64748B] mt-1">
          Demo workspace profile and Browser Local Storage controls.
        </p>
      </div>

      <Card className="p-6 max-w-2xl space-y-5">
        <div className="pb-4 border-b border-[#EDF2F8]">
          <h2 className="text-sm font-semibold text-[#0F172A]">Data Storage</h2>
          <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
            ClientConnect runs entirely in the browser. All leads ({snapshot.allLeads.length}),
            contacts ({snapshot.allContacts.length}), tasks ({snapshot.allTasks.length}), and notes
            ({snapshot.notes.length}) are demonstration records saved in Browser Local Storage on
            this device. No external backend or database is connected.
          </p>
        </div>

        <div className="pb-4 border-b border-[#EDF2F8]">
          <h2 className="text-sm font-semibold text-[#0F172A]">Demo Workspace Profile</h2>
          <p className="text-xs text-[#64748B] mt-1">
            {user?.name || 'Demo Manager'} · {user?.role || 'Sales Manager (Demo)'} ·{' '}
            {user?.company || 'ClientConnect'}
          </p>
          <p className="text-[11.5px] text-[#94A3B8] mt-1">
            Demonstration login only — not real production authentication.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-[#0F172A]">Reset Demo Data</h2>
          <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
            Restore the original sample leads, contacts, tasks, and notes in Local Storage. Any
            local edits or additions will be replaced.
          </p>

          {confirmingReset ? (
            <div className="mt-3 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={resetting}
                onClick={handleConfirmReset}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl bg-[#DC2626] text-white hover:bg-[#B91C1C] transition-colors cursor-pointer disabled:opacity-60"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {resetting ? 'Restoring...' : 'Confirm Reset'}
              </button>
              <Button
                variant="secondary"
                size="sm"
                disabled={resetting}
                onClick={() => setConfirmingReset(false)}
              >
                Cancel
              </Button>
            </div>
          ) : (
            <div className="mt-3">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirmingReset(true)}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restore Default Demo Data
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
