// Revised "Needs for clean-technology supply" text, with every change to the draft highlighted, plus the corrected Table 3 values.
// Source of all changes: docs-internal/chapter1-table3-needs-factcheck-2026-11-30.md. AI-compiled - pending Secretariat verification.
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, ExternalHyperlink, Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle, HeadingLevel, LevelFormat } = require('docx');
const F = 'Calibri';
// text helper: segments in [[...]] are changes and get a yellow highlight
const LINK = '2E74B5';
// [[...]] = change (yellow highlight); {{label|url}} = reference link (may sit inside a change)
function runs(s, o = {}, hl) {
  const out = [];
  for (const t of s.split(/(\[\[.*?\]\](?!\]))/).filter(Boolean)) {
    if (t.startsWith('[[') && t.endsWith(']]')) { out.push(...runs(t.slice(2, -2), o, 'yellow')); continue; }
    for (const u of t.split(/(\{\{.*?\}\})/).filter(Boolean)) {
      if (u.startsWith('{{')) {
        const [lab, url] = u.slice(2, -2).split('|');
        out.push(url ? new ExternalHyperlink({ link: url, children: [new TextRun({ text: lab, font: F, size: o.size || 22, color: LINK, underline: {}, highlight: hl })] })
                     : new TextRun({ text: lab + ' [link to add]', font: F, size: o.size || 22, highlight: 'cyan' }));
      } else out.push(new TextRun({ text: u, font: F, size: o.size || 22, bold: o.bold, italics: o.italics, color: o.color, highlight: hl }));
    }
  }
  return out;
}
const P = (s, o = {}) => new Paragraph({ children: runs(s, o), spacing: { after: 120, line: 276 }, numbering: o.bullet ? { reference: 'b', level: 0 } : undefined });
const H = (s, lvl = HeadingLevel.HEADING_2) => new Paragraph({ heading: lvl, children: [new TextRun({ text: s, font: F })] });
const TEXT = [
 'Each of the five clean-technology options depends on seven overarching needs, but to different degrees (Table 3). Table 3 also shows selected indicators for 2040 from [[the six pathways of our selected scenario set (the ECL set)]]. The seven needs are the following:',
 '(1) Demand changes. The uptake of clean technologies depends on demand for them. Demand is rated as key for direct electrification, indirect electrification and bio-based resources. Electric vehicles, heat pumps and electric furnaces replace fossil technologies when their running costs compete with gas and oil, supported by vehicle and heating standards ({{Rosenow et al., 2022|https://doi.org/10.1038/s41560-022-01104-8}}). In our selected scenario set, electricity covers [[42–52%]] of final energy demand in 2040, up from [[23% in 2024 ({{Eurostat, 2026|https://ec.europa.eu/eurostat/databrowser/view/nrg_bal_c/default/table}})]]. Hydrogen, e-fuels and bio-based products cost more than fossil alternatives, and lead markets and blending mandates can create demand for them ({{Panoutsou et al., 2021|https://doi.org/10.1016/j.esr.2021.100633}}). For clean power, long-term contracts such as power purchase agreements help secure demand for new capacity ({{Mili & Côté, 2025|https://doi.org/10.1016/j.enpol.2024.114408}}).',
 '(2) Circular economy. Recycling and bio-based resources both rely on a circular economy. Collection and sorting of scrap, plastics and batteries supply the recycling plants ({{Antonopoulos et al., 2021|https://doi.org/10.1016/j.wasman.2021.04.002}}). In our selected scenario set, the share of steel made from scrap rises from [[45% today ({{EUROFER, 2024|https://www.eurofer.eu/assets/publications/brochures-booklets-and-factsheets/european-steel-in-figures-2024/EUROFER-2024-Version-June14.pdf}})]] to [[46–68%]] in 2040. Recycled-content targets create demand for recycled materials ({{Baars et al., 2021|https://doi.org/10.1038/s41893-020-00607-0}}), for example in the {{Batteries Regulation|https://eur-lex.europa.eu/eli/reg/2023/1542/oj}} from 2031. For bio-based resources, residues and wastes are the main source of sustainable feedstock ({{Ruiz et al., 2019|https://doi.org/10.1016/j.esr.2019.100379}}). In two scenarios of our selected scenario set, they make up about 80% of [[domestic biomass production]] in 2040.',
 '(3) Industrial facilities. Industrial facilities cover the factories that make clean technologies and the plants that process materials. They are rated as key for clean power, direct electrification, indirect electrification and recycling, which all rely on manufacturing or processing at scale. Scaling up these options requires substantial growth in industrial capacity. In [[our]] selected scenario set, solar capacity grows from 338 GW at the end of 2024 ({{SolarPower Europe, 2024|https://www.solarpowereurope.org/insights/outlooks/eu-market-outlook-for-solar-power-2024-2028}}) to [[930–1,860 GW]] in 2040, [[about three to five times]] today\'s level. Wind capacity grows from 231 GW ({{WindEurope, 2025|https://windeurope.org/intelligence-platform/product/wind-energy-in-europe-2024-statistics-and-the-outlook-for-2025-2030/}}) to [[680–970 GW]], three to four times today\'s level. Electrolyser capacity grows from about 0.3 GW ({{ACER, 2025|}}) to [[78–136 GW]], several hundred times today\'s level. Secondary steel output rises from [[about 57 Mt today ({{EUROFER, 2024|https://www.eurofer.eu/assets/publications/brochures-booklets-and-factsheets/european-steel-in-figures-2024/EUROFER-2024-Version-June14.pdf}})]] to [[67–95 Mt]] in 2040.',
 '(4) Innovation and know-how. Innovation and know-how cover the development of technologies and processes that are not yet in commercial use, and the experience to build and run them at scale. They are rated as key for indirect electrification, bio-based resources and recycling, as important for direct electrification and as limited for clean power, where most technologies are mature. For indirect electrification, electrolyser costs are expected to fall with further deployment ({{Way et al., 2022|https://doi.org/10.1016/j.joule.2022.08.009}}), while the first large hydrogen-based steel plants in the EU are still under construction. Thyssenkrupp\'s direct reduction plant in Duisburg, for example, is now scheduled to start in 2029 instead of 2027 ({{SteelOrbis, 2026|}}). In two scenarios of our selected scenario set, hydrogen-based steel production grows from almost zero today to 39 Mt in 2040, about 28% of EU steel output in these scenarios. For bio-based resources, consumption of advanced biofuels from residues and wastes grew from about 1 Mtoe in 2019 to over 4 Mtoe in 2023 ({{JRC, 2025|https://doi.org/10.2760/1570541}}).',
 '(5) Low-carbon electricity. Low-carbon electricity is a key input above all for indirect electrification, because electrolysis uses large amounts of it ({{Ueckerdt et al., 2021|https://doi.org/10.1038/s41558-021-01032-7}}). In our selected scenario set, electrolysis supplies [[68–100% of hydrogen in 2040 (68–81% in the REMIND pathways; the upper end counts domestic production only)]]. Direct electrification also adds to electricity demand. Electricity generation rises from about [[2,800 TWh in 2024 ({{Eurostat, 2026|https://ec.europa.eu/eurostat/databrowser/view/nrg_bal_c/default/table}})]] to [[4,730–5,570 TWh]] in 2040.',
 '(6) Raw materials. Clean power and electrification depend on primary raw materials, and bio-based resources depend on sustainable biomass. Solar panels, wind turbines and grids use silicon, copper and rare earths such as neodymium and dysprosium ({{Wang et al., 2023|https://doi.org/10.1016/j.joule.2023.01.001}}). The supply of sustainable biomass is limited by available land ({{Ruiz et al., 2019|https://doi.org/10.1016/j.esr.2019.100379}}).',
 '(7) Infrastructure. Networks and storage connect clean supply with users and expand with it. In cost-optimal European energy systems, grids and storage grow together with new generation ({{Brown et al., 2018|https://doi.org/10.1016/j.energy.2018.06.222}}). Direct electrification also relies on charging infrastructure: in [[three]] scenarios of [[our]] selected scenario set, investment in electric vehicle chargers [[reaches USD 28–35 billion in 2040 (as published, in 2005 or 2017 prices)]]. Hydrogen networks and storage connect production with use ({{Neumann et al., 2023|https://doi.org/10.1016/j.joule.2023.06.016}}). Today, the EU hydrogen network is small, with about 1,640 km of operational hydrogen pipelines in Europe by May 2025 ({{European Hydrogen Observatory, 2025|https://observatory.clean-hydrogen.europa.eu/}}). In two scenarios of our selected scenario set, investment in hydrogen transmission and distribution [[reaches about USD 4 billion in 2040 (2005 prices)]].',
 'The options differ in how many of these needs are key (Table 3). Indirect electrification depends on the most, with all needs except the circular economy rated as key. Industrial facilities and raw materials are key for four of the five options, which makes them the most widely shared needs. Clean power, in contrast, depends mainly on industrial facilities, raw materials and infrastructure.'];
