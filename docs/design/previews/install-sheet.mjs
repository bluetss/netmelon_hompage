export function sheetMode({userAgent,platform,maxTouchPoints,userAgentData}, compact = false) {
  // iPadOS can request the desktop site and identify itself as a Mac.
  if (/iPad|iPhone|iPod/i.test(userAgent) || (platform === 'MacIntel' && maxTouchPoints > 1)) return 'ios';
  if (/Android/i.test(userAgent) || userAgentData?.platform === 'Android') return 'android';
  if (compact) return 'other';
}

function setup(dialog) {
  const heading = dialog.querySelector('.install-dialog-heading');
  const title = heading.querySelector('h2');
  const compact = matchMedia('(max-width: 899px)');
  const original = title.textContent;
  const ko = document.documentElement.lang.startsWith('ko');
  const icon = new Image(64, 45);
  icon.alt = '';
  const subtitle = document.createElement('span');
  subtitle.textContent = ko ? '말하기 훈련 앱' : 'Speaking training app';
  const back = heading.querySelector('button');
  let drag;
  function reset() {
    drag = null;
    dialog.style.removeProperty('--drag');
    delete dialog.dataset.dragging;
  }
  function update() {
    reset();
    const mode = sheetMode(navigator, compact.matches);
    if (!mode) {
      delete dialog.dataset.sheet;
      title.textContent = original;
      back.removeAttribute('aria-label');
      return;
    }
    if (!icon.src) icon.src = '/__design/direction/npq-brand.svg';
    dialog.dataset.sheet = mode;
    title.replaceChildren(icon, ko ? '내팝퀴즈' : 'Naepopquiz', subtitle);
    back.setAttribute('aria-label', ko ? '닫기' : 'Close');
  }
  update();
  compact.addEventListener('change', update);
  heading.addEventListener('pointerdown', event => {
    if (!dialog.dataset.sheet || !event.isPrimary || event.button || back.contains(event.target)) return;
    drag = {id:event.pointerId, y:event.clientY};
    heading.setPointerCapture(event.pointerId);
    dialog.dataset.dragging = '';
  });
  heading.addEventListener('pointermove', event => {
    if (drag?.id === event.pointerId)
      dialog.style.setProperty('--drag', Math.max(0,event.clientY - drag.y) + 'px');
  });
  heading.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    const dismiss = event.clientY - drag.y > Math.min(96, dialog.offsetHeight / 4);
    reset();
    if (dismiss) back.click();
  });
  heading.addEventListener('lostpointercapture', reset);
  dialog.addEventListener('close', reset);
}
if (typeof document !== 'undefined') {
  const dialog = document.getElementById('app-install-dialog');
  if (dialog?.showModal) setup(dialog);
}
