import { ArrowRight, Check, Gift } from "lucide-react";

import { SIGNUP_URL, START_URL } from "../../lib/launch-links";
import { ALL_ACCESS_MONTHLY_CENTS, LIFETIME_PRICES_CENTS, PROMO, currentCents, formatBrl } from "../../lib/launch-pricing";
import { LightString, Snowfall, SnowDrift } from "./christmas";

const freeFeatures = [
  "Aulas selecionadas da certificação",
  "12 flashcards para fixar o conteúdo",
  "Diagnóstico de 10 questões",
  "1 laboratório no Cloud Practitioner e no Solutions Architect",
  "Escolha qualquer uma das doze certificações",
] as const;

const allAccessFeatures = [
  "Trilhas, aulas, simulados, flashcards e desempenho",
  "Laboratórios práticos no Cloud Practitioner e no Solutions Architect",
  "As doze certificações e as próximas adições ao catálogo",
  "Cartão com renovação mensal ou Pix de 30 dias, sem renovação automática",
  "Cancele quando quiser",
] as const;

const lifetimeOffers = [
  { code: "CLF-C02", name: "Cloud Practitioner", cents: LIFETIME_PRICES_CENTS["CLF-C02"] },
  { code: "AIF-C01", name: "AI Practitioner", cents: LIFETIME_PRICES_CENTS["AIF-C01"] },
  { code: "SAA-C03", name: "Solutions Architect", cents: LIFETIME_PRICES_CENTS["SAA-C03"] },
  { code: "SAP-C03", name: "Solutions Architect Professional", cents: LIFETIME_PRICES_CENTS["SAP-C03"] },
  { code: "DVA-C03", name: "Developer Associate", cents: LIFETIME_PRICES_CENTS["DVA-C03"] },
  { code: "DEA-C01", name: "Data Engineer Associate", cents: LIFETIME_PRICES_CENTS["DEA-C01"] },
  { code: "SOA-C03", name: "CloudOps Engineer Associate", cents: LIFETIME_PRICES_CENTS["SOA-C03"] },
  { code: "DOP-C02", name: "DevOps Engineer Professional", cents: LIFETIME_PRICES_CENTS["DOP-C02"] },
  { code: "SCS-C03", name: "Security Specialty", cents: LIFETIME_PRICES_CENTS["SCS-C03"] },
  { code: "AIP-C01", name: "Generative AI Developer Professional", cents: LIFETIME_PRICES_CENTS["AIP-C01"] },
  { code: "MLA-C02", name: "Machine Learning Engineer Associate", cents: LIFETIME_PRICES_CENTS["MLA-C02"] },
  { code: "AIB-C01", name: "AI Business Strategist", cents: LIFETIME_PRICES_CENTS["AIB-C01"] },
] as const;

const cardBase = "relative flex flex-col rounded-3xl border-2 bg-white p-6 sm:p-7";
const checkClass = "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700";

// The regular price, crossed out, shown only when the visitor pays less right now.
function WasPrice({ regular, now, className = "" }: { regular: number; now: number; className?: string }) {
  if (now >= regular) return null;
  return <s className={`whitespace-nowrap font-semibold text-slate-400 ${className}`}>{formatBrl(regular)}</s>;
}

