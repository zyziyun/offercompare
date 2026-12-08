export interface SourceRef {
  title?: string;
  agency?: string;
  url?: string;
  quote?: string;
  published?: string;
  effective?: string;
}
export interface SourceRow {
  path: string;
  sources: SourceRef[];
}

/** Walks a research JSON file and returns every node that carries a `source` or `sources` field. */
export function collectSources(data: unknown, path = ''): SourceRow[] {
  const out: SourceRow[] = [];
  const visit = (o: unknown, p: string) => {
    if (Array.isArray(o)) {
      o.forEach((v, i) => visit(v, `${p}[${i}]`));
      return;
    }
    if (!o || typeof o !== 'object') return;
    const rec = o as Record<string, unknown>;
    const src = rec.source ?? rec.sources;
    if (src) {
      const list = (Array.isArray(src) ? src : [src]).filter((x) => x && typeof x === 'object') as SourceRef[];
      if (list.length) out.push({ path: p.replace(/^\./, ''), sources: list });
    }
    for (const [k, v] of Object.entries(rec)) if (k !== 'source' && k !== 'sources') visit(v, `${p}.${k}`);
  };
  visit(data, path);
  return out;
}
