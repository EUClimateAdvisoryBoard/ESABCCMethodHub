// Prints Pathway_sets_one_pager.html (repository root) to PDF and reports the page count.
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const root = path.resolve(__dirname, '../../..');
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file://' + path.join(root, 'Pathway_sets_one_pager.html'));
  await p.pdf({ path: path.join(root, 'Pathway_sets_one_pager.pdf'), format: 'A4', landscape: true, printBackground: true, preferCSSPageSize: true });
  await b.close();
})();
