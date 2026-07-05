import { useRef, useState } from "react";
import { Upload, FileJson, CheckCircle2, AlertTriangle } from "lucide-react";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/Button";
import { readFileAsJSON } from "../../lib/importExport";
import { importData, type ImportResult } from "../../db/repo";
import { useUIStore } from "../../store/uiStore";

export function ImportModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const showToast = useUIStore((s) => s.showToast);

  async function handleFile(file: File) {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const json = await readFileAsJSON(file);
      const res = await importData(json);
      setResult(res);
      if (res.imported > 0) showToast(`Imported ${res.imported} application${res.imported === 1 ? "" : "s"}`, "success");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong reading that file.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setResult(null);
    setError(null);
    setDragOver(false);
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        reset();
        onClose();
      }}
      width="sm"
    >
      <div className="p-6">
        <h2 className="text-lg font-display font-semibold text-ink mb-1">Import backup</h2>
        <p className="text-xs text-ink-dim mb-4">
          Bring in a TrackFolio JSON export. Records are merged by id — existing applications with the same id are
          updated, everything else is added.
        </p>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            const file = e.dataTransfer.files?.[0];
            if (file) handleFile(file);
          }}
          onClick={() => inputRef.current?.click()}
          className={`rounded-xl border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${
            dragOver ? "border-[color:var(--color-arc)] bg-[color:var(--color-arc)]/5" : "border-hairline hover:border-[color:var(--color-border-strong)]"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleFile(file);
            }}
          />
          <Upload className="mx-auto mb-2 text-ink-faint" size={22} />
          <div className="text-sm text-ink-dim">Drop a .json file here, or click to browse</div>
        </div>

        {busy && <div className="text-xs text-ink-dim mt-4 flex items-center gap-2"><FileJson size={14} className="animate-pulse" /> Reading file…</div>}

        {result && (
          <div className="mt-4 flex items-start gap-2 bg-[color:var(--color-signal-green)]/10 border border-[color:var(--color-signal-green)]/30 rounded-lg p-3 text-sm">
            <CheckCircle2 size={16} className="text-[color:var(--color-signal-green)] flex-shrink-0 mt-0.5" />
            <div>
              <div className="text-ink">Imported {result.imported} of {result.totalIncoming} records.</div>
              {result.skipped > 0 && <div className="text-ink-faint text-xs mt-0.5">{result.skipped} record(s) were skipped for missing required fields.</div>}
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 flex items-start gap-2 bg-[color:var(--color-signal-red)]/10 border border-[color:var(--color-signal-red)]/30 rounded-lg p-3 text-sm">
            <AlertTriangle size={16} className="text-[color:var(--color-signal-red)] flex-shrink-0 mt-0.5" />
            <div className="text-ink">{error}</div>
          </div>
        )}

        <div className="flex justify-end mt-6">
          <Button
            variant="secondary"
            onClick={() => {
              reset();
              onClose();
            }}
          >
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}
