"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Cloud } from "lucide-react";

import {
  CLOUD_INTERESTS,
  CLOUD_INTEREST_STORAGE_KEY,
  readMarketingConsent,
  type CloudInterest,
} from "../../lib/landing-tracking";
import { START_URL } from "../../lib/launch-links";

// Só o nome dos provedores, em texto: sem logotipo, ícone ou cor deles.
const clouds: readonly { id: CloudInterest; name: string; detail: string }[] = [
  { id: "azure", name: "Microsoft Azure", detail: "Começa pela AZ-900 (Azure Fundamentals)." },
  { id: "google-cloud", name: "Google Cloud", detail: "Na sequência, pelos fundamentos." },
];

const focusRing = "focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1479ff] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f4f9ff]";

function readChosen(): CloudInterest[] {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(CLOUD_INTEREST_STORAGE_KEY) ?? "[]");
    return Array.isArray(stored) ? CLOUD_INTERESTS.filter((cloud) => stored.includes(cloud)) : [];
  } catch {
    return [];
  }
}

function countInterest(cloud: CloudInterest) {
  try {
    navigator.sendBeacon("/api/cloud-interest", cloud);
  } catch {
    // A lost count never gets in the way of the visitor.
  }
  // The Pixel only exists on the page after the visitor accepted marketing.
  if (readMarketingConsent(document.cookie) === "accepted") {
    window.fbq?.("trackCustom", "CloudInterest", { cloud });
  }
}

export function ComingCloudsSection() {
  const [chosen, setChosen] = useState<CloudInterest[]>([]);

  useEffect(() => {
    setChosen(readChosen());
  }, []);

  function choose(cloud: CloudInterest) {
    // One count per cloud and browser: a second tap changes nothing.
    if (chosen.includes(cloud)) return;
    const next = [...chosen, cloud];
    setChosen(next);
    try {
      window.localStorage.setItem(CLOUD_INTEREST_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage blocked: the choice still counts once on this page.
    }
    countInterest(cloud);
  }

  return (
    <section aria-labelledby="coming-clouds-title" className="-mt-6 px-5 pb-6 sm:-mt-8 sm:px-8 sm:pb-8 lg:-mt-12 lg:pb-10">
      <div className="mx-auto max-w-6xl rounded-[2rem] border-2 border-[#e1ecfb] bg-[#f4f9ff] p-5 sm:p-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-center lg:gap-12 lg:p-10">
        <div className="text-center lg:text-left">
          <p className="inline-flex items-center rounded-full bg-[#0b2a6f] px-3 py-1 text-xs font-bold uppercase tracking-[0.14em] text-[#8be0ff]">Em breve</p>
          <h2 id="coming-clouds-title" className="mt-4 text-balance font-display text-2xl font-extrabold leading-[1.1] tracking-[-0.04em] text-[#0b2a6f] sm:text-4xl">
            Azure e Google Cloud estão a caminho.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base leading-7 text-slate-600 lg:mx-0">
            A CloudStudy vai além da AWS. Diga qual cloud você quer estudar e ajude a gente a decidir o que chega primeiro.
          </p>
        </div>

        <div className="mt-6 lg:mt-0">
          <ul className="grid gap-3">
            {clouds.map((cloud) => {
              const picked = chosen.includes(cloud.id);
              return (
                <li key={cloud.id}>
                  <button
                    type="button"
                    onClick={() => choose(cloud.id)}
                    aria-pressed={picked}
                    className={`flex min-h-16 w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition ${focusRing} ${
                      picked ? "border-[#0b2a6f] bg-[#0b2a6f] text-white" : "border-[#cfe0f7] bg-white text-[#0b2a6f] hover:border-[#1479ff]"
                    }`}
                  >
                    <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${picked ? "bg-white/10 text-[#8be0ff]" : "bg-[#e8f1fd] text-[#1479ff]"}`}>
                      {picked ? <Check aria-hidden="true" className="h-5 w-5" /> : <Cloud aria-hidden="true" className="h-5 w-5" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-base font-extrabold tracking-[-0.02em]">{cloud.name}</span>
                      <span className={`block text-sm leading-5 ${picked ? "text-slate-300" : "text-slate-600"}`}>{cloud.detail}</span>
                    </span>
                    <span className={`shrink-0 text-sm font-bold ${picked ? "text-[#8be0ff]" : "text-[#1479ff]"}`}>{picked ? "Anotado" : "Quero"}</span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div aria-live="polite" className="mt-3 text-center text-sm leading-6 text-slate-600 lg:text-left">
            {chosen.length ? (
              <p>
                Anotado, valeu. Enquanto isso, dá para começar pela AWS.{" "}
                <a
                  href={START_URL}
                  data-cta="experimentar"
                  data-cta-position="em-breve"
                  className={`inline-flex items-center gap-1 font-bold text-[#1479ff] underline-offset-4 hover:underline ${focusRing}`}
                >
                  Experimentar grátis <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </a>
              </p>
            ) : (
              <p>Um toque só. Sem cadastro e sem e-mail.</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
