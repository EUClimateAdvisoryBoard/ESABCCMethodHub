// Print every slide of a deck to a 1920x1080 PDF page (vector text, embedded images at full resolution).
const { chromium } = require('playwright');
(async () => {
  const [path, outdir] = process.argv.slice(2);
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  await pg.goto('file://' + path); await pg.waitForTimeout(500);
  // undo the fit-to-window scaling so a slide is exactly 1920x1080
  await pg.addStyleTag({ content: '#stage{transform:none!important;left:0!important;top:0!important}@page{size:1920px 1080px;margin:0}html,body{margin:0}' });
  const n = await pg.evaluate(() => document.querySelectorAll('.slide').length);
  for (let k = 0; k < n; k++) {
    await pg.evaluate(k => go(k), k); await pg.evaluate(() => { const st = document.getElementById('stage'); st.style.transform = 'none'; st.style.left = '0'; st.style.top = '0'; });
    await pg.waitForTimeout(150);
    await pg.pdf({ path: `${outdir}/p${String(k + 1).padStart(2, '0')}.pdf`, width: '1920px', height: '1080px', printBackground: true, pageRanges: '1' });
  }
  console.log('pages', n); await b.close();
})();