export function PricingSection() {
  const allAccessNow = currentCents("all-access-monthly", ALL_ACCESS_MONTHLY_CENTS);
  const lifetimeFrom = Math.min(...lifetimeOffers.map((offer) => currentCents(offer.code, offer.cents)));

  return (
    <section id="planos" aria-labelledby="pricing-title" className={`relative isolate scroll-mt-24 overflow-hidden px-5 py-16 sm:px-8 sm:py-20 lg:py-24 ${PROMO ? "bg-[radial-gradient(110%_70%_at_50%_0%,#16306b_0%,#0a1430_48%,#060b1a_100%)] pt-36 sm:pt-40 lg:pt-44" : "bg-white"}`}>
      {PROMO ? (
        <>
          <div className="absolute inset-0 -z-10"><Snowfall count={34} /></div>
          <LightString count={25} waves={5} />
          <SnowDrift />
        </>
      ) : null}
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          {PROMO ? (
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#ff5a5f]/50 bg-[#ff5a5f]/15 px-4 py-2 text-sm font-bold text-[#ffd9da]">
              <Gift aria-hidden="true" className="h-4 w-4 text-[#ff8a8d]" />
              {PROMO.title}
              <span className="rounded-full bg-[#ff5a5f] px-2 py-0.5 text-xs font-extrabold uppercase tracking-wide text-white">{PROMO.discountLabel}</span>
            </p>
          ) : null}
          <h2 id="pricing-title" className={`text-balance font-display text-3xl font-extrabold leading-[1.08] tracking-[-0.05em] sm:text-5xl ${PROMO ? "text-white" : "text-[#0b2a6f]"}`}>
            {PROMO ? <>Preços de Natal até <span className="bg-gradient-to-r from-[#8be0ff] to-[#ffd166] bg-clip-text text-transparent">{PROMO.endsLabel.split(",")[0]}</span>.</> : "Comece grátis. Libere tudo quando quiser."}
          </h2>
          <p className={`mx-auto mt-5 max-w-2xl text-base leading-7 sm:text-lg sm:leading-8 ${PROMO ? "text-slate-300" : "text-slate-600"}`}>
            Experimente uma amostra de cada certificação sem cartão de crédito e escolha o plano só depois de conhecer a plataforma.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:mt-14 lg:grid-cols-3 lg:items-stretch lg:gap-6">
          <article className={`${cardBase} border-slate-200`}>
            <h3 className="font-display text-2xl font-bold tracking-[-0.04em] text-[#0b2a6f]">Experiência grátis</h3>
            <p className="mt-5 font-display text-4xl font-bold tracking-[-0.05em] text-[#0b2a6f]">{formatBrl(0)}</p>
            <p className="mt-1 text-sm font-semibold text-slate-500">por certificação, sem cartão</p>
            <ul className="mt-6 grid gap-3 text-sm leading-6 text-slate-700">
              {freeFeatures.map((feature) => (
                <li key={feature} className="flex items-start gap-3">
                  <span className={checkClass}><Check aria-hidden="true" className="h-3 w-3" strokeWidth={3} /></span>
                  {feature}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <a
                href={START_URL}
                data-cta="experimentar"
                data-cta-position="planos-gratis"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-[#0b56bd] bg-[#1479ff] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#0967e5] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
              >
                Experimentar grátis <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
          </article>

          <article className={`${cardBase} border-[#1479ff] shadow-[0_18px_40px_-28px_rgba(20,121,255,0.55)]`}>
            {PROMO ? <span className="absolute -top-3 right-5 inline-flex items-center gap-1 rounded-full bg-[#c1272d] px-3 py-1 text-[0.6875rem] font-extrabold uppercase tracking-wide text-white shadow-[0_8px_20px_-8px_rgba(193,39,45,0.9)]"><Gift aria-hidden="true" className="h-3 w-3" /> Preço de Natal</span> : null}
            <h3 className="font-display text-2xl font-bold tracking-[-0.04em] text-[#0b2a6f]">All Access</h3>
            <WasPrice regular={ALL_ACCESS_MONTHLY_CENTS} now={allAccessNow} className="mt-5 block text-lg" />
            <p className={`${allAccessNow < ALL_ACCESS_MONTHLY_CENTS ? "mt-0" : "mt-5"} font-display text-4xl font-bold tracking-[-0.05em] text-[#0b2a6f]`}>
              {formatBrl(allAccessNow)}
              <span className="ml-1.5 text-base font-semibold tracking-normal text-slate-500">{allAccessNow < ALL_ACCESS_MONTHLY_CENTS ? "no 1º mês" : "/ mês"}</span>
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-500">{allAccessNow < ALL_ACCESS_MONTHLY_CENTS ? `depois ${formatBrl(ALL_ACCESS_MONTHLY_CENTS)}/mês, cancele quando quiser` : "uma assinatura, todo o catálogo"}</p>
            <ul className="mt-6 grid gap-3 text-sm leading-6 text-slate-700">
              {allAccessFeatures.map((feature) => (
                <li key={feature} className="flex items-start gap-3">
                  <span className={checkClass}><Check aria-hidden="true" className="h-3 w-3" strokeWidth={3} /></span>
                  {feature}
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <a
                href={SIGNUP_URL}
                data-cta="criar_conta"
                data-cta-position="planos-all-access"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#1479ff] bg-white px-5 py-3 text-sm font-bold text-[#0b2a6f] transition-colors hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
              >
                Criar conta para assinar <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
          </article>

          <article className={`${cardBase} border-slate-200`}>
            {PROMO ? <span className="absolute -top-3 right-5 inline-flex items-center gap-1 rounded-full bg-[#c1272d] px-3 py-1 text-[0.6875rem] font-extrabold uppercase tracking-wide text-white shadow-[0_8px_20px_-8px_rgba(193,39,45,0.9)]"><Gift aria-hidden="true" className="h-3 w-3" /> Preço de Natal</span> : null}
            <h3 className="font-display text-2xl font-bold tracking-[-0.04em] text-[#0b2a6f]">Acesso vitalício</h3>
            <p className="mt-5 font-display text-4xl font-bold tracking-[-0.05em] text-[#0b2a6f]">
              <span className="mr-1.5 text-base font-semibold tracking-normal text-slate-500">a partir de</span>
              {formatBrl(lifetimeFrom)}
            </p>
            <p className="mt-1 text-sm font-semibold text-slate-500">por certificação, sem renovação</p>
            <ul className="mt-6 grid gap-3 text-sm leading-6 text-slate-700">
              {lifetimeOffers.map((offer) => (
                <li key={offer.code} className="flex items-baseline justify-between gap-3 border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                  <span>
                    <span className="font-bold text-[#0b2a6f]">{offer.name}</span>
                    <span className="ml-2 text-xs font-semibold text-slate-500">{offer.code}</span>
                  </span>
                  <span className="flex shrink-0 items-baseline gap-2">
                    <WasPrice regular={offer.cents} now={currentCents(offer.code, offer.cents)} className="text-xs" />
                    <span className="font-bold text-[#0b2a6f]">{formatBrl(currentCents(offer.code, offer.cents))}</span>
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-8">
              <a
                href={SIGNUP_URL}
                data-cta="criar_conta"
                data-cta-position="planos-vitalicio"
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-5 py-3 text-sm font-bold text-[#0b2a6f] transition-colors hover:border-blue-200 hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
              >
                Criar conta para comprar <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </a>
            </div>
          </article>
        </div>

        <p className={`mx-auto mt-8 max-w-2xl text-center text-xs leading-5 sm:text-sm ${PROMO ? "pb-6 text-slate-300" : "text-slate-500"}`}>
          {PROMO ? `Preços de Natal válidos até ${PROMO.endsLabel}. ` : null}Valores em reais. Veja as condições na{" "}
          <a href="/cancelamento-e-reembolso" className={`font-semibold underline underline-offset-2 ${PROMO ? "text-[#8be0ff]" : "text-[#0b56bd]"}`}>Política de Cancelamento e Reembolso</a>.
        </p>
      </div>
    </section>
  );
}
