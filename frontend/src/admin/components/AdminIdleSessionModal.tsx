import { useEffect, useState } from "react";
import {
  ADMIN_IDLE_EXTENDED_EVENT,
  ADMIN_IDLE_WARN_AT_KEY,
  ADMIN_IDLE_WARN_GRACE_MS,
  ADMIN_IDLE_WARN_EVENT,
  getAdminIdleGraceMsRemaining,
  getAdminIdleWarnAt,
  touchAdminActivity,
} from "@/lib/adminIdleSession";

function formatMmSs(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

type Props = {
  open: boolean;
  onContinue: () => void;
  onLogout: () => void;
};

export default function AdminIdleSessionModal({
  open,
  onContinue,
  onLogout,
}: Props) {
  const [graceLeft, setGraceLeft] = useState(ADMIN_IDLE_WARN_GRACE_MS);

  useEffect(() => {
    if (!open) return;

    const tick = () => {
      setGraceLeft(getAdminIdleGraceMsRemaining());
    };

    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const closeIfExtended = () => {
      if (!getAdminIdleWarnAt()) {
        onContinue();
      }
    };

    const onStorage = (event: StorageEvent) => {
      if (
        event.key === ADMIN_IDLE_WARN_AT_KEY ||
        event.key === null
      ) {
        closeIfExtended();
      }
    };

    window.addEventListener(ADMIN_IDLE_EXTENDED_EVENT, closeIfExtended);
    window.addEventListener(ADMIN_IDLE_WARN_EVENT, closeIfExtended);
    window.addEventListener("storage", onStorage);

    return () => {
      window.removeEventListener(ADMIN_IDLE_EXTENDED_EVENT, closeIfExtended);
      window.removeEventListener(ADMIN_IDLE_WARN_EVENT, closeIfExtended);
      window.removeEventListener("storage", onStorage);
    };
  }, [open, onContinue]);

  useEffect(() => {
    if (open && graceLeft <= 0) {
      onLogout();
    }
  }, [open, graceLeft, onLogout]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-[#07150e]/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-idle-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#E8DFD0] bg-white p-6 shadow-2xl sm:p-8">
        <h2
          id="admin-idle-title"
          className="font-lora text-xl font-semibold text-[#173321]"
        >
          Session timeout
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-[#5D554C]">
          You have been inactive for 30 minutes in all open admin tabs. You will
          be signed out in{" "}
          <span className="font-semibold text-[#3D4A22]">
            {formatMmSs(graceLeft)}
          </span>{" "}
          unless you continue.
        </p>
        <p className="mt-2 text-xs text-[#82776B]">
          Activity in any admin tab keeps your session alive.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              touchAdminActivity();
              onContinue();
            }}
            className="inline-flex flex-1 items-center justify-center rounded-xl bg-[#8FAA42] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#718A38]"
          >
            Continue session
          </button>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex flex-1 items-center justify-center rounded-xl border border-[#E8DFD0] px-5 py-3 text-sm font-semibold text-[#5D554C] transition hover:bg-[#FAF7F2]"
          >
            Log out
          </button>
        </div>
      </div>
    </div>
  );
}