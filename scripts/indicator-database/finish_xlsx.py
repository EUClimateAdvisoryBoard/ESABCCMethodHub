"""Finish the master workbook of the Indicator Database (M·57).

Run by build.ts after xlsx.ts has written the workbook:
    python3 scripts/indicator-database/finish_xlsx.py <workbook.xlsx> <combined.xlsx>

1. Copies sheets Derivations and Sources from the combined background workbook
   ("ESABCC Indicators — the combined background workbook", July 2026): one
   block per indicator of the 2024 report with live formulas over the source
   inputs, and the exact source query behind every input column.
2. Links the database to the derivations. For every Derivations block whose
   code matches an indicator code on sheet Indicators:
     * Indicators!X gets the block's first row (the "Derivation ↗" links on
       both dashboards and on sheet Indicators read it);
     * every Time series value that agrees with the derivation (within 0.5 %)
       becomes the formula =Derivations!B<row>, so editing an input on
       Derivations flows through to both dashboards;
     * values that differ keep the database value, are shaded orange and are
       listed on sheet "Derivation check" with both numbers — nothing is
       overwritten silently. Years only in the derivation are listed too.
3. Adds the charts: one on Indicator dashboard (series, historic pace
   continued, selected benchmarks) and six small system charts on Dashboard.

Writes <workbook>.linked.json (indicator id -> year -> linked derivation
value) so build.ts can compute the parity cases on the values the workbook
actually uses.

Fails (exit 1) if a sheet it needs is missing, so a half-finished workbook
cannot pass as finished. AI-compiled — pending Secretariat verification.
"""
import copy
import json
import sys

import openpyxl
from openpyxl.chart import Reference, ScatterChart, Series
from openpyxl.chart.marker import Marker
from openpyxl.styles import Font, PatternFill

TOL = 0.005
ORANGE = PatternFill('solid', fgColor='FFF8CBAD')
LINK_FONT = Font(color='FF0563C1', underline='single')
BLUE = 'FF004B7F'


def die(msg):
    print(f'finish_xlsx.py: {msg}', file=sys.stderr)
    sys.exit(1)


def copy_sheet(src_ws, wb, index):
    t = wb.create_sheet(src_ws.title, index)
    for row in src_ws.iter_rows():
        for c in row:
            if c.value is None and not c.has_style:
                continue
            tc = t.cell(c.row, c.column, c.value)
            if c.has_style:
                tc.font = copy.copy(c.font)
                tc.fill = copy.copy(c.fill)
                tc.border = copy.copy(c.border)
                tc.alignment = copy.copy(c.alignment)
                tc.number_format = c.number_format
            if c.hyperlink is not None and c.hyperlink.target:
                tc.hyperlink = c.hyperlink.target
    for k, d in src_ws.column_dimensions.items():
        if d.width:
            t.column_dimensions[k].width = d.width
    for k, d in src_ws.row_dimensions.items():
        if d.height:
            t.row_dimensions[k].height = d.height
    for m in src_ws.merged_cells.ranges:
        t.merge_cells(str(m))
    t.freeze_panes = src_ws.freeze_panes
    return t


def blocks(ws_formula, ws_value):
    """Derivation blocks: code -> (title row, {year: (value, row)})."""
    out = {}
    r = 3
    while r <= ws_formula.max_row:
        v = ws_formula.cell(r, 1).value
        if isinstance(v, str) and ' · ' in v and ws_formula.cell(r, 2).value is None and not v.startswith('Derivation'):
            code = v.split(' · ')[0].strip()
            rr = r + 1
            while rr < r + 8 and ws_formula.cell(rr, 1).value != 'Year':
                rr += 1
            vals = {}
            k = rr + 1
            while True:
                y = ws_formula.cell(k, 1).value
                if isinstance(y, str) and y.isdigit():
                    y = int(y)
                if not isinstance(y, (int, float)):
                    break
                vals[int(y)] = (ws_value.cell(k, 2).value, k)
                k += 1
            out[code] = (r, vals)
            r = k
        else:
            r += 1
    return out



# ── Chart styling (Excel draws openpyxl's defaults with a heavy grid, a title
# over the plot and the axis title over the tick labels) ──────────────────
def _cp(sz, bold=False, colour='3D5265'):
    from openpyxl.drawing.text import CharacterProperties
    return CharacterProperties(sz=sz, b=bold, solidFill=colour)


