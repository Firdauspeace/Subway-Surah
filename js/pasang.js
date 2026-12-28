// Pasang game di skrin utama: notis, butang dalam Tetapan, dan panduan ikut telefon.
{
  const $ = (i) => document.getElementById(i), ua = navigator.userAgent;
  const bingkai = window.top !== window, app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1), android = /Android/.test(ua);
  const dalamApp = /FBAN|FBAV|Instagram|TikTok|musical_ly|Bytedance|BytedanceWebview|Line\/|; wv\)/i.test(ua);
  let tawar = null;
  const papar = (id, on) => $(id).classList.toggle('hide', !on);
  const tutup = () => { papar('pasang', false); try { sessionStorage.setItem('pasang-nanti', '1'); } catch { } };
  const langkah = () => {
    const L = dalamApp && ios ? ['Tekan butang menu (titik tiga atau ikon kompas) di app ini.', 'Pilih “Buka dalam Safari” atau “Buka dalam pelayar”.', 'Dalam Safari, tekan Kongsi, kemudian “Tambah ke Skrin Utama”.']
      : ios ? ['Tekan butang Kongsi (petak dengan anak panah ke atas) pada pelayar.', 'Leret ke bawah, pilih “Tambah ke Skrin Utama” (Add to Home Screen).', 'Tekan “Tambah” (Add). Siap!']
      : android ? ['Tekan menu titik tiga di penjuru atas pelayar.', 'Pilih “Pasang apl” atau “Tambah pada skrin utama” (Add to Home screen).', 'Tekan “Pasang”. Siap!']
      : ['Dalam Chrome atau Edge, tekan ikon pasang di hujung bar alamat.', 'Tekan “Pasang”.', 'Untuk telefon, buka pautan ini dalam telefon awak.'];
    $('pasangL').innerHTML = L.map((t) => `<li>${t}</li>`).join(''); papar('caraPasang', true);
  };
  const pasang = async () => {
    if (dalamApp && android) { location.href = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;end`; setTimeout(langkah, 1500); return; }
    if (!tawar) return langkah();
    const t = tawar; tawar = null; t.prompt(); const { outcome } = await t.userChoice; if (outcome === 'accepted') papar('pasang', false);
  };
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); tawar = e; });
  addEventListener('appinstalled', () => { tawar = null; papar('pasang', false); papar('caraPasang', false); papar('bPasangT', false); });
  $('bPasang').onclick = pasang; $('bPasangT').onclick = pasang; $('bNanti').onclick = tutup; $('bFaham').onclick = () => { papar('caraPasang', false); tutup(); };
  let nanti = false; try { nanti = sessionStorage.getItem('pasang-nanti') === '1'; } catch { }
  if (!bingkai && !app) { papar('bPasangT', true); if (!nanti) papar('pasang', true); if (dalamApp && android) $('bPasang').textContent = 'Buka Chrome'; }
  if (!bingkai && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch((e) => console.warn('sw', e)));
}
