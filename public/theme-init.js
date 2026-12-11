(function () {
  var theme;
  try { theme = localStorage.getItem('theme'); } catch (e) {}
  document.documentElement.classList.toggle('dark', theme === 'dark');
})();