// Boot. A new version of the page reloads it, so an unfinished match can resume.
(function () {
  const TB = window.TB, st = TB.store;
  st.onadopt = () => { if (!TB.match.active() && !TB.dialogOpen()) TB.go('home'); };
  st.load(); TB.applyLook(); TB.fx.boot(); TB.go('home');
})();
