/* Runs before paint so the saved theme never flashes. Kept in its own file so
   the site can use a strict Content-Security-Policy with no inline scripts. */
try {
  var t = localStorage.getItem('aurora-portfolio-theme-v1');
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
} catch (e) {}
