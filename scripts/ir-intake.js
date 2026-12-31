(() => {
  const form = document.getElementById("ir-request-form");
  const status = document.getElementById("ir-request-status");
  if (!form || !status) return;
  const en = location.pathname.startsWith("/en/") || !document.documentElement.lang.toLowerCase().startsWith("ko");
  const t = (ko, english) => en ? english : ko;
  const apiBase = String(window.__NPQ_PUBLIC_INTAKE_API_BASE__ || window.__NPQ_IR_API_BASE__ || "").trim().replace(/\/+$/, "");
  const grid = form.querySelector(".ir-form-grid");
  if (grid.hidden) return;
  const email = form.elements.email;
  const submit = form.querySelector('button[name="consent"]');
  const label = submit.querySelector(".ir-submit-label");
  const initial = label.textContent;
  function action(state, text) {
    if (submit.dataset) submit.dataset.state = state;
    submit.setAttribute?.("aria-busy", String(state === "sending"));
    label.textContent = text;
  }
  const contactOnly = form.dataset?.irContactOnly === 'true';
  const consentDialog = contactOnly ? document.getElementById('ir-consent-dialog') : null;
  const confirmation = t("메일이 접수되었습니다. 메일을 확인해 주세요.", "Your request has been received. Please check your email.");
  const lead = contactOnly && document.getElementById('ir-title');
  const invitation = lead?.textContent;
  if (lead) {
    const copy = document.createElement('span');
    copy.textContent = lead.textContent;
    lead.replaceChildren(copy);
    lead.dataset.alternate = confirmation;
    lead.setAttribute('aria-live', 'polite');
    lead.setAttribute('aria-atomic', 'true');
  }
  // The public contact dock has one live message above the field.
  // Legacy reply tracking still owns the original form status.
  function message(text, state = "", withLink = false) {
    const target = lead ? lead.firstElementChild : status;
    target.className = (lead ? "ir-contact-message" : "ir-status") + (state ? " " + state : "");
    target.textContent = text;
    if (withLink) target.append(contactLink());
  }
  function resetMessage() {
    if (lead) message(invitation);
    else status.replaceChildren();
  }
  // Keep the same input, dialog and request state throughout the public deck.
  const deck = contactOnly && form.closest?.('.ir-main');
  if (deck && !deck.querySelector('.ir-email-entry')) {
    const dock = document.createElement('div');
    dock.className = 'ir-contact-dock';
    dock.append(form.closest('.ir-request-panel'));
    deck.append(dock);
    const reserve = () => deck.style.setProperty('--ir-contact-height', dock.offsetHeight + 'px');
    reserve();
    new ResizeObserver(reserve).observe(dock);
  }
  let approvedEmail = '', duplicateEmail = '';
  const duplicateNotice = t('이미 접수된 메일입니다. 다른 이메일로 접수해주세요.', 'This email has already been received. Please use a different email address.');
  const isDuplicate = () => duplicateEmail !== '' && email.value.trim().toLowerCase() === duplicateEmail;
  consentDialog?.querySelector('[data-ir-agree]').addEventListener('click', () => {
    approvedEmail = email.value.trim();
    consentDialog.close();
    return form.requestSubmit(submit);
  });
  consentDialog?.querySelector('[data-ir-cancel]').addEventListener('click', () => consentDialog.close());
  consentDialog?.addEventListener('close', () => submit.focus({preventScroll:true}));
  let pending = false, done = false, lastBody = "", key = "";
  let retryFailed = false, exhausted = false;

  // Only an explicit field error is actionable by editing the address.
  function invalidAddress(receipt) {
    const issues = Array.isArray(receipt) ? receipt : receipt?.detail;
    return Array.isArray(issues) && issues.length > 0 && issues.every(issue => {
      const path = issue?.loc;
      return Array.isArray(path) && (path.length === 1 || path.length === 2 && path[0] === "body")
        && path.at(-1) === "email"
        && ["value_error", "string_pattern_mismatch", "string_too_long", "string_too_short"].includes(issue.type);
    });
  }
  function showAddressError() {
    message(t("이메일 주소를 확인해 주세요.", "Please check your email address."), "error");
    label.textContent = initial;
    email.setAttribute("aria-invalid", "true");
    email.setAttribute("aria-describedby", lead ? "ir-title" : status.id);
    email.focus();
  }
  function contactLink() {
    const link = document.createElement("a");
    link.href = "mailto:netmelon@netmelonai.com?subject=" + encodeURIComponent(t("네트멜론 투자 문의", "Netmelon investor inquiry"));
    link.textContent = t("이메일로 문의하기", "Email us");
    return link;
  }
  if (!apiBase) {
    // An offline artifact cannot accept or confirm an inquiry.
    form.addEventListener("submit", event => event.preventDefault());
    const contact = contactLink();
    contact.className = "button primary";
    grid.replaceWith(contact);
    message("netmelon@netmelonai.com");
    return;
  }
  email.addEventListener("input", () => {
    if (pending || done) return;
    submit.disabled = isDuplicate();
    email.removeAttribute("aria-invalid");
    email.removeAttribute("aria-describedby");
    if (isDuplicate()) message(duplicateNotice);
    else resetMessage();
    action("idle", initial);
  });
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (pending || done || isDuplicate() || form.elements.website.value) return;
    // Keep consent bound to the submit control and its visible notice, including keyboard submission.
    if (event.submitter !== submit || submit.value !== "agree") return;
    const address = email.value.trim();
    if (!email.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) {
      showAddressError();
      return;
    }
    if (contactOnly && approvedEmail !== address) {
      if (!consentDialog?.showModal) return;
      consentDialog.showModal();
      return;
    }
    const payload = {
      email: address, consent: event.submitter.value === "agree", locale: en ? "en" : "ko",
      sourcePage: location.pathname, landingPath: location.pathname, website: "",
    };
    if (contactOnly) {
      payload.contactOnly = true;
      const language = document.documentElement.dataset?.siteLanguage;
      if (language && language !== payload.locale) payload.mailLocale = language;
    }
    const body = JSON.stringify(payload);
    if (lastBody !== body) {
      retryFailed = exhausted = false;
      key = crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
      lastBody = body;
    }
    if (exhausted) {
      submit.disabled = true;
      message(t("확인 메일을 보내지 못했습니다. ", "We couldn't send the confirmation email. "), "error", true);
      return;
    }
    pending = true;
    grid.inert = true;
    submit.disabled = true;
    action("sending", t("보내는 중…", "Sending…"));
    if (lead) message(t("메일을 보내고 있습니다.", "Sending your email…"));
    else resetMessage();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);
    let checkStatus = false, waiting = false, addressRejected = false;
    let failure = t("확인 메일 발송 여부를 확인하지 못했습니다. 받은편지함을 확인해 주세요.",
      "We couldn't confirm whether the email was sent. Please check your inbox.");
    try {
      const requestOptions = {
        method: "POST", credentials: "omit", signal: controller.signal,
        headers: {"Content-Type": "application/json", "Idempotency-Key": key},
        body: retryFailed ? JSON.stringify({...payload, retryFailed: true}) : body,
      };
      let response, receipt;
      // One bounded reconciliation of the same inquiry, never a new request key.
      // Remove retryFailed so a response lost after SMTP acceptance cannot resend mail.
      for (let attempt = 0; attempt < 2; attempt++) {
        try {
          response = await fetch(apiBase + "/ir/requests", attempt
            ? {...requestOptions, body} : requestOptions);
          receipt = await response.json().catch(() => null);
          if (receipt || ![502, 503, 504].includes(response.status)) break;
        } catch (error) {
          if (attempt || controller.signal.aborted || !navigator.onLine) throw error;
        }
        if (!attempt) action("sending", t("확인 중…", "Checking…"));
      }
      if (contactOnly && response.ok && receipt?.alreadyReceived === true) {
        duplicateEmail = address.toLowerCase();
        approvedEmail = "";
        action("idle", initial);
        message(duplicateNotice);
        lastBody = key = "";
        return;
      }
      checkStatus = ["pending", "unknown"].includes(receipt?.receiptDelivery);
      if (response.status === 429) {
        const minutes = Math.max(1, Math.ceil(Number(receipt?.retryAfterSeconds || response.headers.get("Retry-After") || 60) / 60));
        failure = t(minutes + "분 뒤에 다시 보내 주세요.", "Try again in " + minutes + " min.");
      } else if ([400, 413, 422].includes(response.status)) {
        addressRejected = response.status !== 413 && invalidAddress(receipt);
        if (addressRejected) return;
        failure = t("문의를 접수하지 못했습니다. 잠시 후 다시 시도해 주세요.", "We couldn't accept your inquiry. Please try again later.");
      } else if (receipt?.receiptDelivery === "failed") {
        retryFailed = receipt.retryAllowed === true;
        exhausted = !retryFailed;
        failure = retryFailed
          ? t("확인 메일을 보내지 못했습니다. 다시 시도해 주세요.", "We couldn't send the confirmation email. Please try again.")
          : t("확인 메일을 보내지 못했습니다. 이메일로 문의해 주세요.", "We couldn't send the confirmation email. Please email us.");
      } else if (receipt?.receiptDelivery === "pending") {
        waiting = true;
        failure = t("문의가 접수되었습니다. 잠시 후 받은편지함을 확인해 주세요.",
          "We received your inquiry. Please check your inbox in a moment.");
      } else if (response.status === 403 || response.status === 503 && !receipt?.leadId) {
        failure = t("지금은 온라인 접수가 어렵습니다. 이메일로 문의해 주세요.", "Online requests are temporarily unavailable. Please email us.");
      }
      if (!response.ok || !receipt?.leadId || receipt.receiptDelivery !== "sent" || receipt.userEmailSent !== true) throw new Error();
      done = true;
      if (contactOnly) {
        message(confirmation, "success");
        email.readOnly = true;
        action("success", t("접수 성공", "Received"));
      } else {
        status.className = "ir-status success";
        status.textContent = t("확인 메일을 보냈습니다. 메일함을 확인해 주세요.", "We sent you an email. Please check your inbox.");
        grid.hidden = true;
        submit.hidden = true;
        form.reset();
      }
      if (!contactOnly) window.netmelonIrConfirmed?.(receipt.leadId, key, receipt.replyForm === true);
      lastBody = key = "";
    } catch {
      message((navigator.onLine ? failure : t("인터넷 연결을 확인하고 다시 보내 주세요.", "Check your connection and retry.")) + " ",
        waiting ? "" : "error", !waiting);
      action("error", exhausted ? initial : checkStatus ? t("발송 상태 확인", "Check delivery status") : t("다시 시도", "Try again"));
    } finally {
      clearTimeout(timeout);
      pending = false;
      grid.inert = false;
      submit.disabled = done || exhausted || isDuplicate();
      if (addressRejected) showAddressError();
      else if (!lead) status.focus();
    }
  });
  submit.disabled = false;
})();
