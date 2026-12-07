"use client";

import { useEffect, useState } from "react";

type Gtag = (...args: unknown[]) => void;

export default function ConsentBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem("ppcb_consent")) setOpen(true);
    } catch {
      setOpen(true);
    }
  }, []);

  function decide(choice: "granted" | "denied") {
    try {
      localStorage.setItem("ppcb_consent", choice);
    } catch {}
    const gtag = (window as unknown as { gtag?: Gtag }).gtag;
    gtag?.("consent", "update", {
      ad_storage: choice,
      ad_user_data: choice,
      ad_personalization: choice,
      analytics_storage: choice,
    });
    window.dataLayer?.push({ event: "consent_update", consent: choice });
    setOpen(false);
  }

  if (!open) return null;

  return (
    <div className="consent" role="dialog" aria-label="Aviso de cookies">
      <p>
        Usamos cookies para medir as visitas e melhorar o site.
      </p>
      <div className="consent-actions">
        <button type="button" className="btn btn-ghost-dark" onClick={() => decide("denied")}>
          Recusar
        </button>
        <button type="button" className="btn btn-gold" onClick={() => decide("granted")}>
          Aceitar
        </button>
      </div>
    </div>
  );
}
