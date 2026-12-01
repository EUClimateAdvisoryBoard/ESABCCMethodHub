// Sources line (with hyperlinks) for the industry sector figure. Links checked 1 Dec 2026 (DOIs via Crossref, data records via Zenodo/JRC).
const fs = require('fs');
const { Document, Packer, Paragraph, TextRun, ExternalHyperlink } = require('docx');
const F = 'Calibri', T = '5B8A96';
const S = [
 ['EEA, 2026', 'https://www.eea.europa.eu/en/analysis/publications/annual-european-union-greenhouse-gas-inventory-2026', 'historic emissions (EU GHG inventory 1990–2024)'],
 ['EEA, 2025', 'https://www.eea.europa.eu/en/datahub/datahubitem-view/4b8d94a4-aed7-4e67-a54c-0623a50f48e8', 'WEM/WAM (Member States\' GHG projections)'],
 ['ESABCC, 2023', 'https://data.ece.iiasa.ac.at/eu-climate-advisory-board', 'ESABCC 2040 advice scenarios (REMIND 3.2)'],
 ['Schreyer et al., 2025', 'https://doi.org/10.1038/s41467-025-66682-z', null],
 ['Schreyer et al., 2024', 'https://doi.org/10.1016/j.oneear.2024.01.015', null],
 ['Rodrigues et al., 2026', 'https://doi.org/10.1038/s41467-026-71159-8', null],
 ['JRC, 2024', 'https://doi.org/10.2760/1473321', 'POTEnCIA CETO 2024'],
 ['JRC, 2025', 'https://doi.org/10.2760/8129676', 'POTEnCIA CETO 2025'],
 ['Agora Energiewende, 2023', 'https://www.agora-energiewende.org/publications/breaking-free-from-fossil-gas', 'EU Gas Exit Pathway'],
 ['ECEMF, 2023', 'https://data.ece.iiasa.ac.at/ecemf', 'WP1 NetZero, REMIND 2.1'],
 ['Panos et al., 2025', 'https://doi.org/10.5281/zenodo.16759092', 'POLIZERO, JRC-EU-TIMES'],
 ['EC, 2024', 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:52024SC0063', 'SWD(2024) 63, scenarios S2 and LIFE']];
const kids = [new TextRun({ text: 'Sources: ', font: F, size: 18, bold: true, color: T })];
S.forEach(([lab, url], i) => { kids.push(new ExternalHyperlink({ link: url, children: [new TextRun({ text: lab, font: F, size: 18, color: '2E74B5', underline: {} })] })); if (i < S.length - 1) kids.push(new TextRun({ text: '; ', font: F, size: 18, color: T })); });
const key = S.filter(s => s[2]).map(s => `${s[0]}: ${s[2]}`).join('; ');
const doc = new Document({ sections: [{ children: [new Paragraph({ children: kids }), new Paragraph({ spacing: { before: 200 }, children: [new TextRun({ text: 'What each source covers (for your reference, not for the figure): ' + key + '. Schreyer et al. 2025 and 2024 and Rodrigues et al. 2026 are the REMIND-EU scenario papers.', font: F, size: 16, italics: true })] })] }] });
Packer.toBuffer(doc).then(b => { fs.writeFileSync('Sources_industry_figure.docx', b); console.log('ok'); });
