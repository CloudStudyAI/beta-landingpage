import { Gift } from "lucide-react";

import { LOGIN_URL, START_URL } from "../../lib/launch-links";
import { PROMO } from "../../lib/launch-pricing";
import { SantaHat } from "./christmas";

const navItems = [
  { href: "#produto", label: "Produto" },
  { href: "#app", label: "App" },
  { href: "#laboratorios", label: "Laboratórios" },
  { href: "#certificacoes", label: "Certificações" },
  { href: "#planos", label: "Planos" },
  { href: "#faq", label: "Dúvidas" },
] as const;

const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300";

export function LaunchHeader() {
  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-6 sm:pt-4">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#0b1430]/85 py-1.5 pl-3.5 pr-2 shadow-[0_14px_40px_-20px_rgba(0,0,0,0.7)] backdrop-blur-md sm:gap-4 sm:py-2.5 sm:pl-6 sm:pr-3">
        <a href="#top" aria-label="CloudStudy — voltar ao início" className={`flex shrink-0 items-center gap-1.5 rounded-lg sm:gap-2 ${focusRing}`}>
          <span className="relative inline-flex">
            <img src="/brand/cloudstudy-icon.webp" alt="" width={360} height={227} className="h-6 w-auto sm:h-8" />
            <SantaHat className="absolute -left-1.5 -top-2.5 h-4 w-5 -rotate-[14deg] sm:-left-2 sm:-top-3.5 sm:h-5 sm:w-7" />
          </span>
          <img src="/brand/cloudstudy-wordmark-dark.svg" alt="CloudStudy" width={1495} height={265} className="h-[14px] w-auto sm:h-[19px]" />
        </a>

        <nav aria-label="Navegação principal" className="hidden items-center gap-3 lg:flex xl:gap-7">
          {navItems.map((item) => (
            <a key={item.href} href={item.href} className={`whitespace-nowrap rounded-lg text-sm font-bold text-slate-300 transition-colors hover:text-white ${focusRing}`}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-3">
          <a href={LOGIN_URL} className={`inline-flex min-h-11 items-center justify-center rounded-xl px-2 text-xs font-bold text-slate-200 transition-colors hover:text-white sm:px-3 sm:text-sm ${focusRing}`}>
            Entrar
          </a>
          <a href={START_URL} data-cta="experimentar" data-cta-position="menu" className={`inline-flex min-h-11 items-center justify-center whitespace-nowrap rounded-xl border-b-4 border-[#0b56bd] bg-[#1479ff] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-[#0967e5] sm:px-5 sm:text-sm ${focusRing}`}>
            Experimentar grátis
          </a>
        </div>
      </div>
      {PROMO ? (
        <a href="#planos" className={`mx-auto mt-1.5 flex w-fit max-w-full items-center gap-2 rounded-full border border-[#ff8a8d]/40 bg-[#c1272d] px-3.5 py-1.5 text-[0.6875rem] font-bold text-white shadow-[0_10px_30px_-14px_rgba(193,39,45,0.9)] transition-colors hover:bg-[#a81f25] sm:text-xs ${focusRing}`}>
          <Gift aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{PROMO.title}: {PROMO.discountLabel} até {PROMO.endsLabel}</span>
          <span className="hidden shrink-0 rounded-full bg-white px-2 py-0.5 text-[0.625rem] font-extrabold uppercase tracking-wide text-[#c1272d] sm:inline">Ver preços</span>
        </a>
      ) : null}
    </header>
  );
}
