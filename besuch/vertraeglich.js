// Hilfen für ältere Browser. Läuft vor allem anderen.
// Ältere Safari-Versionen kennen createImageBitmap nicht oder übergehen „flipY“ und die Größe. Dann hilft eine Leinwand.
{
  const nativ = window.createImageBitmap;
  const leinwand = async (quelle, o = {}) => {
    let bild = quelle;
    if (quelle instanceof Blob) { const u = URL.createObjectURL(quelle); try { bild = await new Promise((gut, schlecht) => { const i = new Image(); i.onload = () => gut(i); i.onerror = schlecht; i.src = u; }); } finally { URL.revokeObjectURL(u); } }
    const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = o.resizeWidth || bild.naturalWidth || bild.width; c.height = o.resizeHeight || bild.naturalHeight || bild.height;
    if (o.imageOrientation === 'flipY') { k.translate(0, c.height); k.scale(1, -1); }
    k.drawImage(bild, 0, 0, c.width, c.height); return c;
  };
  // Probe: ein Pixel Rot über einem Pixel Blau, umgedreht. Oben muss dann Blau liegen.
  const probe = (async () => { try {
    const c = document.createElement('canvas'); c.width = 1; c.height = 2; const k = c.getContext('2d'); k.fillStyle = '#f00'; k.fillRect(0, 0, 1, 1); k.fillStyle = '#00f'; k.fillRect(0, 1, 1, 1);
    const blob = await new Promise(o => c.toBlob(o)), b = await nativ.call(window, blob, { imageOrientation: 'flipY', colorSpaceConversion: 'none' });
    k.clearRect(0, 0, 1, 2); k.drawImage(b, 0, 0); return k.getImageData(0, 0, 1, 1).data[2] > 128;
  } catch { return false; } })();
  window.createImageBitmap = async (quelle, o) => { if (await probe) try { return await nativ.call(window, quelle, o); } catch { } return leinwand(quelle, o); };
}
