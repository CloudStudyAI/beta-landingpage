import Image from "next/image";
import { ArrowRight, Gift } from "lucide-react";

import { LOGIN_URL, START_URL } from "../../lib/launch-links";
import { PROMO } from "../../lib/launch-pricing";
import { NimboChristmasOutfit, Snowfall } from "./christmas";

export function FinalCtaSection() {
  return (
    <section id="comecar" aria-labelledby="final-cta-title" className="relative mt-24 scroll-mt-24 bg-gradient-to-b from-[#1877f2] to-[#1250b0] px-5 pb-8 pt-8 text-white sm:mt-36 sm:px-8 sm:pb-10 lg:mt-44 lg:pt-4">
      <svg aria-hidden="true" viewBox="0 0 1440 180" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 -top-[95px] h-24 w-full fill-[#1877f2] sm:-top-[143px] sm:h-36 lg:-top-[175px] lg:h-44">
        <path d="M0 34C270 34 305 158 720 158S1170 34 1440 34V180H0Z" />
      </svg>

      <Snowfall count={24} />

      <div className="relative mx-auto grid max-w-5xl items-center gap-4 text-center lg:grid-cols-[1fr_0.58fr] lg:text-left">
        <div className="relative z-10 py-8 sm:py-10 lg:py-16">
          <h2 id="final-cta-title" className="text-balance font-display text-3xl font-bold leading-[1.08] tracking-[-0.05em] sm:text-5xl lg:text-[3.5rem]">
            {PROMO ? "Entre em 2027 com a certificação encaminhada." : "Seu próximo passo pode começar agora."}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-blue-50 sm:text-lg sm:leading-8 lg:mx-0">
            Crie sua conta, escolha uma certificação e comece com a experiência grátis. {PROMO ? `Os preços de Natal valem até ${PROMO.endsLabel}.` : "Quando quiser liberar todo o conteúdo, você escolhe o plano."}
          </p>
          <div className="mt-8 flex flex-col items-center gap-4 sm:flex-row lg:justify-start">
            <a href={START_URL} data-cta="experimentar" data-cta-position="final" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border-b-4 border-slate-200 bg-white px-7 py-3 text-base font-bold text-[#0b2a6f] transition-colors hover:bg-blue-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              Experimentar grátis <ArrowRight aria-hidden="true" className="h-5 w-5" />
            </a>
            {PROMO ? (
              <a href="#planos" className="inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border-b-4 border-[#b93236] bg-[#ff5a5f] px-6 py-3 text-base font-bold text-white transition-colors hover:bg-[#f0484d] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                <Gift aria-hidden="true" className="h-5 w-5" /> Ver preços de Natal
              </a>
            ) : null}
            <a href={LOGIN_URL} className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm font-semibold text-white underline underline-offset-4 transition-colors hover:text-blue-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              Já tenho uma conta
            </a>
          </div>
        </div>

        <div className="relative mx-auto h-72 w-full max-w-sm sm:h-80 lg:h-[25rem]">
          <div className="absolute -bottom-4 left-1/2 w-[18rem] -translate-x-1/2 sm:w-[23rem] lg:-bottom-6 lg:w-[25rem]">
            <Image src="/launch-assets/robot-celebration.webp" alt="Nimbo celebrando a conclusão de uma jornada de estudos." width={960} height={960} sizes="(min-width: 1024px) 380px, 82vw" className="h-auto w-full" />
            <NimboChristmasOutfit pose="celebration" id="nimbo-final" />
          </div>
        </div>
      </div>
    </section>
  );
}
