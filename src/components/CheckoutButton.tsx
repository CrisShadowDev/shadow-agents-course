"use client";

import { useState } from "react";

// Enrollment button for one tier. It POSTs to /api/checkout, which is
// gated until the owner wires Stripe: the fleet pattern. While the
// gate is closed the button explains that enrollment is not open yet
// instead of pretending a checkout exists.
export default function CheckoutButton({
  tier,
  label,
  ghost = false,
}: {
  tier: string;
  label: string;
  ghost?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  async function enroll() {
    setBusy(true);
    setNote(null);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier }),
      });
      const data: unknown = await res.json().catch(() => ({}));
      if (res.ok && data && typeof data === "object" && "url" in data) {
        const url = (data as { url?: unknown }).url;
        if (typeof url === "string" && url.length > 0) {
          window.location.href = url;
          return;
        }
      }
      const message =
        data && typeof data === "object" && "message" in data
          ? String((data as { message?: unknown }).message ?? "")
          : "";
      setNote(
        message ||
          "Enrollment checkout is not open yet. It activates when the owner wires Stripe to this site."
      );
    } catch {
      setNote(
        "Enrollment checkout is not open yet. It activates when the owner wires Stripe to this site."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="enroll">
      <button
        type="button"
        className={ghost ? "btn ghost" : "btn"}
        onClick={enroll}
        disabled={busy}
      >
        {busy ? "Checking enrollment..." : label}
      </button>
      {note ? (
        <p className="enroll-note" role="status">
          {note}
        </p>
      ) : null}
    </div>
  );
}
