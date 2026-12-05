"use client";

import { ArrowRight, Gift, Snowflake } from "lucide-react";
import { useEffect, useState } from "react";

import { START_URL } from "../../lib/launch-links";
import Image from "next/image";

import { ChristmasScene, LightString, NimboChristmasOutfit, Snowfall } from "./christmas";
import { ALL_ACCESS_MONTHLY_CENTS, LIFETIME_PRICES_CENTS, PROMO, currentCents, formatBrl } from "../../lib/launch-pricing";

// Faixa da promoção de Natal: noite com neve, cordão de luzes, os dois preços e a contagem
// até o fim. Os valores vêm de lib/launch-pricing.ts; sem PROMO a seção não aparece.

type Remaining = { days: number; hours: number; minutes: number; seconds: number };

function remainingUntil(endsAt: number, now: number): Remaining | null {
  const diff = endsAt - now;
  if (diff <= 0) return null;
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

function Countdown({ endsAtIso }: { endsAtIso: string }) {
  // Começa vazio e só conta no navegador, para o HTML do servidor não divergir.
  const [remaining, setRemaining] = useState<Remaining | null>(null);

  useEffect(() => {
    const endsAt = new Date(endsAtIso).getTime();
    const tick = () => setRemaining(remainingUntil(endsAt, Date.now()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [endsAtIso]);

  const cells: Array<[string, number | null]> = [
    ["dias", remaining?.days ?? null],
    ["horas", remaining?.hours ?? null],
    ["min", remaining?.minutes ?? null],
    ["seg", remaining?.seconds ?? null],
  ];

  return (
    <div role="timer" aria-label="Tempo até o fim da promoção de Natal" className="flex items-stretch justify-center gap-2 sm:gap-3">
      {cells.map(([label, value]) => (
        <div key={label} className="min-w-[62px] rounded-2xl border border-white/10 bg-white/[0.06] px-2 py-2.5 text-center backdrop-blur sm:min-w-[76px] sm:py-3">
          <p className="font-display text-2xl font-extrabold tabular-nums tracking-[-0.03em] text-white sm:text-3xl">{value === null ? "--" : String(value).padStart(2, "0")}</p>
          <p className="mt-0.5 text-[11px] font-bold uppercase tracking-[0.14em] text-slate-400">{label}</p>
        </div>
      ))}
    </div>
  );
}

function PriceTile({ label, prefix, now, regular, suffix, note }: { label: string; prefix?: string; now: number; regular: number; suffix: string; note: string }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-white/[0.09] to-white/[0.03] p-5 text-left sm:p-6">
      <span aria-hidden="true" className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#ff5a5f]/20 blur-2xl" />
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#8be0ff]">{label}</p>
      <p className="mt-3 flex flex-wrap items-baseline gap-x-2">
        {prefix ? <span className="text-sm font-semibold text-slate-300">{prefix}</span> : null}
        <s className="text-base font-semibold text-slate-400">{formatBrl(regular)}</s>
      </p>
      <p className="font-display text-4xl font-extrabold tracking-[-0.05em] text-white sm:text-5xl">
        {formatBrl(now)}
        <span className="ml-2 text-base font-semibold tracking-normal text-slate-300">{suffix}</span>
      </p>
      <p className="mt-2 text-sm leading-6 text-slate-300">{note}</p>
    </div>
  );
}

export function ChristmasPromoSection() {
  if (!PROMO) return null;

  const allAccessNow = currentCents("all-access-monthly", ALL_ACCESS_MONTHLY_CENTS);
  const lifetime = Object.entries(LIFETIME_PRICES_CENTS)
    .map(([code, regular]) => ({ regular, now: currentCents(code, regular) }))
    .filter((offer) => offer.now < offer.regular)
    .sort((first, second) => first.now - second.now)[0];
  if (allAccessNow >= ALL_ACCESS_MONTHLY_CENTS && !lifetime) return null;

  return (
    <section aria-labelledby="natal-title" className="px-3 pt-10 sm:px-6 sm:pt-14">
      <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(120%_90%_at_50%_0%,#16306b_0%,#0a1430_45%,#060b1a_100%)] px-5 pb-56 pt-16 text-center shadow-[0_30px_80px_-40px_rgba(6,11,26,0.9)] sm:px-10 sm:pb-64 sm:pt-20 lg:pb-72">
        <div className="absolute inset-0 -z-10">
          <Snowfall count={22} />
          <span aria-hidden="true" className="absolute -bottom-24 left-1/2 h-48 w-[80%] -translate-x-1/2 rounded-[100%] bg-[#1479ff]/25 blur-3xl" />
        </div>
        <ChristmasScene className="-z-10 h-64 sm:h-80 lg:h-[26rem]" />
        <LightString count={17} waves={3} />
        <div className="pointer-events-none absolute bottom-3 right-2 w-32 sm:bottom-5 sm:right-10 sm:w-44 lg:right-24 lg:w-56">
          <Image src="/launch-assets/robot-hero.webp" alt="Nimbo de gorro e cachecol de Natal." width={960} height={960} sizes="(min-width: 1024px) 224px, (min-width: 640px) 176px, 128px" className="h-auto w-full drop-shadow-[0_14px_18px_rgba(6,11,26,0.55)]" />
          <NimboChristmasOutfit pose="hero" id="nimbo-natal" />
        </div>

        <p className="inline-flex items-center gap-2 rounded-full border border-[#ff5a5f]/40 bg-[#ff5a5f]/15 px-4 py-1.5 text-xs font-extrabold uppercase tracking-[0.16em] text-[#ffb3b5]">
          <Gift aria-hidden="true" className="h-4 w-4" />
          {PROMO.discountLabel}
        </p>
        <h2 id="natal-title" className="mx-auto mt-5 max-w-3xl text-balance font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.05em] text-white sm:text-6xl">
          Natal CloudStudy: <span className="bg-gradient-to-r from-[#8be0ff] via-white to-[#ffd166] bg-clip-text text-transparent">dezembro inteiro</span> em promoção
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
          Comece o ano com a certificação encaminhada. Os preços de Natal valem até {PROMO.endsLabel}.
        </p>

        <div className="mx-auto mt-8 grid max-w-3xl gap-4 sm:grid-cols-2">
          {allAccessNow < ALL_ACCESS_MONTHLY_CENTS ? (
            <PriceTile label="All Access" now={allAccessNow} regular={ALL_ACCESS_MONTHLY_CENTS} suffix="no 1º mês" note={`Todas as certificações. Depois ${formatBrl(ALL_ACCESS_MONTHLY_CENTS)}/mês, cancele quando quiser.`} />
          ) : null}
          {lifetime ? (
            <PriceTile label="Acesso vitalício" prefix="a partir de" now={lifetime.now} regular={lifetime.regular} suffix="uma vez" note="Por certificação, sem mensalidade e sem renovação." />
          ) : null}
        </div>

        <div className="mt-8">
          <p className="mb-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
            <Snowflake aria-hidden="true" className="h-3.5 w-3.5 text-[#8be0ff]" /> a promoção termina em
          </p>
          <Countdown endsAtIso={PROMO.endsAtIso} />
        </div>

        <div className="mx-auto mt-8 flex max-w-xl flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
          <a href="#planos" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border-b-4 border-[#b93236] bg-[#ff5a5f] px-6 text-base font-extrabold text-white transition-colors hover:bg-[#f0484d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            Ver preços de Natal <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </a>
          <a href={START_URL} data-cta="experimentar" data-cta-position="natal" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/[0.06] px-6 text-base font-bold text-white transition-colors hover:bg-white/[0.12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
            Experimentar grátis
          </a>
        </div>
        <p className="mt-3 text-xs font-semibold text-slate-400">Teste grátis sem cartão. O preço de Natal vale para quem assinar ou comprar até o fim de dezembro.</p>
      </div>
    </section>
  );
}
