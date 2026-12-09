  // Playgarden integration: messages, clock, audio and drawing-storage boundary.
  let booted = false, hostPaused = false, hostMuted = false, disposed = false;
  let wallPause = 0, pausedFor = 0, frameId = 0;
  const clock = () => (hostPaused ? wallPause : performance.now()) - pausedFor;
  const status = () => {
    if (st.level) pg.send('status', { level: st.li, mode: st.mode });
  };
  function setFlags(pause, muted) {
    hostMuted = muted === true;
    if (hostPaused !== (pause === true)) {
      if (pause === true) {
        if (booted) up();
        st.pointer = null;
        wallPause = performance.now();
        hostPaused = true;
        cancelAnimationFrame(frameId);
      } else {
        pausedFor += performance.now() - wallPause;
        hostPaused = false;
        last = clock();
        if (booted && !disposed) frameId = requestAnimationFrame(frame);
      }
    }
    Audio.setHostSilenced(hostMuted || hostPaused);
    document.documentElement.dataset.playgardenPaused = String(hostPaused);
    $('#app').inert = hostPaused;
  }

  const reportHeight = () => {
    const app = $('#app');
    pg.send('height', { height: Math.ceil(app.getBoundingClientRect().height) + 4 });
  };
  const appSize = new ResizeObserver(reportHeight);
  const dispose = () => {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(frameId);
    clearTimeout(rt);
    clearTimeout(toastTimer);
    appSize.disconnect();
    ro.disconnect();
    Audio.setHostSilenced(true);
  };
  window.addEventListener('pagehide', event => { if (!event.persisted) dispose(); });
  pg.start(data => {
    if (disposed) return;
    if (data.type === 'init' && !booted && Number.isInteger(data.level) && LEVELS[data.level]) {
      pg.load(data.store);
      st.progress = store.get('cc-progress', {});
      setFlags(data.paused, data.muted);
      last = clock();
      start({ li: data.level });
      booted = true;
      reportHeight();
      appSize.observe($('#app'));
      pg.send('ready', { revision: 'crayon-4cc6e61-playgarden-1', level: st.li, levelCount: LEVELS.length });
      status();
    } else if (booted && data.type === 'flags') {
      setFlags(data.paused, data.muted);
    } else if (booted && !hostPaused && data.type === 'hint') {
      hint();
    } else if (booted && !hostPaused && data.type === 'undo') {
      undo();
    } else if (data.type === 'dispose') {
      dispose();
    }
  });
