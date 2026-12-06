// Renderiza o markdown simples dos briefings de prospecção (títulos, listas, tabelas, parágrafos).
// Sem HTML cru: cada linha vira elemento React, então nada do texto é interpretado como HTML.
// ponytail: só o subconjunto que o modelo de briefing usa; trocar por react-markdown se o formato crescer.

function cells(line: string) {
  return line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
}

export function BriefingMarkdown({ text }: { text: string }) {
  const lines = text.replace(/\r/g, "").split("\n");
  const out: React.ReactNode[] = [];
  let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (l.startsWith("|")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("|")) {
        if (!/^\|[\s|:-]+\|?$/.test(lines[i])) rows.push(cells(lines[i]));
        i++;
      }
      const [head, ...body] = rows;
      out.push(
        <div key={i} className="my-2 overflow-x-auto">
        <table className="w-full text-[0.78rem]">
          <thead>
            <tr>{head.map((c, j) => <th key={j} className="pr-2 text-left font-semibold text-[var(--ink-2)]">{c}</th>)}</tr>
          </thead>
          <tbody>
            {body.map((r, k) => (
              <tr key={k} className="border-t border-[var(--line)] align-top">
                {r.map((c, j) => <td key={j} className="py-1 pr-2 break-words">{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        </div>,
      );
      continue;
    }
    if (l.startsWith("- ")) {
      const items: string[] = [];
      while (i < lines.length && lines[i].startsWith("- ")) items.push(lines[i++].slice(2));
      out.push(
        <ul key={i} className="my-1 list-disc space-y-0.5 pl-4">
          {items.map((t, k) => <li key={k}>{t}</li>)}
        </ul>,
      );
      continue;
    }
    if (l.startsWith("## ")) out.push(<h4 key={i} className="mt-3 font-semibold text-[var(--ink)]">{l.slice(3)}</h4>);
    else if (l.startsWith("# ")) out.push(<h3 key={i} className="text-[0.95rem] font-bold text-[var(--ink)]">{l.slice(2)}</h3>);
    else if (l.trim()) out.push(<p key={i} className="text-[var(--ink-2)]">{l}</p>);
    i++;
  }
  return <div className="space-y-1 text-[0.82rem] text-[var(--ink)]">{out}</div>;
}
