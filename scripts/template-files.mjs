/* Turns a template spec (gen-templates.mjs) into blank Word and Excel files.
 * Same fields, tables and wording as the web form, so the three versions of a
 * template cannot drift apart. Excel versions carry live formulas for line
 * amounts, totals and weighted scores. */
import { xlsx, docx, para, table, plainText as P, S, col } from './lib-ooxml.mjs';

const WIDTH = { w6: 7, w8: 9, w10: 11, w12: 12, w14: 14, w16: 16, mid: 30, wide: 46, ta: 28 };
const cw = cls => { for (const k of String(cls).split(/\s+/)) if (WIDTH[k]) return WIDTH[k]; return 20; };
const label = f => P(f[1]);

/* ------------------------------------------------------------------ xlsx ---- */
export function toXlsx(t, url) {
  const mainTable = t.blocks.find(b => b.table);
  let widths = mainTable ? mainTable.cols.map(c => cw(c[2])) : [24, 24, 24, 24];
  while (widths.length < 4) widths.push(18);
  const N = widths.length, last = col(N - 1);
  /* fields: label across the first columns until ~22 characters wide */
  let span = 1; while (span < N - 1 && widths.slice(0, span).reduce((a, b) => a + b, 0) < 22) span++;
  const rows = [], merges = [];
  const add = (cells, h) => { rows.push({ cells, h }); return rows.length; };
  const mergeRow = (r, c0 = 0, c1 = N - 1) => { if (c1 > c0) merges.push(`${col(c0)}${r}:${col(c1)}${r}`); };
  const field = (f) => {
    const isArea = f[2] && f[2].t === 'area';
    const cells = [{ v: label(f), s: S.label }]; for (let i = 1; i < span; i++) cells.push({ s: S.label });
    cells.push({ v: f[2] && f[2].t === 'select' ? f[2].opts.filter(Boolean).join(' / ') : '', s: f[2] && f[2].t === 'select' ? S.sub : S.input });
    for (let i = span + 1; i < N; i++) cells.push({ s: S.input });
    const r = add(cells, isArea ? 15 * Math.max(2, f[2].rows || 3) : 18);
    mergeRow(r, 0, span - 1); mergeRow(r, span, N - 1);
  };

  const r1 = add([{ v: t.docTitle, s: S.title }], 24); mergeRow(r1);
  if (t.sub) { const r = add([{ v: P(t.sub), s: S.sub }]); mergeRow(r); }
  add([]);
  t.head.forEach(field);
  for (const b of t.blocks) {
    if (b.grid) { add([]); b.fields.forEach(field); }
    else if (b.heading) { add([]); const r = add([{ v: P(b.heading), s: S.heading }], 18); mergeRow(r); }
    else if (b.table) {
      add([]);
      if (b.caption) { const r = add([{ v: P(b.caption), s: S.heading }], 18); mergeRow(r); }
      const hr = add(b.cols.map(c => ({ v: P(c[1]), s: S.header })), 30);
      const first = hr + 1, n = Math.max(b.rows, (b.pre || []).length);
      const idx = k => b.cols.findIndex(c => c[0] === k);
      for (let i = 0; i < n; i++) {
        const r = first + i, pre = (b.pre || [])[i] || [];
        const cells = b.cols.map((c, ci) => ({ v: pre[ci] != null ? P(pre[ci]) : '', s: /num/.test(c[2]) ? S.money : S.input }));
        if (b.money) { const q = col(idx('qty')), p = col(idx('price')); cells[idx('amount')] = { f: `IF(AND(${q}${r}<>"",${p}${r}<>""),${q}${r}*${p}${r},"")`, s: S.moneyF }; }
        if (b.prod) { const [a, c2, o] = b.prod.split(',').map(idx); cells[o] = { f: `IF(AND(${col(a)}${r}<>"",${col(c2)}${r}<>""),${col(a)}${r}*${col(c2)}${r}/100,"")`, s: S.numF }; }
        add(cells, /desc|ta/.test(b.cols.map(c => c[0] + ' ' + c[2]).join(' ')) ? 30 : 18);
      }
      const lastRow = first + n - 1;
      if (b.sum) {
        const cells = b.cols.map((c, ci) => b.sum.includes(c[0]) ? { f: `SUM(${col(ci)}${first}:${col(ci)}${lastRow})`, s: S.numF } : (c[0] === 'desc' ? { v: P(b.sumLabel || 'Totals'), s: S.bold } : null));
        add(cells, 18);
      }
      if (b.money) t._amount = { c: col(idx('amount')), first, lastRow };
    }
    else if (b.totals && t._amount) {
      const a = t._amount, lc = N - 2;
      const refs = {};
      b.totals.forEach(([id, lab]) => {
        const r = rows.length + 1; refs[id] = `${last}${r}`;
        const cells = []; cells[lc] = { v: P(lab), s: S.bold };
        if (id === 'subtotal') cells[N - 1] = { f: `SUM(${a.c}${a.first}:${a.c}${a.lastRow})`, s: S.moneyF };
        else if (id === 'total') cells[N - 1] = { f: `${refs.subtotal}+N(${refs.tax || '0'})+N(${refs.freight || '0'})`.replace('N(0)', '0'), s: S.moneyF };
        else cells[N - 1] = { v: '', s: S.money };
        add(cells, 18);
      });
    }
    else if (b.checks) { add([]); b.checks.forEach(([, lab]) => { const r = add([{ v: '☐  ' + P(lab), s: S.normal }], 18); mergeRow(r); }); }
    else if (b.sign) {
      add([]);
      b.sign.forEach(([lab]) => { add([], 24); const cells = [{ v: P(lab) + ':', s: S.label }]; for (let i = 1; i < span; i++) cells.push({ s: S.label }); cells.push({ s: S.input }); for (let i = span + 1; i < N; i++) cells.push({ s: S.input }); const r = add(cells, 24); mergeRow(r, 0, span - 1); mergeRow(r, span, N - 1); });
    }
    else if (b.foot) { add([]); const r = add([{ v: P(b.foot), s: S.note }], 15 * Math.ceil(P(b.foot).length / (N * 9))); mergeRow(r); }
  }
  add([]);
  const rf = add([{ v: `Template from ${url}. A general-purpose template, not legal advice.`, s: S.note }], 15); mergeRow(rf);
  delete t._amount;
  return xlsx({ name: P(t.short), widths, rows, merges, landscape: N > 6 });
}

