"use client";

import { useEffect, useState, type FormEvent } from "react";
import { getUtms } from "@/lib/utms";
import { track, trackLead } from "@/lib/tracking";
import m from "./sites.module.css";

/* Formulário da LP de sites: 4 campos numa tela só, grava em accyon_leads
   (form_slug "lp-sites") e abre o WhatsApp com a mensagem pronta. */

const FORM_SLUG = "lp-sites";
const WHATSAPP = "5521979700821";
const OPCOES_SITE = ["Não tenho", "Tenho, mas quero refazer", "Só tenho Instagram"];

function maskPhone(v: string): string {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (!d) return "";
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

export function SitesLeadForm() {
  const [nome, setNome] = useState("");
  const [negocio, setNegocio] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [temSite, setTemSite] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [waUrl, setWaUrl] = useState("");
  const [started, setStarted] = useState(false);
  const [pacote, setPacote] = useState("");

  // Botões "Quero este pacote" (data-pacote) levam ao formulário com o pacote anotado.
  useEffect(() => {
    const clique = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>("[data-pacote]");
      if (a?.dataset.pacote) setPacote(a.dataset.pacote);
    };
    document.addEventListener("click", clique);
    return () => document.removeEventListener("click", clique);
  }, []);

  useEffect(() => {
    if (!waUrl) return;
    const t = setTimeout(() => (window.location.href = waUrl), 2500);
    return () => clearTimeout(t);
  }, [waUrl]);

  function inicio() {
    if (started) return;
    setStarted(true);
    track("form_start", { formSlug: FORM_SLUG });
  }

  async function enviar(e: FormEvent) {
    e.preventDefault();
    const d = whatsapp.replace(/\D/g, "");
    if (!nome.trim()) return setErro("Digite seu nome.");
    if (!negocio.trim()) return setErro("Conte o nome do negócio e o que ele faz.");
    if (d.length < 10 || d.length > 11) return setErro("Digite o WhatsApp com DDD (ex.: 21999999999).");
    if (!temSite) return setErro("Marque se hoje você tem site.");
    setErro("");
    setEnviando(true);
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          form_slug: FORM_SLUG,
          nome: nome.trim(),
          whatsapp: d,
          empresa: negocio.trim(),
          respostas: pacote ? { tem_site: temSite, pacote } : { tem_site: temSite },
          utms: getUtms(),
          metadata: {
            userAgent: navigator.userAgent,
            language: navigator.language,
            screenResolution: `${screen.width}x${screen.height}`,
            windowSize: `${window.innerWidth}x${window.innerHeight}`,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Erro ao enviar.");
      trackLead({ eventId: json._eventId, formSlug: FORM_SLUG });
      const msg = `Oi! Acabei de preencher o formulário na página da Accyon. Sou ${nome.trim()}, do ${negocio.trim()}. Quero conversar sobre um site para o meu negócio.${pacote ? ` Tenho interesse no ${pacote}.` : ""}`;
      setWaUrl(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`);
    } catch (err) {
      track("form_error", { formSlug: FORM_SLUG });
      setErro(err instanceof Error ? err.message : "Ocorreu um erro. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  if (waUrl) {
    return (
      <div role="status" className="animate-step-in border border-line-2 bg-surface p-6 md:p-8">
        <p className="text-subtitulo text-ink">Recebi, {nome.trim().split(/\s+/)[0]}. Agradeço o contato.</p>
        <p className="mt-4 text-corpo text-ink-2">
          Agora vou abrir o WhatsApp com uma mensagem pronta. É só tocar em enviar e a gente começa a conversar.
        </p>
        <p className="mt-4 text-legenda text-ink-2">
          Se o WhatsApp não abrir sozinho,{" "}
          <a href={waUrl} className="text-sinal underline underline-offset-4">
            toque aqui
          </a>
          .
        </p>
      </div>
    );
  }

  const input =
    "w-full border border-line-2 bg-surface p-4 text-corpo text-ink outline-none transition-colors focus:border-sinal";
  const label = "mb-2 block text-legenda text-ink-2";

  return (
    <form onSubmit={enviar} onFocus={inicio} noValidate className="space-y-5">
      <div>
        <label htmlFor="f-nome" className={label}>Seu nome</label>
        <input id="f-nome" className={input} value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" required />
      </div>
      <div>
        <label htmlFor="f-negocio" className={label}>Nome do negócio e o que ele faz</label>
        <input id="f-negocio" className={input} value={negocio} onChange={(e) => setNegocio(e.target.value)} placeholder="Ex.: Pizzaria Bella, delivery de pizza" autoComplete="organization" required />
      </div>
      <div>
        <label htmlFor="f-whats" className={label}>Seu WhatsApp com DDD</label>
        <input id="f-whats" type="tel" inputMode="numeric" className={`${input} mono`} value={maskPhone(whatsapp)} onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, ""))} placeholder="(21) 99999-9999" autoComplete="tel-national" required />
      </div>
      <fieldset>
        <legend className={label}>Hoje você tem site?</legend>
        <div className="grid gap-2">
          {OPCOES_SITE.map((o) => (
            <label
              key={o}
              className={`flex cursor-pointer items-center gap-3 border bg-surface p-4 text-corpo transition-colors ${temSite === o ? "border-sinal text-ink" : "border-line-2 text-ink-2 hover:text-ink"}`}
            >
              <input type="radio" name="tem_site" value={o} checked={temSite === o} onChange={() => setTemSite(o)} className="accent-[#0c98de]" />
              {o}
            </label>
          ))}
        </div>
      </fieldset>

      {pacote && (
        <p className="flex items-center justify-between gap-3 border border-sinal bg-surface p-4 text-legenda text-ink-2">
          <span>
            Pacote de interesse: <strong className="font-medium text-ink">{pacote}</strong>
          </span>
          <button type="button" onClick={() => setPacote("")} className="text-sinal underline underline-offset-4">
            remover
          </button>
        </p>
      )}

      {erro && (
        <p role="alert" className="mono text-legenda text-danger">{erro}</p>
      )}

      <button
        type="submit"
        disabled={enviando}
        data-cta="formulario"
        className={`${m.brilho} w-full`}
      >
        {enviando ? "Enviando..." : "Enviar e conversar no WhatsApp"}
      </button>
      <p className="text-legenda text-ink-2">
        Seus dados são usados só para eu entrar em contato com você. Veja a{" "}
        <a href="https://www.accyon.com.br/privacidade" className="text-sinal underline underline-offset-4">
          política de privacidade
        </a>
        .
      </p>
    </form>
  );
}
