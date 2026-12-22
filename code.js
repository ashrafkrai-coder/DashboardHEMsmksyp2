// PWA Registration & Install Handler - Dashboard PK HEM SMKSYP2 (2027)
(function () {
  let deferredPrompt = null;

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker
        .register('./sw.js')
        .then((reg) => {
          console.log('[PWA] Service Worker berjaya didaftarkan:', reg.scope);
        })
        .catch((err) => {
          console.warn('[PWA] Gagal mendaftar Service Worker:', err);
        });
    });
  }

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const installBtn = document.getElementById('pwaInstallBtn');
    if (installBtn) {
      installBtn.classList.remove('hidden');
      installBtn.classList.add('flex');
    }
  });

  window.installPWA = async function () {
    if (!deferredPrompt) {
      alert('Untuk memasang aplikasi, buka menu pelayar (Chrome/Edge/Safari) dan pilih "Install App" atau "Add to Home Screen".');
      return;
    }
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    console.log('[PWA] Pilihan pemasangan pengguna:', outcome);
    deferredPrompt = null;
    const installBtn = document.getElementById('pwaInstallBtn');
    if (installBtn) {
      installBtn.classList.add('hidden');
      installBtn.classList.remove('flex');
    }
  };

  window.addEventListener('appinstalled', () => {
    console.log('[PWA] Aplikasi berjaya dipasang.');
    const installBtn = document.getElementById('pwaInstallBtn');
    if (installBtn) {
      installBtn.classList.add('hidden');
      installBtn.classList.remove('flex');
    }
  });
})();
