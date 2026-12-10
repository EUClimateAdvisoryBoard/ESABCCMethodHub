"""Parity check: the Excel Calculator against the module's TypeScript calculations.

Run from the repository root after build.ts:
    python3 scripts/indicator-database/check_xlsx.py

For every case in parity_cases.json (written by build.ts with the values from
src/lib/indicator-database/calc.ts) this sets the Calculator inputs, lets
LibreOffice recalculate the workbook headless, and compares the historic rate,
the % rate, and each scored benchmark's required rate and category. It then
does the same for sheet Dashboard: for each settings case in
dashboard_cases.json it sets the Dashboard settings and compares, for every
indicator, the historic pace and the required pace and score for 2030, 2040
and 2050 (read from the hidden helper columns). Exits 1 on
any difference above 1e-6 (relative) or any missing value, so a silent mismatch
cannot pass. Needs openpyxl and soffice (LibreOffice).
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile

import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
XLSX = os.path.join(ROOT, 'public/data/indicator-database/Indicator_database_v1.xlsx')
CASES = json.load(open(os.path.join(ROOT, 'scripts/indicator-database/parity_cases.json')))
DASH_CASES = json.load(open(os.path.join(ROOT, 'scripts/indicator-database/dashboard_cases.json')))
DASH_HEAD = 46  # header row of the Dashboard table (dashboard.ts)
METHOD = {'endpoints': 'End points', 'regression': 'Linear regression', 'cagr': 'Compound growth'}
MODE = {'chained': 'Chained', 'from-latest': 'From latest value'}
T0 = 41  # first row of the benchmark table (xlsx.ts)


def close(a, b):
    if a is None or b is None:
        return a is None and b is None
    return abs(a - b) <= 1e-6 * max(1.0, abs(a), abs(b))


def main():
    tmp = tempfile.mkdtemp(prefix='idb_parity_')
    files = []
    for k, c in enumerate(CASES):
        wb = openpyxl.load_workbook(XLSX)
        ws = wb['Indicator dashboard']
        ws['B4'] = c['label']
        ws['B14'] = c['start']
        ws['B15'] = c['end']
        ws['B16'] = METHOD[c['method']]
        ws['B17'] = MODE[c['mode']]
        p = os.path.join(tmp, f'case{k:03d}.xlsx')
        wb.save(p)
        files.append(p)
    for k, dc in enumerate(DASH_CASES):
        wb = openpyxl.load_workbook(XLSX)
        ws = wb['Dashboard']
        st = dc['settings']
        ws['C6'] = st['from']
        ws['C7'] = st['to']
        ws['C8'] = METHOD[st['method']]
        ws['C9'] = MODE[st['mode']]
        ws['C10'] = st['set']
        p = os.path.join(tmp, f'dash{k:03d}.xlsx')
        wb.save(p)
        files.append(p)
    out = os.path.join(tmp, 'out')
    os.makedirs(out)
    subprocess.run(['soffice', '--headless', '--calc', '--convert-to', 'xlsx', '--outdir', out, *files],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=900)
    bad = 0
    for k, c in enumerate(CASES):
        ws = openpyxl.load_workbook(os.path.join(out, f'case{k:03d}.xlsx'), data_only=True)['Indicator dashboard']
        got_abs = ws['B27'].value
        got_pct = ws['B28'].value
        got_pct = None if got_pct in ('n/a', '', None) else got_pct
        errs = []
        if not isinstance(got_abs, (int, float)) or not close(got_abs, c['abs']):
            errs.append(f"historic abs {got_abs} vs {c['abs']}")
        if not close(got_pct, c['pct']):
            errs.append(f"historic % {got_pct} vs {c['pct']}")
        rows = []
        r = T0
        while ws[f'A{r}'].value is not None:
            if ws[f'J{r}'].value in (True, 'TRUE', 1):
                pct = ws[f'O{r}'].value
                rows.append((ws[f'D{r}'].value, ws[f'B{r}'].value, ws[f'N{r}'].value, ws[f'R{r}'].value, None if pct == 'n/a' else pct))
            r += 1
        if len(rows) != len(c['required']):
            errs.append(f"{len(rows)} scored benchmarks vs {len(c['required'])}")
        for got, want in zip(rows, c['required']):
            if got[1] != want['label'] or not close(got[2], want['abs']) or got[3] != want['category'] or not close(got[4], want['pct']):
                errs.append(f"{want['label']}: {got[1:]} vs ({want['abs']}, {want['category']}, {want['pct']})")
        status = 'ok ' if not errs else 'BAD'
        bad += bool(errs)
        print(f"{status} {c['id']:<40} {c['method']:<10} {c['mode']:<11} {len(rows)} benchmarks" + ('' if not errs else ' — ' + '; '.join(errs)))
    print(f"\n{len(CASES) - bad} of {len(CASES)} Indicator dashboard cases match.")
    dbad = 0
    for k, dc in enumerate(DASH_CASES):
        ws = openpyxl.load_workbook(os.path.join(out, f'dash{k:03d}.xlsx'), data_only=True)['Dashboard']
        colof = {}
        for c in range(1, ws.max_column + 1):
            v = ws.cell(DASH_HEAD, c).value
            if isinstance(v, str) and v.startswith('h: '):
                colof[v[3:]] = c
        rowof = {}
        for r in range(DASH_HEAD + 1, ws.max_row + 1):
            v = ws.cell(r, 2).value
            if v:
                rowof[v] = r
        errs = []
        for want in dc['rows']:
            r = rowof.get(want['id'])
            if r is None:
                errs.append(f"{want['id']}: not on the Dashboard")
                continue
            h = ws.cell(r, colof['hAbs']).value
            h = None if h in ('', None) else h
            if not close(h, want['histAbs']):
                errs.append(f"{want['id']}: historic {h} vs {want['histAbs']}")
            for y in want['years']:
                cat = ws.cell(r, colof[f"fin{y['year']}"]).value
                cat = None if cat in ('', None) else int(cat)
                ab = ws.cell(r, colof[f"rAbs{y['year']}"]).value
                ab = None if ab in ('', None) else ab
                if cat != y['category'] or not close(ab, y['abs']):
                    errs.append(f"{want['id']} {y['year']}: ({ab}, {cat}) vs ({y['abs']}, {y['category']})")
        st = dc['settings']
        print(f"{'ok ' if not errs else 'BAD'} Dashboard {st['from']}–{st['to']} {st['method']:<10} {st['mode']:<11} {st['set']:<36} {len(dc['rows'])} indicators"
              + ('' if not errs else f" — {len(errs)} differences, e.g. " + '; '.join(errs[:6])))
        dbad += bool(errs)
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"{len(DASH_CASES) - dbad} of {len(DASH_CASES)} Dashboard cases match (every indicator, 2030/2040/2050).")
    sys.exit(1 if bad or dbad else 0)


if __name__ == '__main__':
    main()
