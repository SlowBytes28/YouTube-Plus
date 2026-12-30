// Botón de cámara en la barra del reproductor: guarda el fotograma actual en PNG a resolución real.
// Clic: copia al portapapeles. Mayús+clic: «Guardar como» para elegir dónde.
(window.YTPlus ??= { modulos: [] }).modulos.push({
  nombre: 'captura',
  aplicar() {
    if(!YTPlus.enabled("captura"))return;
    for (const controles of document.querySelectorAll('.ytp-right-controls')) {
      if (controles.querySelector('.ytplus-captura')) continue;
      const b = document.createElement('button');
      b.className = 'ytp-button ytplus-captura';
      b.title = 'Copiar fotograma (Mayús: guardar como…)';
      b.setAttribute('aria-label', 'Captura del fotograma');
      b.innerHTML = '<svg viewBox="0 0 36 36" width="100%" height="100%"><path fill="#fff" d="M14.2 10.5 12.6 13H9.5A2.5 2.5 0 0 0 7 15.5v10A2.5 2.5 0 0 0 9.5 28h17a2.5 2.5 0 0 0 2.5-2.5v-10a2.5 2.5 0 0 0-2.5-2.5h-3.1l-1.6-2.5zM18 15.5a4.8 4.8 0 1 1 0 9.6 4.8 4.8 0 0 1 0-9.6zm0 2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6z"/></svg>';
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const video = controles.closest('.html5-video-player')?.querySelector('video');
        if (video) capturar(video, !e.shiftKey, controles.closest('.html5-video-player'));
      });
      controles.prepend(b);
    }
  }
});

function capturar(video, copiar, reproductor) {
  if (!video.videoWidth) return aviso(reproductor, 'El vídeo aún no ha cargado');
  const c = document.createElement('canvas');
  c.width = video.videoWidth;
  c.height = video.videoHeight;
  c.getContext('2d').drawImage(video, 0, 0);
  if (copiar) {
    // La escritura se lanza en el mismo clic (con la imagen como promesa) para que Chrome la permita.
    const png = new Promise((ok, mal) => c.toBlob((b) => (b ? ok(b) : mal()), 'image/png'));
    if (!navigator.clipboard?.write || typeof ClipboardItem==='undefined') { png.then(blob=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='fotograma.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);aviso(reproductor,'Fotograma descargado');}).catch(()=>aviso(reproductor,'No se pudo capturar'));return; }
    navigator.clipboard.write([new ClipboardItem({ 'image/png': png })])
      .then(() => aviso(reproductor, 'Fotograma copiado'), () => aviso(reproductor, 'No se ha podido copiar'));
    return;
  }
  // Mayús+clic: cuadro «Guardar como» de macOS (se abre en el mismo clic, mientras se genera el PNG).
  const png = new Promise((ok, mal) => c.toBlob((b) => (b ? ok(b) : mal()), 'image/png'));
  const t = Math.floor(video.currentTime);
  const marca = [Math.floor(t / 3600), Math.floor((t % 3600) / 60), t % 60].map((n) => String(n).padStart(2, '0')).join('-');
  const titulo = (document.querySelector('h1.ytd-watch-metadata yt-formatted-string, h1.title')?.textContent || document.title.replace(/ - YouTube$/, '') || 'youtube')
    .trim().replace(/[\\/:*?"<>|]+/g, '_').slice(0, 100);
  const nombre = `${titulo} ${marca}.png`;

  const descargar = (blob) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nombre;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    aviso(reproductor, 'Captura guardada en Descargas');
  };

  if (!window.showSaveFilePicker) return png.then(descargar);
  window.showSaveFilePicker({ suggestedName: nombre, types: [{ description: 'Imagen PNG', accept: { 'image/png': ['.png'] } }] })
    .then(async (archivo) => {
      const w = await archivo.createWritable();
      await w.write(await png);
      await w.close();
      aviso(reproductor, 'Captura guardada');
    })
    .catch((e) => { if (e.name !== 'AbortError') png.then(descargar); });
}

function aviso(reproductor, texto) {
  const d = document.createElement('div');
  d.className = 'ytplus-aviso';
  d.textContent = texto;
  (reproductor || document.body).append(d);
  setTimeout(() => d.remove(), 1600);
}