/* ------------------------------------------------------------------ docx ---- */
export function toDocx(t, url) {
  const FULL = 10080;
  let body = para(t.docTitle, { b: true, sz: 36, after: 40 });
  if (t.sub) body += para(P(t.sub), { color: '5A6475', after: 160 });
  const fieldTable = fields => {
    const rows = [];
    for (let i = 0; i < fields.length; i += 2) {
      const a = fields[i], b2 = fields[i + 1];
      const val = f => f[2] && f[2].t === 'select' ? f[2].opts.filter(Boolean).join(' / ') : '';
      rows.push([{ t: label(a), b: true, shade: true }, { t: val(a), color: '5A6475' }, b2 ? { t: label(b2), b: true, shade: true } : '', b2 ? { t: val(b2), color: '5A6475' } : '']);
    }
    return table([1900, 3140, 1900, 3140], rows, { minH: 420 });
  };
  body += fieldTable(t.head);
  for (const b of t.blocks) {
    if (b.grid) body += fieldTable(b.fields);
    else if (b.heading) body += para(P(b.heading), { b: true, sz: 24, before: 120, keep: true });
    else if (b.table) {
      if (b.caption) body += para(P(b.caption), { b: true, sz: 22, before: 80, keep: true });
      const ws = b.cols.map(c => cw(c[2])), tot = ws.reduce((a, c) => a + c, 0), widths = ws.map(w => Math.round(w / tot * FULL));
      const n = Math.max(b.rows, (b.pre || []).length);
      const rows = [b.cols.map(c => P(c[1]))];
      for (let i = 0; i < n; i++) { const pre = (b.pre || [])[i] || []; rows.push(b.cols.map((c, ci) => pre[ci] != null ? P(pre[ci]) : '')); }
      if (b.sum) rows.push(b.cols.map(c => c[0] === 'desc' ? { t: P(b.sumLabel || 'Totals'), b: true } : (b.sum.includes(c[0]) ? { t: '', shade: true } : '')));
      body += table(widths, rows, { header: true, minH: 400 });
    }
    else if (b.totals) body += table([FULL - 4000, 1800, 2200], b.totals.map(([, lab]) => ['', { t: P(lab), b: true }, '']), { minH: 380 });
    else if (b.checks) body += b.checks.map(([, lab]) => para('☐  ' + P(lab), { after: 60 })).join('');
    else if (b.sign) body += table(b.sign.map(() => Math.floor(FULL / b.sign.length)), [b.sign.map(() => ''), b.sign.map(([lab]) => ({ t: P(lab), color: '5A6475', sz: 16 }))], { minH: 700 });
    else if (b.foot) body += para(P(b.foot), { i: true, sz: 16, color: '5A6475' });
  }
  body += para(`Template from ${url}. A general-purpose template, not legal advice.`, { i: true, sz: 16, color: '5A6475', before: 160 });
  return docx(body);
}
