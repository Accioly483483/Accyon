// Renderiza o markdown simples dos briefings de prospecção e das entradas da biblioteca
// (títulos, listas com recuo, tabelas, blocos de código, **negrito** e `código` inline).
// Sem HTML cru: cada linha vira elemento React, então nada do texto é interpretado como HTML.
// ponytail: só o subconjunto que o modelo de briefing usa; trocar por react-markdown se o formato crescer.

function cells(line: string) {
  return line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
}

// **negrito** e `código` inline; o resto fica texto puro.
function inline(t: string) {
  return t.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, k) =>
    part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
      <strong key={k} className="font-semibold text-[var(--ink)]">{part.slice(2, -2)}</strong>
    ) : part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
      <code key={k} className="rounded bg-[var(--surface-2)] px-1 font-mono text-[0.92em]">{part.slice(1, -1)}</code>
    ) : (
      part
    ),
  );
}

export function BriefingMarkdown({ text, size = "sm" }: { text: string; size?: "sm" | "lg" }) {
  const lines = text.replace(/\r/g, "").split("\n");
  const out: React.ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (l.startsWith("```")) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) code.push(lines[i++]);
      i++;
      out.push(
        <pre key={out.length} className="my-2 overflow-x-auto rounded-[10px] border border-[var(--line)] bg-[var(--surface-2)] p-3 font-mono text-[0.78rem] leading-relaxed">
          <code>{code.join("\n")}</code>
        </pre>,
      );
      continue;
    }
    if (l.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        if (!/^\|[\s|:-]+\|?$/.test(lines[i])) rows.push(cells(lines[i]));
        i++;
      }
      const [head, ...body] = rows;
      out.push(
        <div key={out.length} className="my-2 overflow-x-auto">
        <table className="w-full text-[0.78rem]">
          <thead>
            <tr>{head.map((c, j) => <th key={j} className="pr-2 text-left font-semibold text-[var(--ink-2)]">{c}</th>)}</tr>
          </thead>
          <tbody>
            {body.map((r, k) => (
              <tr key={k} className="border-t border-[var(--line)] align-top">
                {r.map((c, j) => <td key={j} className="py-1 pr-2 break-words">{inline(c)}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        </div>,
      );
      continue;
    }
    if (/^\s*- /.test(l)) {
      const items: { depth: number; t: string }[] = [];
      while (i < lines.length && /^\s*- /.test(lines[i])) {
        const m = lines[i++].match(/^(\s*)- (.*)$/)!;
        items.push({ depth: Math.floor(m[1].length / 2), t: m[2] });
      }
      out.push(
        <ul key={out.length} className="my-1 list-disc space-y-0.5 pl-4">
          {items.map((it, k) => (
            <li key={k} style={{ marginLeft: `${it.depth * 1.1}rem` }}>{inline(it.t)}</li>
          ))}
        </ul>,
      );
      continue;
    }
    if (l.startsWith("### ")) out.push(<h4 key={out.length} className="mt-4 font-semibold text-[var(--ink)]">{inline(l.slice(4))}</h4>);
    else if (l.startsWith("## ")) out.push(<h4 key={out.length} className="mt-3 font-semibold text-[var(--ink)]">{inline(l.slice(3))}</h4>);
    else if (l.startsWith("# ")) out.push(<h3 key={out.length} className="text-[0.95rem] font-bold text-[var(--ink)]">{l.slice(2)}</h3>);
    else if (l.trim()) out.push(<p key={out.length} className="text-[var(--ink-2)]">{inline(l)}</p>);
    i++;
  }
  const base = size === "lg" ? "space-y-1.5 text-[0.92rem] leading-relaxed" : "space-y-1 text-[0.82rem]";
  return <div className={`${base} text-[var(--ink)]`}>{out}</div>;
}
