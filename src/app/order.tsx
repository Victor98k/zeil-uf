"use client";

import { useState, type SubmitEvent, type InputHTMLAttributes } from "react";

/*
 * Ordering without a backend.
 *
 * The form emails the order to Zeil in one of two ways:
 *   1. Web3Forms (https://web3forms.com): set NEXT_PUBLIC_WEB3FORMS_KEY in .env.local to the free
 *      access key Web3Forms emails you. The browser posts the order to Web3Forms, which forwards it
 *      to the email address the key belongs to. The key is meant to be public.
 *   2. Without a key: the button opens the visitor's own email app with the order filled in,
 *      addressed to NEXT_PUBLIC_ORDER_EMAIL.
 */

const WEB3FORMS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY;
const ORDER_EMAIL = process.env.NEXT_PUBLIC_ORDER_EMAIL ?? "hej@zeil.example";

const packs = [
  { id: "12", name: "12 burkar", detail: "12 × 330 ml", price: 229.0, cans: 12 },
  { id: "24", name: "24 burkar", detail: "24 × 330 ml, bästa pris per burk", price: 429.0, cans: 24 },
];

const kr = (n: number) => n.toFixed(2).replace(".", ",") + " kr";
const MAX_QTY = 20;

type Status = "idle" | "sending" | "sent" | "mailto" | "error";

export function Order() {
  const [packId, setPackId] = useState("24");
  const [qty, setQty] = useState(1);
  const [status, setStatus] = useState<Status>("idle");
  const pack = packs.find((p) => p.id === packId)!;
  const total = pack.price * qty;
  const perCan = pack.price / pack.cans;

  const submit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (data.get("botcheck")) return; // filled in by spam bots only

    const order = {
      Förpackning: `${pack.name} (${pack.detail.split(",")[0]})`,
      Antal: String(qty),
      Totalt: kr(total),
      Namn: String(data.get("name") ?? ""),
      "E-post": String(data.get("email") ?? ""),
      Telefon: String(data.get("phone") ?? ""),
      Adress: `${data.get("street")}, ${data.get("zip")} ${data.get("city")}`,
      Meddelande: String(data.get("message") ?? "") || "–",
    };
    const subject = `Ny beställning: ${qty} × ${pack.name} – ${order.Namn}`;

    if (!WEB3FORMS_KEY) {
      const body = Object.entries(order)
        .map(([k, v]) => `${k}: ${v}`)
        .join("\n");
      window.location.href = `mailto:${ORDER_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
        `Hej Zeil! Jag vill beställa:\n\n${body}\n`,
      )}`;
      setStatus("mailto");
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject,
          from_name: "Zeil webbplats",
          replyto: order["E-post"],
          ...order,
        }),
      });
      const json = (await res.json()) as { success?: boolean };
      if (!res.ok || !json.success) throw new Error("not sent");
      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
    }
  };

  if (status === "sent") {
    return (
      <div data-rise className="mt-14 rounded-[28px] bg-hull p-8 md:p-12" role="status">
        <p className="text-[clamp(1.75rem,3vw,2.5rem)] leading-tight font-light">Tack för din beställning!</p>
        <p className="mt-4 max-w-[50ch] text-mist">
          Vi har fått den och hör av oss via e-post för att bekräfta beställningen, betalning och leverans.
        </p>
        <button type="button" className="btn btn-ghost mt-8" onClick={() => setStatus("idle")}>
          Gör en ny beställning
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-14 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
      {/* Left: what to order */}
      <div>
        <fieldset>
          <legend className="sr-only">Förpackningsstorlek</legend>
          <div data-stagger className="divide-y divide-rope border-y border-rope">
            {packs.map((p) => (
              <label key={p.id} className="pack" data-active={p.id === packId || undefined}>
                <input
                  type="radio"
                  name="pack"
                  value={p.id}
                  checked={p.id === packId}
                  onChange={() => setPackId(p.id)}
                  className="sr-only"
                />
                <span className="pack-mark" aria-hidden />
                <span className="flex-1">
                  <span className="block text-xl font-medium">{p.name}</span>
                  <span className="block text-sm text-mist">{p.detail}</span>
                </span>
                <span className="text-lg font-light tabular-nums">{kr(p.price)}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div data-fade className="mt-8 flex items-center justify-between gap-6">
          <span id="qty-label" className="font-medium">Antal förpackningar</span>
          <div className="qty" role="group" aria-labelledby="qty-label">
            <button
              type="button"
              aria-label="Minska antal"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              disabled={qty <= 1}
            >
              −
            </button>
            <output aria-live="polite" className="tabular-nums">{qty}</output>
            <button
              type="button"
              aria-label="Öka antal"
              onClick={() => setQty((q) => Math.min(MAX_QTY, q + 1))}
              disabled={qty >= MAX_QTY}
            >
              +
            </button>
          </div>
        </div>

        <div data-fade className="mt-10 border-t border-rope pt-8">
          <p className="text-sm text-mist">Totalt</p>
          <p
            key={`${packId}-${qty}`}
            className="price-swap mt-2 text-[clamp(3rem,6vw,4.5rem)] leading-none font-extrabold tracking-[-0.04em] tabular-nums"
          >
            {kr(total)}
          </p>
          <p className="mt-3 text-mist">
            {qty} × {pack.name}, {kr(perCan)} per burk. Fri frakt över 500 kr.
          </p>
        </div>
      </div>

      {/* Right: who it's for */}
      <div data-rise className="rounded-[28px] bg-hull p-6 md:p-10">
        <p className="text-xl font-medium">Dina uppgifter</p>
        <p className="mt-1 text-sm text-mist">Ingen betalning nu – vi bekräftar beställningen via e-post.</p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <Field label="Namn" name="name" autoComplete="name" required className="sm:col-span-2" />
          <Field label="E-post" name="email" type="email" autoComplete="email" required />
          <Field label="Telefon" name="phone" type="tel" autoComplete="tel" required />
          <Field label="Adress" name="street" autoComplete="street-address" required className="sm:col-span-2" />
          <Field
            label="Postnummer"
            name="zip"
            autoComplete="postal-code"
            inputMode="numeric"
            pattern="\d{3}\s?\d{2}"
            title="Fem siffror, till exempel 134 40"
            required
          />
          <Field label="Ort" name="city" autoComplete="address-level2" required />
          <label className="field sm:col-span-2">
            <span>Meddelande <span className="text-mist">(valfritt)</span></span>
            <textarea name="message" rows={3} />
          </label>
          {/* Honeypot: hidden from people, bots fill it in */}
          <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />
        </div>

        <button type="submit" className="btn btn-accent mt-8 w-full" disabled={status === "sending"}>
          <span key={status} className="label-swap">
            {status === "sending" ? "Skickar…" : `Skicka beställning – ${kr(total)}`}
          </span>
        </button>

        <p role="status" aria-live="polite" className="mt-4 min-h-[1.5em] text-sm">
          {status === "mailto" && (
            <span className="text-mist">
              Ditt e-postprogram öppnas med beställningen ifylld. Skicka mejlet för att slutföra.
            </span>
          )}
          {status === "error" && (
            <span className="text-buoy">
              Beställningen kunde inte skickas. Försök igen, eller mejla oss på{" "}
              <a className="link underline" href={`mailto:${ORDER_EMAIL}`}>
                {ORDER_EMAIL}
              </a>
              .
            </span>
          )}
        </p>
      </div>
    </form>
  );
}

function Field({
  label,
  className,
  ...input
}: { label: string; className?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`field ${className ?? ""}`}>
      <span>{label}</span>
      <input type="text" {...input} />
    </label>
  );
}
