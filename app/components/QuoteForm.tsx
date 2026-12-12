"use client";

import { useState } from "react";
import { waLink } from "@/lib/site";
import { track } from "./Tracking";

const tipos = ["Aniversário", "Confraternização de empresa", "Batizado ou chá revelação", "Grupo de igreja ou excursão", "Almoço de família", "Outro"];

export default function QuoteForm() {
  const [tipo, setTipo] = useState(tipos[0]);
  const [data, setData] = useState("");
  const [pessoas, setPessoas] = useState("");
  const [nome, setNome] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const dataFmt = data ? data.split("-").reverse().join("/") : "a combinar";
    const msg =
      `Olá! Vim pelo site e quero fazer uma festa no Carro de Boi.\n` +
      `• Tipo: ${tipo}\n• Data: ${dataFmt}\n• Pessoas: ${pessoas || "a definir"}\n` +
      (nome ? `• Meu nome: ${nome}\n` : "") +
      `Pode me passar as opções de cardápio?`;
    track("generate_lead", {
      lead_type: "evento",
      event_type: tipo,
      guests: Number(pessoas) || 0,
      click_location: "form_festa",
    });
    window.open(waLink(msg), "_blank", "noopener");
  }

  return (
    <form className="quote" onSubmit={submit} aria-label="Pedir orçamento de festa">
      <p className="quote-title">Monte o pedido em 20 segundos</p>
      <label>
        Tipo de festa
        <select value={tipo} onChange={(e) => setTipo(e.target.value)}>
          {tipos.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </label>
      <div className="quote-row">
        <label>
          Data
          <input type="date" value={data} onChange={(e) => setData(e.target.value)} />
        </label>
        <label>
          Nº de pessoas
          <input
            type="number"
            inputMode="numeric"
            min={1}
            placeholder="ex.: 40"
            value={pessoas}
            onChange={(e) => setPessoas(e.target.value)}
          />
        </label>
      </div>
      <label>
        Seu nome <span className="opt">(opcional)</span>
        <input type="text" autoComplete="given-name" value={nome} onChange={(e) => setNome(e.target.value)} />
      </label>
      <button type="submit" className="btn btn-whats btn-block">
        <WhatsIcon /> Enviar pelo WhatsApp
      </button>
      <p className="quote-note">Abre o WhatsApp com a mensagem pronta. Sem cadastro.</p>
    </form>
  );
}

export function WhatsIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91A9.9 9.9 0 0 0 12.04 2Zm5.8 14.06c-.24.68-1.42 1.31-1.96 1.36-.5.05-1.13.07-1.82-.11-.42-.13-.96-.31-1.65-.61-2.9-1.25-4.79-4.17-4.94-4.36-.14-.19-1.18-1.57-1.18-3 0-1.42.75-2.12 1.01-2.41.27-.29.58-.36.78-.36h.56c.18 0 .42-.07.66.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.3.38-.43.51-.14.14-.29.3-.13.59.17.29.74 1.22 1.59 1.98 1.09.97 2.01 1.27 2.3 1.42.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.38-.24.65-.14.26.1 1.68.79 1.97.94.29.14.48.22.55.34.07.12.07.7-.17 1.38Z" />
    </svg>
  );
}