def _title(text, sz=1000):
    from openpyxl.chart.title import Title
    from openpyxl.chart.text import RichText, Text
    from openpyxl.drawing.text import Paragraph, ParagraphProperties, RegularTextRun
    para = Paragraph(pPr=ParagraphProperties(defRPr=_cp(sz, True, '1F3A52')), r=[RegularTextRun(rPr=_cp(sz, True, '1F3A52'), t=text)])
    return Title(tx=Text(rich=RichText(p=[para])), overlay=False)


def _ticks(sz=800):
    from openpyxl.chart.text import RichText
    from openpyxl.drawing.text import Paragraph, ParagraphProperties
    return RichText(p=[Paragraph(pPr=ParagraphProperties(defRPr=_cp(sz, False, '5F6F7E')), endParaRPr=_cp(sz, False, '5F6F7E'))])


def style_chart(ch, title, tick_sz=800, title_sz=1000):
    from openpyxl.chart.shapes import GraphicalProperties
    from openpyxl.drawing.line import LineProperties
    from openpyxl.chart.axis import ChartLines
    ch.style = None
    ch.title = _title(title, title_sz)
    ch.roundedCorners = False
    ch.graphical_properties = GraphicalProperties(ln=LineProperties(solidFill='D0D7DE', w=9525))
    ch.display_blanks = 'gap'
    for ax in (ch.x_axis, ch.y_axis):
        ax.delete = False
        ax.title = None
        ax.txPr = _ticks(tick_sz)
        ax.spPr = GraphicalProperties(ln=LineProperties(solidFill='BFC7CF', w=6350))
        ax.majorTickMark = 'out'
        ax.minorTickMark = 'none'
        ax.crosses = 'min'  # axes sit at the bottom/left, also for negative series
    ch.x_axis.scaling.min, ch.x_axis.scaling.max = 2000, 2050
    ch.x_axis.majorUnit = 10
    ch.x_axis.number_format = '0'
    ch.x_axis.majorGridlines = None
    ch.y_axis.number_format = '#,##0'
    ch.y_axis.majorGridlines = ChartLines(spPr=GraphicalProperties(ln=LineProperties(solidFill='E6EAEE', w=6350)))


def clean_for_excel(wb):
    """Fix constructs Excel rejects with "We found a problem with some content"."""
    from openpyxl.worksheet.hyperlink import Hyperlink
    from openpyxl.worksheet.cell_range import CellRange
    for ws in wb.worksheets:
        # 1. A frozen pane without a split is invalid.
        sv = ws.sheet_view
        if sv.pane is not None and not (sv.pane.xSplit or sv.pane.ySplit):
            sv.pane = None
            sv.selection = [s for s in sv.selection if s.pane in (None, 'topLeft')][:1] or sv.selection[:0]
        # 2. Overlapping data validations: keep the widest rule per range.
        dvs = list(ws.data_validations.dataValidation)
        keep = []
        for dv in sorted(dvs, key=lambda d: -sum(r.size['rows'] * r.size['columns'] for r in d.sqref.ranges)):
            ranges = [r for r in dv.sqref.ranges
                      if not any(any(CellRange(k.coord).issuperset(r) for k in kd.sqref.ranges) for kd in keep)]
            if not ranges:
                continue
            for kd in keep:
                for k in kd.sqref.ranges:
                    for r in ranges:
                        if not CellRange(k.coord).isdisjoint(r):
                            die(f'{ws.title}: data validations {k.coord} and {r.coord} overlap partially')
            dv.sqref = openpyxl.worksheet.cell_range.MultiCellRange(' '.join(r.coord for r in ranges))
            keep.append(dv)
        ws.data_validations.dataValidation = keep
        # 3. Hyperlinks: internal ones as locations (not external "#…" targets),
        #    and every ref re-anchored to its cell (insert_rows leaves refs stale).
        for row in ws.iter_rows():
            for c in row:
                h = c.hyperlink
                if h is None:
                    continue
                tgt = h.target or ''
                loc = h.location or ''
                if tgt.startswith('#'):
                    loc, tgt = tgt[1:], ''
                elif loc.startswith('#'):
                    loc = loc[1:]
                c.hyperlink = Hyperlink(ref=c.coordinate, target=tgt or None, location=loc or None, tooltip=h.tooltip, display=h.display)
        # 4. Printer resolution 4294967295 (-1) written by exceljs.
        ws.page_setup.horizontalDpi = None
        ws.page_setup.verticalDpi = None

