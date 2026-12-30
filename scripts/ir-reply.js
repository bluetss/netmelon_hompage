// The private form link is never included in a URL query, analytics or browser storage.
(() => {
  const card = document.getElementById('ir-request');
  if (!card) return;
  // Opening another email link in the same tab can be a fragment-only navigation.
  // Give it a fresh form and dispose of the old tab's subscription.
  window.addEventListener('hashchange', () => {
    if (location.hash.startsWith('#reply=')) location.reload();
  });
  const incoming = location.hash.startsWith('#reply=');
  const token = incoming ? location.hash.slice(7) : '';
  if (incoming || history.state?.irReply) history.replaceState({...history.state, irReply: false}, '', location.pathname + location.search);
  const en = location.pathname.startsWith('/en/') || !document.documentElement.lang.toLowerCase().startsWith('ko');
  const t = (ko, english) => en ? english : ko;
  const api = String(window.__NPQ_PUBLIC_INTAKE_API_BASE__ || window.__NPQ_IR_API_BASE__ || '').replace(/\/+$/, '');
  const panel = card.querySelector('.ir-request-panel');
  if (incoming) {
    document.documentElement.dataset.irReply = '';
    document.title = t('네트멜론에 회신하기', 'Reply to Netmelon');
    document.querySelector('meta[name="robots"]')?.setAttribute('content','noindex,nofollow');
    const logo = document.querySelector('.site-header .company-brand-logo')?.cloneNode(true);
    if (logo) panel.before(logo);
    panel.replaceChildren();
    card.querySelector('.ir-summary')?.remove();
    // Email links open the form itself, without the eight investor overview cards.
    document.querySelectorAll('.ir-question-slide').forEach(section => {section.hidden = true;});
    card.classList.add('ir-email-entry');
  }
  const storageKey = 'netmelon.ir.pending';
  const channelName = id => 'netmelon.ir.reply:' + id;
  const channelFor = id => {
    try { return new BroadcastChannel(channelName(id)); } catch { return null; }
  };
  const indicator = (label, complete) => {
    const el = document.createElement('span');
    el.className = 'ir-progress' + (complete ? ' complete' : '');
    el.textContent = label;
    return el;
  };

  function showProgress(state) {
    const complete = state === 'completed';
    const received = state === 'received';
    let title = panel.querySelector('.ir-contact-title, h1');
    if (!title) {
      title = document.createElement('h2');
      title.className = 'ir-contact-title';
      panel.prepend(title);
    }
    const lead = panel.querySelector('.ir-subtitle');
    const status = document.getElementById('ir-request-status');
    const form = panel.querySelector('#ir-request-form');
    form.querySelector('.ir-form-grid').hidden = true;
    title.textContent = complete ? t('투자 문의가 완료되었습니다.', 'Your inquiry is complete.')
      : received ? t('회신을 받았습니다.', 'We received your reply.')
        : t('확인 메일을 보냈습니다.', 'We sent you an email.');
    lead.textContent = complete ? t('네트멜론 대표가 직접 연락드립니다.', 'Our CEO will contact you directly.')
      : received ? t('보내주신 내용은 저장되었습니다. 아직 접수 완료 여부를 확인하지 못했습니다.', 'Your reply is saved. We haven’t confirmed completion yet.')
        : t('메일함을 확인해 주세요.', 'Please check your inbox.');
    status.className = 'ir-status';
    const label = complete ? t('회신 완료', 'Reply received') : received ? t('접수 처리 중', 'Processing your reply')
      : t('회신 대기 중', 'Waiting for your reply');
    status.replaceChildren(indicator(label, complete));
    status.setAttribute('aria-label', [title.textContent, lead.textContent, label].join(' '));
  }

  function forget() {
    try { sessionStorage.removeItem(storageKey); } catch {}
  }

  function pending() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      if (saved && /^ir_[a-f0-9]{40}$/.test(saved.leadId) && /^[a-f0-9]{64}$/.test(saved.proof)
          && saved.until > Date.now()) return saved;
    } catch {}
    return null;
  }

  function observe(record, live) {
    let final = false, active = null, last = 'waiting', changedDuringRead = false;
    const channel = channelFor(record.leadId);
    const controls = new AbortController();
    const events = {signal: controls.signal};
    const stop = () => {
      controls.abort();
      active?.abort();
      channel?.close();
    };
    const check = async (watch = false) => {
      if (final || controls.signal.aborted || active) return;
      const operation = new AbortController();
      active = operation;
      const deadline = setTimeout(() => operation.abort(), watch ? 55000 : 12000);
      try {
        const response = await fetch('/ir/progress', {
          method: 'POST', headers: {'Content-Type': 'application/json'}, credentials: 'omit',
          cache: 'no-store', signal: operation.signal,
          body: JSON.stringify({leadId: record.leadId, proof: record.proof, watch}),
        });
        const result = await response.json();
        if (operation !== active) return;
        if (response.status === 410 && result.state === 'expired') {
          stop();
          forget();
          expired();
          return;
        }
        if (!response.ok || !['waiting','received','completed'].includes(result.state)) throw Error();
        if (last === 'received' && result.state === 'waiting') return;
        last = result.state;
        showProgress(last);
        if (last === 'completed') {
          final = true;
          forget();
          stop();
        }
      } catch {
        if (operation !== active || controls.signal.aborted) return;
        const status = document.getElementById('ir-request-status');
        showProgress(last);
        const retry = document.createElement('button');
        retry.type = 'button';
        retry.className = 'ir-refresh';
        retry.textContent = t('회신 상태 다시 확인', 'Check reply status again');
        retry.addEventListener('click', () => {retry.disabled = true; check();}, {once:true});
        status.append(retry);
      } finally {
        clearTimeout(deadline);
        if (operation === active) active = null;
        if (changedDuringRead && !controls.signal.aborted) {
          changedDuringRead = false;
          check();
        }
      }
    };
    // A broadcast is only a hint. Completion always comes from the server.
    // Coalesce focus/pageshow/visibility from one return. Reserve capacity
    // for a separate confirmation sent by the reply tab.
    let away = document.hidden, returns = [];
    const onReturn = () => {
      if (!away || document.hidden) return;
      away = false;
      if (active) return;
      const now = Date.now();
      returns = returns.filter(at => now - at < 600000);
      if (returns.length >= 2) return;
      returns.push(now);
      check();
    };
    channel?.addEventListener('message', event => {
      if (event.data !== 'submitted' || final) return;
      if (active) changedDuringRead = true;
      else check();
    }, events);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) away = true;
      else onReturn();
    }, events);
    window.addEventListener('blur', () => {away = true;}, events);
    window.addEventListener('pageshow', event => {if (event.persisted) onReturn();}, events);
    window.addEventListener('focus', onReturn, events);
    window.addEventListener('offline', () => {away = true;}, events);
    window.addEventListener('online', onReturn, events);
    window.addEventListener('pagehide', event => {if (!event.persisted) stop();}, events);
    check(live);
  }

  async function sent(leadId, key, linked) {
    showProgress('waiting');
    if (!linked || !/^ir_[a-f0-9]{40}$/.test(leadId)) {
      // A previous server release can confirm delivery but cannot report replies.
      const status = document.getElementById('ir-request-status');
      status.replaceChildren();
      status.removeAttribute('aria-label');
      return;
    }
    const bytes = new TextEncoder().encode('ir-tracker:' + key);
    const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    // Only the read-only proof stays in this tab, never an address or a reply link.
    const record = {leadId, proof:Array.from(hash, b=>b.toString(16).padStart(2,'0')).join(''),
      until: Date.now() + 7 * 86400000};
    try { sessionStorage.setItem(storageKey, JSON.stringify(record)); } catch {}
    observe(record, true);
  }

  function expired() {
    panel.className = 'ir-slide-inner ir-request-panel';
    panel.innerHTML = `<h1 data-company-component="section-title" class="ir-title">${t('회신 링크를 다시 확인해 주세요.', 'Check your reply link.')}</h1>
      <p data-company-component="lead" class="ir-subtitle">${t('링크가 만료되었거나 유효하지 않습니다. 최근 받은 확인 메일의 링크를 열어 주세요.', 'This link is invalid or has expired. Open the link in your latest confirmation email.')}</p>
      <a class="button primary ir-restart" href="mailto:netmelon@netmelonai.com">${t('이메일로 연락하기', 'Contact us by email')}</a>`;
  }

  function acknowledge(state) {
    const completed = state === 'completed';
    panel.className = 'ir-slide-inner ir-request-panel';
    panel.innerHTML = `<h1 data-company-component="section-title" class="ir-title" tabindex="-1">${completed
      ? t('투자 문의가 완료되었습니다.', 'Your inquiry is complete.')
      : t('회신을 받았습니다.', 'We received your reply.')}</h1>
      <p data-company-component="lead" class="ir-subtitle">${completed
        ? t('네트멜론 대표가 직접 연락드립니다.', 'Our CEO will contact you directly.')
        : t('보내주신 내용은 저장되었습니다. 아직 접수 완료 여부를 확인하지 못했습니다.', 'Your reply is saved. We haven’t confirmed completion yet.')}</p>`;
    panel.append(indicator(completed ? t('회신 완료','Reply received') : t('접수 처리 중','Processing your reply'), completed));
    panel.querySelector('h1').focus({preventScroll:true});
    card.scrollIntoView({block:'start', behavior:'instant'});
    if (!completed) {
      const check = document.createElement('button');
      check.className = 'button secondary ir-restart';
      check.textContent = t('회신 상태 확인','Check reply status');
      check.addEventListener('click', () => openReply(), {once:true});
      panel.append(check);
    }
    if (completed) {
      // Notify only the original inquiry. The first 20 bytes identify the lead.
      const id = Array.from(atob(token.slice(0,28).replaceAll('-','+').replaceAll('_','/')).slice(0,20),
        c => c.charCodeAt(0).toString(16).padStart(2,'0')).join('');
      const channel = channelFor('ir_' + id);
      channel?.postMessage('submitted');
      channel?.close();
    }
  }
  async function requestReply(payload) {
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(),20000);
    try {
      const response = await fetch(api + '/ir/form-replies', {
        method:'POST', credentials:'omit', referrerPolicy:'no-referrer', cache:'no-store', signal:controller.signal,
        headers:{'Content-Type':'application/json'}, body:JSON.stringify({token,...payload}),
      });
      return {response,data:await response.json()};
    } finally { clearTimeout(timer); }
  }
  async function openReply(retry = false) {
    panel.className = 'ir-request-panel';
    const message = document.createElement('p');
    message.setAttribute('role','status');
    message.textContent = t('확인 중…','Checking…');
    panel.replaceChildren(message);
    const retryButton = document.createElement('button');
    retryButton.className = 'button primary ir-restart';
    retryButton.textContent = t('다시 시도','Try again');
    let retryDelivery = false;
    try {
      const {response,data} = await requestReply(retry ? {retryFailed:true} : {});
      if (response.status===410 || response.status===400 || response.status===422) return expired();
      if (response.status===429) {
        const wait=Math.max(1,Math.ceil((Number(data.retryAfterSeconds)||60)/60));
        message.textContent=t(wait+'분 뒤에 다시 시도해 주세요.', 'Please try again in '+wait+' min.');
      } else {
        if (!response.ok) throw Error();
        if (data.state==='waiting' && !retry) return mountReply();
        if (data.state==='received' && data.retryAllowed===true) {
          retryDelivery=true;
          message.textContent=t('회신은 저장됐지만 메일을 보내지 못했습니다.', 'Your reply was saved, but the email could not be sent.');
        } else if (['completed','received'].includes(data.state)) return acknowledge(data.state);
        else throw Error();
      }
    } catch {
      panel.replaceChildren(message);
      message.textContent=t('회신 상태를 확인하지 못했습니다. 다시 시도해 주세요.', 'We couldn’t check your reply. Please try again.');
    }
    retryButton.addEventListener('click',()=>openReply(retryDelivery),{once:true});
    panel.append(retryButton);
  }
  function mountReply() {
    panel.className = 'ir-slide-inner ir-request-grid';
    const material = (value, label, selected='') =>
      `<label><input type="radio" name="requested_material" value="${value}" required ${selected}><span>${label}</span></label>`;
    const field = (name, label, fill, type='text') =>
      `<label class="ir-field"><span>${label}</span><input type="${type}" name="${name}" autocomplete="${fill}" required maxlength="${type==='tel'?64:240}"></label>`;
    const privacy = en ? '/en/company-privacy' : '/company-privacy?lang=ko';
    panel.innerHTML = `
      <section class="ir-card">
        <h1 data-company-component="section-title" class="ir-title wide" id="ir-reply-title">${t('투자 문의 회신', 'Complete your inquiry')}</h1>
        <p data-company-component="lead" class="ir-subtitle">${t('필요한 자료와 연락처를 알려 주세요. 네트멜론 대표가 직접 연락드립니다.',
          'Select the materials you need and share your contact details. Our CEO will contact you directly.')}</p>
      </section>
      <form class="ir-form-card" id="ir-reply-form" aria-labelledby="ir-reply-title" method="post" novalidate>
        <div class="ir-form-grid">
          <fieldset class="ir-materials"><legend>${t('요청할 자료','Requested materials')}</legend>
            ${material('IR Deck', t('회사 소개서','IR deck'),'checked')}
            ${material('Financial Model', t('재무 모델','Financial model'))}
            ${material('IR Deck + Financial Model', t('두 자료 모두','Both'))}
          </fieldset>
          ${field('name',t('이름','Name'),'name')}
          <label class="ir-field"><span>${t('투자자 유형','Investor type')}</span>
            <select name="investor_type" required>
              <option value="" disabled selected>${t('선택해 주세요','Select a type')}</option>
              <option>VC</option><option>PE</option><option>CVC</option><option>Family Office</option>
              <option value="Angel">${t('개인투자자','Angel investor')}</option><option value="Other">${t('기타','Other')}</option>
            </select>
          </label>
          ${field('organization',t('소속 / 법인명','Organization'),'organization')}
          ${field('title',t('직함','Job title'),'organization-title')}
          ${field('phone',t('연락처','Phone number'),'tel','tel')}
          <label class="ir-field full"><span>${t('추가 요청 사항 (선택)','Additional requests (optional)')}</span>
            <textarea name="request_note" maxlength="4000" rows="2" placeholder="${t('예: 투자 미팅을 희망합니다.', 'For example, I’d like to schedule a meeting.')}"></textarea>
          </label>
          <label class="ir-check">
            <input type="checkbox" name="consent" required>
            <span>${t('투자 문의 검토와 연락을 위한 개인정보 수집·이용에 동의합니다.', 'I agree to the use of my information to review and respond to my inquiry.')}
              <a target="_blank" rel="noopener noreferrer" href="${privacy}">${t('개인정보처리방침','Privacy Policy')}</a></span>
          </label>
        </div>
        <button type="submit" class="button primary" disabled>${t('회신하기','Send reply')}</button>
        <p class="ir-status" role="status" aria-live="polite" tabindex="-1"></p>
      </form>`;
    const form = panel.querySelector('form');
    const fields = form.elements;
    const grid = form.querySelector('.ir-form-grid');
    const send = form.querySelector('button');
    const message = form.querySelector('.ir-status');
    let busy = false, action = 'send', saved = null;
    function institution() {
      const personal = ['Angel','Other'].includes(fields.investor_type.value);
      for (const input of [fields.organization,fields.title]) {
        input.required = !personal;
        input.disabled = personal;
        input.closest('label').hidden = personal;
      }
    }
    institution();
    panel.querySelector('#ir-reply-title').setAttribute('tabindex','-1');
    panel.querySelector('#ir-reply-title').focus({preventScroll:true});
    card.scrollIntoView({block:'start',behavior:'instant'});
    fields.investor_type.addEventListener('change',institution);
    const value = name => fields[name].disabled ? '' : fields[name].value.trim();
    function collect() {
      institution();
      for (const input of form.querySelectorAll('[required]')) {
        if (input.disabled) continue;
        input.setCustomValidity('');
        if (input.name === 'phone' && value('phone').replace(/\D/g, '').length < 5)
          input.setCustomValidity(t('전화번호를 확인해 주세요.', 'Please check the phone number.'));
        else if (input.value && !input.value.trim())
          input.setCustomValidity(t('내용을 입력해 주세요.', 'Please complete this field.'));
      }
      if (!form.reportValidity()) return null;
      return {requestedMaterial:value('requested_material'),name:value('name'),investorType:value('investor_type'),
        organization:value('organization'),title:value('title'),phone:value('phone'),requestNote:value('request_note'),
        consent:fields.consent.checked};
    }
    const labels = {
      send:t('회신하기','Send reply'),
      check:t('회신 상태 확인','Check reply status'), retry:t('다시 시도','Try again'),
    };
    function failure(text) {
      message.className = 'ir-status error';
      message.textContent = text;
      message.focus({preventScroll:true});
    }
    async function perform() {
      if (busy) return;
      if (action === 'send') {
        saved = collect();
        if (!saved) return;
      }
      const submitting = action === 'send' || action === 'retry';
      busy = true;
      send.disabled = grid.inert = true;
      send.textContent = submitting ? t('보내는 중…','Sending…') : t('확인 중…','Checking…');
      message.textContent = '';
      try {
        const {response,data} = await requestReply(submitting ? {details:saved,retryFailed:action==='retry'} : {});
        if (response.status===410 && data.state==='expired') return expired();
        if (response.status===429) {
          const wait = Math.max(1,Math.ceil((Number(data.retryAfterSeconds)||60)/60));
          failure(t(wait+'분 뒤에 다시 시도해 주세요.', 'Please try again in '+wait+' min.'));
          return;
        }
        if (response.status===503 && data.state==='not_ready' && submitting) {
          if (action !== 'retry') action='send';
          failure(t('지금은 회신을 보낼 수 없습니다. 잠시 후 다시 시도해 주세요.', 'We couldn’t send your reply. Please try again later.'));
          return;
        }
        if ([400,413].includes(response.status) && submitting) {
          action='send';
          failure(t('입력 내용을 확인해 주세요.', 'Please check the form.'));
          return;
        }
        if (!response.ok) throw Error();
        if (data.state==='waiting' && !submitting) {
          if (saved) failure(t('전송을 확인할 수 없습니다. 회신을 다시 보내 주세요.', 'Please send your reply again.'));
          action='send';
          grid.hidden=false;
          return;
        }
        if (data.state==='received' && data.retryAllowed) {
          action='retry';
          grid.hidden=true;
          failure(t('회신을 받았습니다. 메일을 보낼 수 없어 다시 시도해 주세요.', 'Your reply was saved. Please try again to finish sending the email.'));
          return;
        }
        if (!['completed','received'].includes(data.state)) throw Error();
        saved = null;
        form.reset();
        acknowledge(data.state);
      } catch {
        if (submitting) action='check';
        failure(t('회신 여부를 확인하지 못했습니다. 입력한 내용은 그대로 남아 있습니다.', 'We couldn’t confirm your reply. Your entries are still here.'));
      } finally {
        busy = false;
        send.disabled = false;
        grid.inert = action !== 'send';
        send.textContent = labels[action];
      }
    }
    form.addEventListener('submit', event=>{event.preventDefault();perform();});
    send.disabled = false;
  }

  if (incoming || history.state?.irReply) {
    if (!api || !/^[A-Za-z0-9_-]{70}$/.test(token)) expired();
    else openReply();
    return;
  }
  window.netmelonIrConfirmed = (leadId,key,linked) => {
    delete window.netmelonIrConfirmed;
    // A device without Web Crypto can still complete the inquiry from the email.
    sent(leadId,key,linked).catch(() => {});
  };
  const saved = pending();
  if (saved && api) {
    showProgress('waiting');
    observe(saved, false);
  }
})();