const b = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF' }, borders = { top: b, bottom: b, left: b, right: b };
const cell = (t, w, o = {}) => new TableCell({ width: { size: w, type: WidthType.DXA }, borders, margins: { top: 40, bottom: 40, left: 80, right: 80 }, shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined,
  children: [new Paragraph({ children: runs(t, { size: 17, bold: o.bold }) })] });
const W = [2300, 2200, 2500, 2000];
const ROWS = [
 ['(1) Final electricity use', '4,160–4,470 TWh (2020: ~2,600)', '[[3,460–4,470 TWh (today: 2,394)]]', 'n = 5; today = Eurostat 2024'],
 ['(1) Electricity share of final energy', '49–52% (2020: 20%)', '[[42–52% (today: 23%)]]', 'n = 5'],
 ['(1) Hydrogen in industry', '270–350 TWh', '[[270–365 TWh]]', 'n = 5'],
 ['(1) Bioenergy in industry', '550–580 TWh', '[[515–585 TWh]]', 'n = 5; not comparable with Eurostat 277 TWh (different scope)'],
 ['(2) Residues', '~80% of primary biomass*', '~80% of [[domestic biomass production]]*', 'n = 2'],
 ['(2) Steel from scrap', '67–68% (2020: 45%)', '[[46–68% (today: 45%)]]', 'n = 3; today = EUROFER'],
 ['(3) Solar; wind', '1,780–1,860 GW; 760–970 GW', '[[930–1,860 GW; 680–970 GW]]', 'n = 6'],
 ['(3) Battery electric cars', '98% of sales*', '97–98% of sales', 'n = 4'],
 ['(3) Electrolysers', '78–126 GW', '[[78–136 GW]]', 'n = 4'],
 ['(3) Biofuel conversion', '53–67 GW (2020: 17–18)', 'unchanged', 'n = 3 (REMIND only)'],
 ['(3) Secondary steel', '94–95 Mt (2020: 76)*', '[[67–95 Mt (today: ~57)]]', 'n = 3; 76 Mt was a model value'],
 ['(4) H2-DRI steel', '39 Mt*', 'unchanged', 'n = 2'],
 ['(4) Cellulosic biomass for liquids', '1.5–1.7 EJ*', '[[not verifiable – source variable needed]]', ''],
 ['(5) Generation', '5,060–5,570 TWh (2020: ~3,100)', '[[4,730–5,570 TWh (today: ~2,800)]]', 'n = 6'],
 ['(5) Electricity share in industry', '40–45%', '[[34–60%]]', 'n = 6'],
 ['(5) Electrolytic share of hydrogen', '68–80%', '[[68–100%]]', 'n = 6; definitions differ'],
 ['(5) Scrap-EAF electricity', '~110 TWh*', '[[not verifiable; ~1.2 MWh/t looks high]]', ''],
 ['(6) Primary bioenergy', '6.6–7.5 EJ', 'unchanged', 'n = 5 (Agora excluded: includes waste)'],
 ['(7) Grid investment', '~EUR 105 bn/yr*', '[[USD 65–77 bn in 2040 (2005/2017 prices)]]', 'n = 3'],
 ['(7) Charger investment', '~EUR 55 bn/yr*', '[[USD 28–35 bn in 2040 (2005/2017 prices)]]', 'n = 3'],
 ['(7) H2 networks', '~EUR 5 bn/yr*', '[[USD 4.1–4.4 bn in 2040 (2005 prices)]]', 'n = 2'],
];
const tbl = new Table({ width: { size: W.reduce((a, c) => a + c), type: WidthType.DXA }, columnWidths: W, rows: [
  new TableRow({ tableHeader: true, children: ['Indicator', 'Draft table', 'Corrected (ECL set, 6 pathways)', 'Note'].map((h, j) => cell(h, W[j], { bold: true, fill: 'E6F0F7' })) }),
  ...ROWS.map(r => new TableRow({ children: r.map((v, j) => cell(v, W[j])) }))] });
