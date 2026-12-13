"use client";

import { useEffect, useState, type FormEvent } from "react";
import { getUtms } from "@/lib/utms";
import { track, trackLead } from "@/lib/tracking";
import m from "./sites.module.css";

/* Formulário da LP de sites, dentro do pop-up "form". Grava em accyon_leads
   (form_slug "lp-sites") e leva ao WhatsApp com a mensagem do pacote: no celular redireciona;
   no computador mostra um QR code (public/sites/qr/<pacote>.png, mesma mensagem) para abrir no celular. */

const FORM_SLUG = "lp-sites";
const WHATSAPP = "5521979700821";

export const PACOTES_MSG = {
  site: { rotulo: "Site", msg: "Oi, Matheus. Quero fechar o pacote Site" },
  painel: { rotulo: "Site + Painel", msg: "Oi, Matheus. Quero fechar o pacote Site + Painel" },
  ensaio: {
    rotulo: "Site + Painel + Ensaio Fotográfico",
    msg: "Oi, Matheus. Quero fechar o pacote Site + Painel + Geração de Ensaio Fotográfico",
  },
} as const;
type Pacote = keyof typeof PACOTES_MSG;

/** +55 (21) 97970-0821: DDI, DDD e número (8 ou 9 dígitos). */
function maskPhone(v: string): string {
  const d = v.replace(/\D/g, "").slice(0, 13);
  if (!d) return "";
  let s = `+${d.slice(0, 2)}`;
  if (d.length > 2) s += ` (${d.slice(2, 4)}`;
  if (d.length > 4) {
    const n = d.slice(4);
    s += `) ${n.length > 8 ? `${n.slice(0, 5)}-${n.slice(5)}` : n.length > 4 ? `${n.slice(0, 4)}-${n.slice(4)}` : n}`;
  }
  return s;
}

export function SitesLeadForm() {
  const [nome, setNome] = useState("");
  const [instagram, setInstagram] = useState("");
  const [whatsapp, setWhatsapp] = useState("55");
  const [empresa, setEmpresa] = useState("");
  const [pacote, setPacote] = useState<Pacote | "">("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [waUrl, setWaUrl] = useState("");
  const [qr, setQr] = useState<Pacote | "">(""); // computador: obrigado com QR em vez de redirecionar

  // Quem abriu o pop-up define o pacote: cartão (data-pacote) já marca; botão genérico deixa escolher.
  useEffect(() => {
    const abriu = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-abre="form"]');
      if (!el) return;
      const p = el.dataset.pacote as Pacote | undefined;
      setPacote(p && p in PACOTES_MSG ? p : "");
      setErro("");
      track("form_start", { formSlug: FORM_SLUG, origem: el.dataset.cta });
    };
    document.addEventListener("click", abriu);
    return () => document.removeEventListener("click", abriu);
  }, []);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    let d = whatsapp.replace(/\D/g, "");
    if (d.length === 10 || d.length === 11) d = `55${d}`; // apagou o DDI: assume Brasil
    const ig = instagram.trim().replace(/^@+/, "");
    if (!nome.trim()) return setErro("Digite seu nome.");
    if (!ig) return setErro("Digite o @ do seu Instagram.");
    if (d.length < 12 || d.length > 13) return setErro("Digite o WhatsApp com DDI, DDD e número. Ex.: +55 (21) 99999-9999.");
    if (!empresa.trim()) return setErro("Digite o nome da empresa.");
    if (!pacote) return setErro("Escolha um pacote.");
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
          empresa: empresa.trim(),
          respostas: { instagram: `@${ig}`, pacote },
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
      const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(PACOTES_MSG[pacote].msg)}`;
      setWaUrl(url);
      if (matchMedia("(min-width: 1024px) and (hover: hover) and (pointer: fine)").matches) setQr(pacote);
      else window.location.href = url;
    } catch (err) {
      track("form_error", { formSlug: FORM_SLUG });
      setErro(err instanceof Error ? err.message : "Ocorreu um erro. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  }

  if (waUrl && qr) {
    return (
      <div role="status" className="space-y-4 text-center">
        <p className="text-corpo text-ink">Recebi, {nome.trim().split(/\s+/)[0]}. Obrigado!</p>
        <p className="text-legenda text-ink-2">
          Aponte a câmera do celular para o QR code: a conversa abre no meu WhatsApp com o pacote{" "}
          <span className="text-ink">{PACOTES_MSG[qr].rotulo}</span> já escrito.
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/sites/qr/${qr}.png`} alt="QR code para abrir a conversa no WhatsApp" width={240} height={240} className="mx-auto block h-60 w-60 rounded-xl bg-white p-2" />
        <p className="text-legenda text-ink-2">
          Prefere pelo computador?{" "}
          <a href={waUrl} target="_blank" rel="noopener" className="text-sinal underline underline-offset-4">
            Abrir o WhatsApp Web
          </a>
          .
        </p>
      </div>
    );
  }

  if (waUrl) {
    return (
      <div role="status" className="space-y-4">
        <p className="text-corpo text-ink">Recebi, {nome.trim().split(/\s+/)[0]}. Abrindo o WhatsApp...</p>
        <p className="text-legenda text-ink-2">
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
    "w-full border border-line-2 bg-bg px-3 py-2 text-corpo text-ink outline-none transition-colors focus:border-sinal";
  const label = "mb-1 block text-legenda text-ink-2";

  return (
    <form onSubmit={enviar} noValidate className="space-y-2.5">
      <fieldset>
        <legend className={label}>Pacote</legend>
        <div className="grid grid-cols-3 gap-2">
          {(Object.keys(PACOTES_MSG) as Pacote[]).map((k) => (
            <label
              key={k}
              className={`flex min-h-[3rem] cursor-pointer items-center justify-center border px-2 py-2 text-center text-legenda leading-tight transition-colors focus-within:ring-2 focus-within:ring-sinal ${pacote === k ? "border-sinal bg-[rgba(12,152,222,.14)] text-ink" : "border-line-2 text-ink-2 hover:text-ink"}`}
            >
              <input type="radio" name="pacote" value={k} checked={pacote === k} onChange={() => setPacote(k)} className="sr-only" />
              {PACOTES_MSG[k].rotulo}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="f-nome" className={label}>Nome</label>
        <input id="f-nome" className={input} value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" required />
      </div>
      <div>
        <label htmlFor="f-ig" className={label}>Instagram</label>
        <input id="f-ig" className={input} value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="@seuperfil" autoCapitalize="off" autoCorrect="off" spellCheck={false} required />
      </div>
      <div>
        <label htmlFor="f-whats" className={label}>WhatsApp</label>
        <input id="f-whats" type="tel" inputMode="numeric" className={`${input} mono`} value={maskPhone(whatsapp)} onChange={(e) => setWhatsapp(e.target.value.replace(/\D/g, ""))} onFocus={(e) => { const el = e.currentTarget; requestAnimationFrame(() => el.setSelectionRange(el.value.length, el.value.length)); }} placeholder="+55 (21) 99999-9999" autoComplete="tel" required />
      </div>
      <div>
        <label htmlFor="f-empresa" className={label}>Nome da empresa</label>
        <input id="f-empresa" className={input} value={empresa} onChange={(e) => setEmpresa(e.target.value)} autoComplete="organization" required />
      </div>

      {erro && <p role="alert" className="mono text-legenda text-danger">{erro}</p>}

      <button type="submit" disabled={enviando} data-cta="formulario" className={`${m.brilho} w-full`}>
        {enviando ? "Enviando..." : "Enviar"}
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
