'use strict';
// Export progressif dans le navigateur. Les images JPEG sont insérées telles
// quelles dans le PDF et les canevas sont libérés après chaque page.
(() => {
  const box = document.getElementById('saveBook');
  const action = document.getElementById('pdfStyle');
  const status = document.getElementById('pdfState');
  let generation = 0, url = null, busy = false;

  function hexTitle(str) {
    let encoded = 'feff';
    for (let i = 0; i < str.length; i++) encoded += str.charCodeAt(i).toString(16).padStart(4, '0');
    return '<' + encoded + '>';
  }

  async function createPDF(options, run) {
    const chunks = [], offsets = [0];
    const encoder = new TextEncoder();
    let bytes = 0;
    function write(value) {
      const data = typeof value === 'string' ? encoder.encode(value) : value;
      chunks.push(data);
      bytes += data.size ?? data.byteLength;
    }
    function begin(id) {
      offsets[id] = bytes;
      write(id + ' 0 obj\n');
    }
    function object(id, value) {
      begin(id);
      write('<< ' + value + ' >>\nendobj\n');
    }
    const pageRef = n => (3 * n) + ' 0 R';
    const index = 3 + N * 3;
    write('%PDF-1.5\n%âãÏÓ\n');
    object(1, '/Type /Catalog /Pages 2 0 R /PageLayout /TwoPageLeft /Outlines ' + index + ' 0 R');
    object(2, '/Type /Pages /Count ' + N + ' /Kids [' + pages.map((_, i) => pageRef(i + 1)).join(' ') + ']');
    const draw = 'q 500 0 0 800 0 0 cm /Im0 Do Q\n';
    for (let n = 1; n <= N; n++) {
      if (run !== generation) return null;
      status.textContent = 'Création du PDF · Page ' + n + ' sur ' + N + ' · Fermer pour annuler';
      const {sheet} = await PRESS.render(n, options, 1.8);
      const w = sheet.width, h = sheet.height;
      const jpeg = await new Promise(resolve => sheet.toBlob(resolve, 'image/jpeg', 0.89));
      sheet.width = 0;
      if (!jpeg) throw new Error('Image non disponible');
      const id = n * 3;
      object(id, '/Type /Page /Parent 2 0 R /MediaBox [0 0 500 800] /Resources << /XObject << /Im0 ' +
        (id + 2) + ' 0 R >> >> /Contents ' + (id + 1) + ' 0 R');
      begin(id + 1);
      write('<< /Length ' + draw.length + ' >>\nstream\n' + draw + 'endstream\nendobj\n');
      begin(id + 2);
      write('<< /Type /XObject /Subtype /Image /ColorSpace /DeviceRGB /BitsPerComponent 8 /Width ' +
        w + ' /Height ' + h + ' /Filter /DCTDecode /Length ' + jpeg.size + ' >>\nstream\n');
      write(jpeg);
      write('\nendstream\nendobj\n');
    }
    object(index, '/Type /Outlines /First ' + (index + 1) + ' 0 R /Last ' + (index + chapters.length) + ' 0 R /Count ' + chapters.length);
    chapters.forEach((c, i) => {
      const id = index + i + 1;
      object(id, '/Title ' + hexTitle(chapterTitle(c)) + ' /Parent ' + index + ' 0 R /Dest [' + pageRef(c.start) + ' /Fit]' +
        (i ? ' /Prev ' + (id - 1) + ' 0 R' : '') +
        (i + 1 < chapters.length ? ' /Next ' + (id + 1) + ' 0 R' : ''));
    });
    const xref = bytes;
    write('xref\n0 ' + offsets.length + '\n0000000000 65535 f \n');
    for (const offset of offsets.slice(1)) write(String(offset).padStart(10,'0') + ' 00000 n \n');
    write('trailer\n<< /Size ' + offsets.length + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
    return new Blob(chunks, {type:'application/pdf'});
  }
  box.addEventListener('close', () => {
    generation++;
    busy = false;
    status.hidden = true;
    action.removeAttribute('aria-busy');
    action.removeAttribute('download');
    action.href = '#pdf';
    if (url) URL.revokeObjectURL(url);
    url = null;
  });
  action.addEventListener('click', async event => {
    if (url) return;
    event.preventDefault();
    if (busy) return;
    const run = ++generation;
    busy = true;
    action.setAttribute('aria-busy','true');
    status.hidden = false;
    const settings = {s:cfg.s, l:cfg.l, m:cfg.m, o:cfg.o, e:cfg.e};
    try {
      const pdf = await createPDF(settings, run);
      if (run !== generation || !pdf) return;
      url = URL.createObjectURL(pdf);
      action.download = 'Le-Meilleur-des-mondes-' + (document.documentElement.hasAttribute('data-child') ? 'enfant' : 'adulte') +
        '-' + pad(settings.s) + '-' + pad(settings.l) + '.pdf';
      action.href = url;
      status.textContent = 'PDF prêt · ' + (pdf.size / 1e6).toFixed(1).replace('.', ',') + ' Mo';
      document.getElementById('pdfTitle').textContent = 'Enregistrer de nouveau le PDF';
      action.click();
    } catch (error) {
      if (run === generation) {
        console.error(error);
        status.textContent = 'Le PDF est incomplet. Vérifie ta connexion et réessaie.';
      }
    } finally {
      if (run === generation) {
        busy = false;
        action.removeAttribute('aria-busy');
      }
    }
  });
})();