def nav_links(ws, row):
    targets = ['Dashboard', 'Indicator dashboard', 'How to add an indicator', 'Indicators', 'Time series']
    for i, s in enumerate(targets):
        c = ws.cell(row, 1 + i * 2, f'← {s}' if i == 0 else f'{s} ›')
        c.hyperlink = f"#'{s}'!A1"
        c.font = LINK_FONT


def main(out, src):
    wb = openpyxl.load_workbook(out)
    for need in ['Dashboard', 'Indicator dashboard', 'Indicators', 'Time series']:
        if need not in wb.sheetnames:
            die(f'sheet {need!r} missing in {out}')
    swb = openpyxl.load_workbook(src)
    svals = openpyxl.load_workbook(src, data_only=True)
    for need in ['Derivations', 'Sources']:
        if need not in swb.sheetnames:
            die(f'sheet {need!r} missing in {src}')

    pos = wb.sheetnames.index('How to add an indicator') + 1
    dv = copy_sheet(swb['Derivations'], wb, pos)
    so = copy_sheet(swb['Sources'], wb, pos + 1)
    if any(dv.cell(3, c).value is not None for c in range(1, 11)):
        die('row 3 of Derivations is not empty; the navigation links would overwrite it')
    nav_links(dv, 3)
    so.insert_rows(1)
    nav_links(so, 1)

    # Indicators: code -> (row, id)
    wi = wb['Indicators']
    by_code = {}
    for r in range(2, wi.max_row + 1):
        code, iid = wi.cell(r, 3).value, wi.cell(r, 2).value
        if iid and code:
            by_code[str(code).strip()] = (r, iid)
    ts = wb['Time series']
    pj = wb['Projections']
    ts_row = {ts.cell(r, 1).value: r for r in range(2, ts.max_row + 1) if ts.cell(r, 1).value}
    year_col = {}
    for c in range(4, ts.max_column + 1):
        y = ts.cell(1, c).value
        if isinstance(y, (int, float)):
            year_col[int(y)] = c

    bl = blocks(swb['Derivations'], svals['Derivations'])
    linked = differ = only_deriv = 0
    linked_values = {}  # id -> {year: derivation value}, for build.ts's parity cases
    issues = []
    unmatched = []
    for code, (hrow, vals) in bl.items():
        if code not in by_code:
            unmatched.append(code)
            continue
        irow, iid = by_code[code]
        wi.cell(irow, 24, hrow)  # X: Derivation row
        tr = ts_row.get(iid)
        if tr is None:
            issues.append((code, iid, None, None, None, hrow, 'Indicator has no row on sheet Time series'))
            continue
        for y, (dval, drow) in sorted(vals.items()):
            if dval is None or not isinstance(dval, (int, float)):
                continue
            c = year_col.get(y)
            cur = ts.cell(tr, c).value if c else None
            if not isinstance(cur, (int, float)):
                only_deriv += 1
                issues.append((code, iid, y, None, dval, drow, 'Only in the derivation — not added to the database'))
                continue
            if abs(dval - cur) <= max(1e-9, TOL * abs(cur)):
                ts.cell(tr, c).value = f'=Derivations!B{drow}'
                ts.cell(tr, c).font = Font(color='FF00703C')
                linked_values.setdefault(iid, {})[str(y)] = dval
                linked += 1
            else:
                ts.cell(tr, c).fill = ORANGE
                differ += 1
                issues.append((code, iid, y, cur, dval, drow, 'Differs by more than 0.5 % — database value kept, not linked'))

    # Derivation check sheet
    chk = wb.create_sheet('Derivation check', pos + 2)
    chk['A1'] = 'Derivation check — where the database and the derivations differ'
    chk['A1'].font = Font(bold=True, size=14, color=BLUE)
    nav_links(chk, 2)
    chk['A3'] = (f'{linked} time-series values are linked to their derivation (green on sheet Time series). '
                 f'{differ} differ by more than 0.5 % and keep the database value (orange on sheet Time series); '
                 f'{only_deriv} years exist only in the derivation. Neither source is assumed right: '
                 'these are for the next fact-check pass. Derivation blocks without a matching indicator code: '
                 + (', '.join(unmatched) or 'none') + '.')
    chk['A3'].alignment = openpyxl.styles.Alignment(wrap_text=True, vertical='top')
    chk.merge_cells('A3:H3')
    chk.row_dimensions[3].height = 60
    heads = ['Code', 'Indicator id', 'Year', 'Database value', 'Derivation value', 'Difference (%)', 'Derivation cell', 'Status']
    for i, h in enumerate(heads, 1):
        c = chk.cell(5, i, h)
        c.font = Font(bold=True, color='FFFFFFFF')
        c.fill = PatternFill('solid', fgColor=BLUE)
    for k, (code, iid, y, cur, dval, drow, status) in enumerate(issues, 6):
        chk.cell(k, 1, code)
        chk.cell(k, 2, iid)
        chk.cell(k, 3, y)
        chk.cell(k, 4, cur)
        chk.cell(k, 5, dval)
        if isinstance(cur, (int, float)) and isinstance(dval, (int, float)) and cur:
            chk.cell(k, 6, (dval - cur) / abs(cur) * 100).number_format = '0.0'
        cell = chk.cell(k, 7, f'Derivations!B{drow}')
        cell.hyperlink = f"#'Derivations'!A{drow}"
        cell.font = LINK_FONT
        chk.cell(k, 8, status)
    for col, w in zip('ABCDEFGH', [22, 34, 7, 14, 14, 12, 18, 60]):
        chk.column_dimensions[col].width = w
    chk.freeze_panes = 'A6'

    # Chart: Indicator dashboard
    ca = wb['Indicator dashboard']
    C0 = 90
    last_col = None
    for c in range(2, 200):
        if ca.cell(C0, c).value is None:
            last_col = c - 1
            break
    if not last_col or ca.cell(C0, 1).value != 'Year':
        die('chart data block not found on Indicator dashboard (row 90)')
    x = Reference(ca, min_col=2, max_col=last_col, min_row=C0)
    ch = ScatterChart()
    style_chart(ch, 'Selected indicator: data, historic pace continued and benchmarks', 900, 1100)
    ch.height, ch.width = 9, 20
    ch.legend.position = 'b'
    ch.legend.txPr = _ticks(900)
    specs = [(C0 + 1, '004B7F', 'circle', False), (C0 + 2, 'E0702E', None, True), (C0 + 3, '7A1FA2', 'diamond', None), (C0 + 4, '7F8FA6', 'circle', True), (C0 + 5, 'B5651D', 'circle', True)]
    for row, colour, marker, dashed in specs:
        s = Series(Reference(ca, min_col=2, max_col=last_col, min_row=row), x, title=ca.cell(row, 1).value)
        if dashed is None:  # markers only
            s.graphicalProperties.line.noFill = True
        else:
            s.graphicalProperties.line.solidFill = colour
            s.graphicalProperties.line.width = 22000
            if dashed:
                s.graphicalProperties.line.dashStyle = 'dash'
        if marker:
            s.marker = Marker(symbol=marker, size=7)
            s.marker.graphicalProperties = openpyxl.chart.shapes.GraphicalProperties(solidFill=colour)
            s.marker.graphicalProperties.line.solidFill = colour
        else:
            s.marker = Marker(symbol='none')
        s.smooth = False
        ch.series.append(s)
    ca.add_chart(ch, 'M5')

    # Six small system charts on Dashboard (series + default benchmarks).
    da = wb['Dashboard']
    systems = [('system-supply', 'Energy supply'), ('system-industry', 'Industry'), ('system-buildings', 'Built environment'),
               ('system-mobility', 'Mobility'), ('system-agri', 'Agri-food'), ('system-eco', 'Ecosystems')]
    first_year = ts.cell(1, 4).value
    CC = 130  # chart data columns, far right of the dashboard
    years = list(range(int(first_year), 2051))
    ts_last = openpyxl.utils.get_column_letter(ts.max_column)
    anchors = ['J16', 'N16', 'R16', 'J31', 'N31', 'R31']
    base = 5
    da.cell(base - 1, CC, 'Chart data for the system charts (do not edit)').font = Font(italic=True, color='FF8C8C8C')
    for j, y in enumerate(years):
        da.cell(base, CC + 1 + j, y)
    for i, (sid, name) in enumerate(systems):
        if sid not in ts_row:
            die(f'{sid} has no row on sheet Time series')
        rv, rb, rwem, rwam = (base + 1 + 4 * i + k for k in range(4))
        da.cell(rv, CC, f'{name} — inventory')
        da.cell(rb, CC, f'{name} — benchmarks')
        da.cell(rwem, CC, f'{name} — WEM projection')
        da.cell(rwam, CC, f'{name} — WAM projection')
        has_proj = {sc_: any(pj.cell(r_, 2).value == sid and pj.cell(r_, 3).value == sc_ for r_ in range(2, pj.max_row + 1)) for sc_ in ('WEM', 'WAM')}
        for j, y in enumerate(years):
            cl = openpyxl.utils.get_column_letter(CC + 1 + j)
            da.cell(rv, CC + 1 + j, f"=IFERROR(IF(ISNUMBER(INDEX('Time series'!$D${ts_row[sid]}:${ts_last}${ts_row[sid]},1,{cl}${base}-{first_year}+1)),INDEX('Time series'!$D${ts_row[sid]}:${ts_last}${ts_row[sid]},1,{cl}${base}-{first_year}+1),NA()),NA())")
            for rr, sc_ in ((rwem, 'WEM'), (rwam, 'WAM')):
                da.cell(rr, CC + 1 + j, f'=IFERROR(INDEX(Projections!$E:$E,MATCH("{sid}|{sc_}|"&{cl}${base},Projections!$A:$A,0)),NA())')
            da.cell(rb, CC + 1 + j, f'=IFERROR(INDEX(Benchmarks!$G:$G,IF($C$10="Default benchmarks",MATCH("{sid}|"&{cl}${base}&"|D",Benchmarks!$R:$R,0),MATCH("{sid}|"&{cl}${base}&"|"&$C$10,Benchmarks!$S:$S,0))),NA())')
        xr = Reference(da, min_col=CC + 1, max_col=CC + len(years), min_row=base)
        sc = ScatterChart()
        style_chart(sc, f'{name} · GHG, Mt CO₂e')
        sc.height, sc.width = 6.2, 9.0
        sc.legend = None
        s1 = Series(Reference(da, min_col=CC + 1, max_col=CC + len(years), min_row=rv), xr, title='Inventory')
        s1.graphicalProperties.line.solidFill = '2C2D2D'
        s1.graphicalProperties.line.width = 19000
        s1.marker = Marker(symbol='none')
        s2 = Series(Reference(da, min_col=CC + 1, max_col=CC + len(years), min_row=rb), xr, title='Benchmarks')
        s2.graphicalProperties.line.noFill = True
        s2.marker = Marker(symbol='diamond', size=8)
        s2.marker.graphicalProperties = openpyxl.chart.shapes.GraphicalProperties(solidFill='007B6C')
        s2.marker.graphicalProperties.line.solidFill = 'FFFFFF'
        s1.smooth = s2.smooth = False
        sc.series.extend([s1, s2])
        for rr, sc_, colour in ((rwem, 'WEM', '7F8FA6'), (rwam, 'WAM', 'B5651D')):
            if not has_proj[sc_]:
                continue
            sp = Series(Reference(da, min_col=CC + 1, max_col=CC + len(years), min_row=rr), xr, title=f'{sc_} projection')
            sp.graphicalProperties.line.solidFill = colour
            sp.graphicalProperties.line.width = 15875
            sp.graphicalProperties.line.dashStyle = 'dash'
            sp.marker = Marker(symbol='circle', size=4)
            sp.marker.graphicalProperties = openpyxl.chart.shapes.GraphicalProperties(solidFill=colour)
            sp.marker.graphicalProperties.line.solidFill = colour
            sp.smooth = False
            sc.series.append(sp)
        if any(has_proj.values()):
            from openpyxl.chart.legend import Legend
            sc.legend = Legend(legendPos='b')
            sc.legend.txPr = _ticks(700)
        da.add_chart(sc, anchors[i])

    with open(out + '.linked.json', 'w') as fh:
        json.dump(linked_values, fh)
    wb.active = 0
    for ws in wb.worksheets:
        ws.sheet_view.tabSelected = ws.title == 'Dashboard'
    # Cells styled without a font name fall back to an odd font in Excel; name them.
    from copy import copy
    for ws in wb.worksheets:
        for row in ws.iter_rows():
            for c in row:
                if c.has_style and not c.font.name:
                    f = copy(c.font)
                    f.name = 'Calibri'
                    c.font = f
    clean_for_excel(wb)
    wb.save(out)
    print(f'finish_xlsx.py: {linked} values linked to Derivations, {differ} differ (kept, listed), '
          f'{only_deriv} only in the derivation; {len(bl)} derivation blocks, unmatched: {unmatched or "none"}; charts added.')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        die('usage: finish_xlsx.py <workbook.xlsx> <combined.xlsx>')
    main(sys.argv[1], sys.argv[2])
