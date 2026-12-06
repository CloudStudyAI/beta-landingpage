"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowRight, Check, Gift } from "lucide-react";
import { motion } from "framer-motion";

import { certificationAccents } from "../../lib/certification-accents";
import { START_URL } from "../../lib/launch-links";
import { ALL_ACCESS_MONTHLY_CENTS, PROMO, currentCents, formatBrl } from "../../lib/launch-pricing";
import { LightString, NimboChristmasOutfit, Snowfall } from "./christmas";
import { useReducedMotionSafe } from "../../lib/use-reduced-motion-safe";

const trailSteps = [
  { done: true, label: "Introdução à computação em nuvem" },
  { done: true, label: "Amazon EC2" },
  { current: true, label: "Segurança e conformidade" },
  { label: "Amazon S3" },
] as const;

// Mesmos mapas usados em certification-paths-section.tsx; mesma proporção (1440x810),
// então a troca entre eles não pula de tamanho durante o crossfade.
const heroMaps = [
  {
    alt: "Mapa do tesouro com os 18 módulos da trilha do Cloud Practitioner, do início da jornada até a certificação.",
    code: "CLF-C02",
    src: "/launch-assets/map-clf.webp",
  },
  {
    alt: "Mapa do tesouro com a trilha de módulos do Solutions Architect, do início da jornada até a certificação.",
    code: "SAA-C03",
    src: "/launch-assets/map-saa.webp",
  },
  {
    alt: "Mapa do tesouro com a trilha de módulos do AI Practitioner, do início da jornada até a certificação.",
    code: "AIF-C01",
    src: "/launch-assets/map-aif.webp",
  },
  {
    alt: "Mapa do tesouro com a trilha de módulos do Solutions Architect Professional, do início da jornada até a certificação.",
    code: "SAP-C03",
    src: "/launch-assets/map-sap.webp",
  },
  {
    alt: "Mapa em forma de placa de circuito com os 16 módulos da trilha do Developer Associate, até a certificação.",
    code: "DVA-C03",
    src: "/launch-assets/map-dva.webp",
  },
  {
    alt: "Mapa em forma de rio de dados com os 18 módulos da trilha do Data Engineer Associate, até a certificação.",
    code: "DEA-C01",
    src: "/launch-assets/map-dea.webp",
  },
  {
    alt: "Mapa em forma de radar com os 19 módulos da trilha do CloudOps Engineer Associate, até a certificação.",
    code: "SOA-C03",
    src: "/launch-assets/map-soa.webp",
  },
  {
    alt: "Mapa de metrô em forma de infinito com os 21 módulos da trilha do DevOps Engineer Professional, até a certificação.",
    code: "DOP-C02",
    src: "/launch-assets/map-dop.webp",
  },
  {
    alt: "Mapa de fortaleza com os 17 módulos da trilha do Security Specialty, até a certificação.",
    code: "SCS-C03",
    src: "/launch-assets/map-scs.webp",
  },
  {
    alt: "Mapa em espiral com os 21 módulos da trilha do Generative AI Developer Professional, até a certificação.",
    code: "AIP-C01",
    src: "/launch-assets/map-aip.webp",
  },
  {
    alt: "Mapa de rede neural com os 18 módulos da trilha do Machine Learning Engineer Associate, até a certificação.",
    code: "MLA-C02",
    src: "/launch-assets/map-mla.webp",
  },
  {
    alt: "Cidade flutuante com os 16 módulos da trilha do AI Business Strategist, do primeiro nível até a torre da IA em escala.",
    code: "AIB-C01",
    src: "/launch-assets/map-aib.webp",
  },
] as const;

const areas = [
  { label: "Conceitos de nuvem", tone: "bg-[#1479ff]", width: "78%" },
  { label: "Segurança", tone: "bg-[#5aa9ff]", width: "52%" },
  { label: "Redes", tone: "bg-[#8be0ff]", width: "34%" },
] as const;

const premiumEase = [0.22, 1, 0.36, 1] as const;
const focusRing = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300";