const doc = new Document({ numbering: { config: [{ reference: 'b', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', style: { paragraph: { indent: { left: 360, hanging: 360 } } } }] }] },
  styles: { default: { document: { run: { font: F, size: 22 } } }, paragraphStyles: [
    { id: 'Heading2', name: 'Heading 2', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: F, size: 28, bold: true, color: '5B8A96' }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true } },
    { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', next: 'Normal', quickFormat: true, run: { font: F, size: 24, bold: true, color: '5B8A96' }, paragraph: { spacing: { before: 240, after: 120 }, keepNext: true } }] },
  sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 } } }, children: [
    P('AI-compiled — pending Secretariat verification. Changes to the draft are highlighted in yellow; references are linked (DOIs checked against Crossref), and the two marked [link to add] could not be matched to a source. Every changed number is backed by the ECL scenario data or by Eurostat; see docs-internal/chapter1-table3-needs-factcheck-2026-11-30.md.', { size: 18, italics: true, color: 'C55A11' }),
    H('Needs for clean-technology supply'),
    P(TEXT[0]),
    ...TEXT.slice(1, 8).map(t => P(t, { bullet: true })),
    P(TEXT[8]),
    H('Table 3: corrected indicator values', HeadingLevel.HEADING_3),
    tbl,
    P('Today = latest statistic: Eurostat 2024 for electricity, generation and capacities; EUROFER 2024 for steel. Draft values marked * were already flagged in the draft. Investment figures are given as the models publish them (US dollars at 2005 or 2017 prices); a single, stated conversion to euros is needed before quoting them in euros. Not checked here: SolarPower Europe, WindEurope, ACER, SteelOrbis, JRC (2025) and European Hydrogen Observatory figures, and the literature citations.', { size: 18, italics: true }),
  ] }] });
Packer.toBuffer(doc).then(buf => { fs.writeFileSync('Needs_text_revised.docx', buf); console.log('ok'); });
