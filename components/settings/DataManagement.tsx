"use client";

import { useRef, useState } from "react";
import { Download, Upload, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Dialog } from "@/components/shared/Dialog";
import { SettingsRow, SettingsSectionTitle } from "./SettingsRow";
import { downloadBackup, restoreBackup, BackupValidationError } from "@/lib/storage/backup";
import { clearAllData } from "@/lib/storage/db";

type PendingAction = { type: "import"; file: File } | { type: "reset" } | null;

/**
 * Everything here is local-first with no cloud sync (see the README),
 * which means clearing browser data or switching devices normally
 * means losing everything permanently. This section is the only
 * safety net: a JSON export/import round-trip and an explicit reset.
 */
export function DataManagement() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);

  async function handleExport() {
    setIsExporting(true);
    try {
      await downloadBackup();
      toast.success("Backup downloaded");
    } catch (err) {
      console.error("Failed to export backup", err);
      toast.error("Couldn't create the backup file.");
    } finally {
      setIsExporting(false);
    }
  }

  function handleFileChosen(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = ""; // allow choosing the same file again later
    if (file) setPendingAction({ type: "import", file });
  }

  async function confirmPendingAction() {
    if (!pendingAction) return;
    setIsProcessing(true);
    try {
      if (pendingAction.type === "import") {
        await restoreBackup(pendingAction.file);
        toast.success("Backup restored — reloading...");
      } else {
        await clearAllData();
        window.localStorage.removeItem("hilal-settings");
        window.localStorage.removeItem("hilal-location");
        window.localStorage.removeItem("hilal-pomodoro");
        toast.success("All data cleared — reloading...");
      }
      // Every store's persisted state now needs a clean re-hydration
      // rather than trying to reconcile it live with what's in memory.
      setTimeout(() => window.location.reload(), 600);
    } catch (err) {
      console.error("Data management action failed", err);
      const message =
        err instanceof BackupValidationError ? err.message : "Something went wrong. Nothing was changed.";
      toast.error(message);
      setIsProcessing(false);
      setPendingAction(null);
    }
  }

  return (
    <>
      <div>
        <SettingsSectionTitle>Data</SettingsSectionTitle>

        <SettingsRow
          label="Export backup"
          description="Download everything — events, habits, journal, settings — as a JSON file"
        >
          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-full border border-border text-text-muted hover:text-accent hover:border-border-strong transition-colors disabled:opacity-60"
          >
            <Download size={12} />
            {isExporting ? "Preparing..." : "Export"}
          </button>
        </SettingsRow>

        <SettingsRow label="Import backup" description="Restore from a previously exported file">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-full border border-border text-text-muted hover:text-accent hover:border-border-strong transition-colors"
          >
            <Upload size={12} />
            Choose file
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleFileChosen}
            className="hidden"
          />
        </SettingsRow>

        <SettingsRow label="Reset all data" description="Permanently delete everything stored in this browser">
          <button
            type="button"
            onClick={() => setPendingAction({ type: "reset" })}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-full border border-border text-rose hover:border-rose transition-colors"
          >
            <Trash2 size={12} />
            Reset
          </button>
        </SettingsRow>
      </div>

      <Dialog
        open={pendingAction !== null}
        onOpenChange={(open) => !open && !isProcessing && setPendingAction(null)}
        title={pendingAction?.type === "reset" ? "Reset all data?" : "Restore this backup?"}
        description={
          pendingAction?.type === "reset"
            ? "This permanently deletes every event, habit, journal entry, and setting stored in this browser. This can't be undone."
            : "This merges the backup into your current data — matching records are overwritten, nothing already here is deleted. The page will reload afterward."
        }
      >
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => setPendingAction(null)}
            disabled={isProcessing}
            className="px-4 py-2 text-sm rounded-full border border-border text-text-muted hover:text-text-primary transition-colors disabled:opacity-60"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirmPendingAction}
            disabled={isProcessing}
            className={`px-4 py-2 text-sm rounded-full font-medium transition-opacity disabled:opacity-60 hover:opacity-90 ${
              pendingAction?.type === "reset"
                ? "bg-rose text-on-accent"
                : "bg-accent text-on-accent"
            }`}
          >
            {isProcessing
              ? "Working..."
              : pendingAction?.type === "reset"
                ? "Delete everything"
                : "Restore backup"}
          </button>
        </div>
      </Dialog>
    </>
  );
}