export function LaunchHero() {
  const { reduce, mounted } = useReducedMotionSafe();
  const [activeMapIndex, setActiveMapIndex] = useState(0);

  // setTimeout (not setInterval) re-arms on every activeMapIndex change, so a
  // manual click below restarts the countdown instead of racing the next auto-advance.
  useEffect(() => {
    if (reduce) return;
    const timer = window.setTimeout(() => {
      setActiveMapIndex((current) => (current + 1) % heroMaps.length);
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [reduce, activeMapIndex]);

  const activeMap = heroMaps[activeMapIndex];
  const accent = certificationAccents[activeMap.code] ?? "#1479ff";
  const badgeOf = (code: string) => `/launch-assets/badge-${code.slice(0, 3).toLowerCase()}.webp`;

  function showNextMap() {
    setActiveMapIndex((current) => (current + 1) % heroMaps.length);
  }

  return (
    <section id="top" aria-labelledby="launch-hero-title" className="relative isolate z-10 flow-root bg-[#060b1a] text-[#e8f0ff]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute left-1/2 top-[-14rem] h-[38rem] w-[56rem] -translate-x-1/2 bg-[radial-gradient(closest-side,rgba(20,121,255,0.4),transparent)] sm:h-[42rem] sm:w-[64rem]" />
        {/* Brilho na cor da certificação em destaque; troca junto com o mapa. */}
        <div className="absolute left-1/2 top-[18rem] h-[34rem] w-[48rem] -translate-x-1/2 rounded-full opacity-25 blur-3xl transition-colors duration-700 sm:top-[22rem] sm:w-[70rem]" style={{ backgroundColor: accent }} />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_at_50%_20%,black,transparent_70%)]" />
        <Snowfall count={30} />
      </div>
      <LightString className="top-[6.75rem] h-12 sm:top-[7.75rem] sm:h-16" />

      <div className={`mx-auto flex max-w-6xl flex-col items-center px-5 text-center sm:px-8 ${PROMO ? "pt-44 sm:pt-52 lg:pt-56" : "pt-28 sm:pt-36 lg:pt-44"}`}>
        <div className="flex flex-col items-center gap-3">
          <ul aria-label="As 12 certificações AWS da CloudStudy" className="flex items-center justify-center pl-2 sm:pl-3">
            {heroMaps.map((map, index) => {
              const active = index === activeMapIndex;
              return (
                <li key={map.code} className="-ml-2 sm:-ml-3">
                  <button
                    type="button"
                    onClick={() => setActiveMapIndex(index)}
                    aria-pressed={active}
                    aria-label={`Ver o mapa da trilha ${map.code}`}
                    className={`relative block rounded-full transition duration-300 ${focusRing} ${active ? "z-10 scale-125" : "opacity-80 hover:z-10 hover:scale-110 hover:opacity-100"}`}
                  >
                    <Image
                      src={badgeOf(map.code)}
                      alt=""
                      width={56}
                      height={56}
                      className="h-9 w-9 object-contain sm:h-14 sm:w-14"
                      style={active ? { filter: `drop-shadow(0 0 14px ${accent})` } : undefined}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="font-mono text-[0.6875rem] font-bold uppercase tracking-[0.14em] text-[#7fb6ff] sm:text-xs">
            12 certificações AWS · <span className="text-white">{activeMap.code}</span>
          </p>
        </div>

        {PROMO ? (
          <a href="#planos" className={`mt-6 inline-flex items-center gap-2 rounded-full border border-[#ff5a5f]/50 bg-[#ff5a5f]/15 px-4 py-2 text-sm font-bold text-[#ffd9da] transition-colors hover:bg-[#ff5a5f]/25 ${focusRing}`}>
            <Gift aria-hidden="true" className="h-4 w-4 text-[#ff8a8d]" />
            {PROMO.title}
            <span className="rounded-full bg-[#ff5a5f] px-2 py-0.5 text-xs font-extrabold uppercase tracking-wide text-white">{PROMO.discountLabel}</span>
          </a>
        ) : null}

        <h1 id="launch-hero-title" className="mt-6 max-w-4xl text-balance font-display text-[2.4rem] font-extrabold leading-[1.04] tracking-[-0.055em] text-white sm:text-6xl lg:text-[4.25rem]">
          Estude AWS sabendo exatamente o{" "}
          <span className="bg-gradient-to-r from-[#5aa9ff] to-[#8be0ff] bg-clip-text text-transparent">próximo passo.</span>
        </h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:mt-6 sm:text-lg sm:leading-8">
          Seu estudo se ajusta ao que você erra. Simulados, aulas e flashcards no mesmo lugar, com o Nimbo mostrando o que fazer agora.
        </p>

        <div className="mt-8 flex w-full max-w-sm flex-col gap-3 sm:mt-9 sm:w-auto sm:max-w-none sm:flex-row">
          <a href={START_URL} data-cta="experimentar" data-cta-position="hero" className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border-b-4 border-[#0b56bd] bg-[#1479ff] px-8 py-3 text-base font-bold text-white shadow-[0_14px_40px_-14px_rgba(20,121,255,0.9)] transition-colors hover:bg-[#0967e5] ${focusRing}`}>
            Experimentar grátis <ArrowRight aria-hidden="true" className="h-5 w-5" />
          </a>
          {PROMO ? (
            <a href="#planos" className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-2xl border-b-4 border-[#b93236] bg-[#ff5a5f] px-7 py-3 text-base font-bold text-white transition-colors hover:bg-[#f0484d] ${focusRing}`}>
              <Gift aria-hidden="true" className="h-5 w-5" /> Ver preços de Natal
            </a>
          ) : (
            <a href="#produto" className={`inline-flex min-h-14 items-center justify-center rounded-2xl border-2 border-white/25 px-7 py-3 text-base font-bold text-white transition-colors hover:bg-white/10 ${focusRing}`}>
              Ver como funciona
            </a>
          )}
        </div>
        <p className="mt-4 text-sm font-semibold text-slate-400">
          Sem cartão de crédito. Crie sua conta e escolha uma certificação.
          {PROMO ? <span className="mt-1 block text-[#ffd166]">No Natal: All Access por {formatBrl(currentCents("all-access-monthly", ALL_ACCESS_MONTHLY_CENTS))} no 1º mês, até {PROMO.endsLabel}.</span> : null}
        </p>
      </div>

      <div className="relative z-10 mx-auto -mb-20 mt-10 max-w-6xl px-3 sm:-mb-28 sm:mt-14 sm:px-8 lg:-mb-32">
        <motion.div
          className="rounded-[1.5rem] border border-white/15 bg-gradient-to-b from-[#0e1a38] to-[#0a1226] sm:rounded-[1.75rem]"
          style={{ boxShadow: `0 40px 120px -30px ${accent}80`, transition: "box-shadow .7s ease" }}
          // Entrada so depois de montar: assim o primeiro desenho bate com o do servidor e quem
          // pediu menos movimento ve o painel aparecer sem animacao.
          initial={{ opacity: 0, y: 28 }}
          animate={mounted ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
          transition={reduce ? { duration: 0 } : { duration: 0.8, ease: premiumEase, delay: 0.15 }}
        >
          <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3 sm:px-5">
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#2a3556]" />
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#2a3556]" />
            <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-[#2a3556]" />
            <span className="ml-2 truncate font-mono text-xs text-slate-400">app.cloudstudy.com.br/dashboard</span>
            <span className="ml-auto shrink-0 rounded-full border border-white/15 px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-[0.1em] text-slate-400">Exemplo</span>
          </div>

          <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-[1.45fr_1fr] lg:gap-6">
            <div className="relative flex items-center justify-center pb-10 pt-8 sm:pb-12 lg:pt-4">
              <button
                type="button"
                onClick={showNextMap}
                aria-label="Ver o mapa da próxima certificação"
                className={`relative block w-[94%] cursor-pointer appearance-none rounded-3xl border-0 bg-transparent p-0 text-left ${focusRing}`}
              >
                <Image
                  src={heroMaps[0].src}
                  alt=""
                  width={1440}
                  height={810}
                  priority
                  sizes="(min-width: 1024px) 600px, 92vw"
                  className="invisible h-auto w-full -rotate-2 rounded-3xl border-[6px] border-white"
                  aria-hidden="true"
                />
                {heroMaps.map((map, index) => (
                  <Image
                    key={map.src}
                    src={map.src}
                    alt={map.alt}
                    width={1440}
                    height={810}
                    priority={index === 0}
                    sizes="(min-width: 1024px) 600px, 92vw"
                    className="absolute inset-0 h-full w-full -rotate-2 rounded-3xl border-[6px] border-white object-contain shadow-[0_36px_70px_-26px_rgba(0,0,0,0.75)] transition-opacity duration-700 ease-out"
                    style={{ opacity: index === activeMapIndex ? 1 : 0 }}
                  />
                ))}
                <div aria-hidden="true" className="absolute inset-x-0 bottom-2 flex items-center justify-center gap-1.5">
                  {heroMaps.map((map, index) => (
                    <span
                      key={map.src}
                      className={`h-1.5 rounded-full transition-all duration-500 ${index === activeMapIndex ? "w-5 bg-white" : "w-1.5 bg-white/40"}`}
                    />
                  ))}
                </div>
              </button>
              <div className="absolute right-1 top-0 flex items-center gap-2 rounded-2xl bg-white px-3 py-2 text-xs font-extrabold text-[#0b2a6f] shadow-[0_16px_34px_-14px_rgba(0,0,0,0.6)] sm:text-[0.8125rem]">
                <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#1479ff]" />
                Você está no módulo 3
              </div>
              <motion.div
                className="absolute -bottom-6 -left-1 w-28 will-change-transform sm:-bottom-8 sm:-left-3 sm:w-40 lg:w-44"
                animate={reduce ? { y: 0 } : { y: [0, -7, 0] }}
                transition={reduce ? { duration: 0 } : { duration: 4.6, ease: "easeInOut", repeat: Infinity }}
              >
                <Image src="/launch-assets/robot-hero.webp" alt="Nimbo, mentor da CloudStudy, apresentando a jornada de estudos." width={960} height={960} priority sizes="(min-width: 1024px) 176px, (min-width: 640px) 160px, 112px" className="h-auto w-full drop-shadow-[0_18px_22px_rgba(0,0,0,0.5)]" />
                <NimboChristmasOutfit pose="hero" id="nimbo-hero" />
              </motion.div>
            </div>

            <div className="flex flex-col gap-4">
              <div className="hidden rounded-[1.125rem] border border-white/10 bg-white/[0.04] p-5 md:block">
                <ul aria-label="Exemplo: trilha CLF-C02" className="grid gap-3">
                  {trailSteps.map((step) => (
                    <li
                      key={step.label}
                      className={`flex items-center gap-3 text-[0.9375rem] font-bold ${"current" in step ? "-mx-3 rounded-xl border border-[#5aa9ff]/40 bg-[#1479ff]/15 px-3 py-2.5 text-white" : "done" in step ? "text-white" : "text-slate-500"}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${"done" in step ? "bg-[#1479ff]" : "current" in step ? "border-2 border-[#5aa9ff]" : "border-2 border-[#2a3556]"}`}
                      >
                        {"done" in step ? <Check className="h-3.5 w-3.5 text-white" strokeWidth={3} /> : null}
                      </span>
                      {step.label}
                      {"current" in step ? <span className="ml-auto font-mono text-[0.625rem] uppercase tracking-[0.1em] text-[#8be0ff]">Agora</span> : null}
                    </li>
                  ))}
                </ul>
              </div>

              <div role="group" aria-label="Exemplo: desempenho por área" className="flex flex-1 flex-col gap-4 rounded-[1.125rem] border border-white/10 bg-white/[0.04] p-5">
                {areas.map((area, index) => (
                  <div key={area.label}>
                    <p className="text-[0.8125rem] font-bold text-slate-300">{area.label}</p>
                    <div className="mt-1.5 h-2 rounded-full bg-[#16213f]">
                      <motion.div
                        className={`h-2 rounded-full ${area.tone}`}
                        initial={{ width: 0 }}
                        animate={{ width: mounted ? area.width : 0 }}
                        transition={reduce ? { duration: 0 } : { duration: 0.9, ease: premiumEase, delay: 0.6 + index * 0.12 }}
                      />
                    </div>
                  </div>
                ))}
                <p className="mt-auto rounded-xl border border-[#8be0ff]/35 bg-[#8be0ff]/10 px-3.5 py-3 text-[0.8125rem] font-bold leading-5 text-[#8be0ff]">
                  Você errou 3 questões de Redes. Foco recomendado: módulo 5, Redes e conectividade.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
