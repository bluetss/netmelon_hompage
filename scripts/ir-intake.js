(() => {
  const form = document.getElementById("ir-request-form");
  const status = document.getElementById("ir-request-status");
  if (!form || !status) return;
  const en = document.documentElement.lang.toLowerCase().startsWith("en");
  const t = (ko, english) => en ? english : ko;
  const apiBase = String(window.__NPQ_PUBLIC_INTAKE_API_BASE__ || window.__NPQ_IR_API_BASE__ || "").trim().replace(/\/+$/, "");
  const fields = form.elements;
  const grid = form.querySelector(".ir-form-grid");
  const submit = form.querySelector("button[type=submit]");
  const label = submit.querySelector(".ir-submit-label");
  const initial = label.textContent;
  if (!apiBase) {
    // An offline preview has no intake endpoint. Offer an actual email draft
    // before collecting any personal information.
    const mail = document.createElement("a");
    mail.className = "button primary";
    mail.textContent = t("이메일로 IR 자료 요청하기", "Request materials by email");
    const update = () => {
      mail.href = "mailto:netmelon@netmelonai.com?subject=" + encodeURIComponent("IR · " + fields.requested_material.value);
    };
    update();
    form.addEventListener("change", update);
    grid.replaceChildren(grid.querySelector(".ir-materials"));
    submit.replaceWith(mail);
    status.textContent = "netmelon@netmelonai.com";
    form.addEventListener("submit", event => event.preventDefault());
    return;
  }
  let pending = false, done = false, lastBody = "", key = "";
  const sync = () => {
    const institution = ["VC", "PE", "CVC", "Family Office"].includes(fields.investor_type.value);
    fields.organization.closest("label").hidden = !institution;
    fields.organization.disabled = !institution;
    fields.organization.required = institution;
  };
  sync();
  window.addEventListener("pageshow", () => {
    sync();
    submit.disabled = done || pending;
  });
  function describe(input, message) {
    const row = input.closest("label");
    const id = "ir-error-" + input.name;
    document.getElementById(id)?.remove();
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
    if (!message) return;
    const hint = document.createElement("small");
    hint.id = id;
    hint.textContent = message;
    row.append(hint);
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", id);
  }
  form.addEventListener("input", ({target}) => {
    describe(target, "");
    if (!pending) {
      status.replaceChildren();
      label.textContent = initial;
    }
  });
  fields.investor_type.addEventListener("change", sync);

  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (pending || done || fields.website.value) return;
    sync();
    const value = name => fields[name].value.trim();
    const problems = [
      [fields.namedItem("name"), !value("name"), t("이름을 입력해 주세요.", "Enter your name.")],
      [fields.email, !fields.email.validity.valid || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value("email")), t("답변을 받을 이메일 주소를 확인해 주세요.", "Enter a valid email address.")],
      [fields.investor_type, !value("investor_type"), t("투자자 유형을 선택해 주세요.", "Choose your investor type.")],
      [fields.organization, fields.organization.required && !value("organization"), t("소속 기관을 입력해 주세요.", "Enter your organization.")],
      [fields.consent, !fields.consent.checked, t("접수하려면 개인정보 수집 및 이용에 동의해 주세요.", "Consent is required to submit your request.")],
    ];
    for (const [input, invalid, text] of problems) describe(input, invalid ? text : "");
    const first = problems.find(([, invalid]) => invalid);
    if (first) {
      first[0].focus();
      first[0].scrollIntoView({block: "center"});
      return;
    }
    const material = fields.requested_material;
    const selected = grid.querySelector("input[name=requested_material]:checked");
    if (!selected) return;
    const email = value("email");
    const body = JSON.stringify({
      name: value("name"), email, investorType: value("investor_type"),
      organization: fields.organization.required ? value("organization") : "",
      requestedMaterial: material.value, requestNote: value("request_note"),
      consent: fields.consent.checked, locale: en ? "en" : "ko", sourcePage: location.pathname,
      landingPath: location.pathname, website: "",
    });
    if (lastBody !== body) {
      key = crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4))).join("-");
      lastBody = body;
    }
    pending = true;
    grid.inert = true;
    submit.disabled = true;
    label.textContent = t("보내는 중…", "Sending…");
    status.replaceChildren();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    let failure = t("접수 여부를 확인하지 못했습니다. 같은 요청을 다시 보내거나 이메일로 문의해 주세요.", "We couldn’t confirm receipt. Retry this request or contact us by email.");
    try {
      const response = await fetch(apiBase + "/ir/requests", {
        method: "POST", credentials: "omit", signal: controller.signal,
        headers: {"Content-Type": "application/json", "Idempotency-Key": key}, body,
      });
      const receipt = await response.json().catch(() => null);
      if (response.status === 429) {
        const minutes = Math.max(1, Math.ceil(Number(receipt?.retryAfterSeconds || response.headers.get("Retry-After") || 60) / 60));
        failure = t(minutes + "분 뒤에 다시 보내 주세요.", "Try again in " + minutes + " min.");
      } else if ([400, 413, 422].includes(response.status)) {
        failure = t("접수되지 않았습니다. 입력 내용을 확인하거나 이메일로 문의해 주세요.", "Your request was not submitted. Check your entries or email us.");
      } else if ([403, 503].includes(response.status)) {
        failure = t("지금은 온라인 접수가 어렵습니다. 이메일로 문의해 주세요.", "Online requests are temporarily unavailable. Please email us.");
      }
      if (!response.ok || !receipt?.leadId) throw new Error();
      const title = selected.nextElementSibling.textContent;
      done = true;
      status.className = "ir-status success";
      status.textContent = t(title + " 요청이 접수되었습니다. 검토 후 " + email + " 주소로 답변드리겠습니다.",
        "Request received (" + title + "). We’ll reply to " + email + " after review.");
      grid.hidden = true;
      submit.hidden = true;
      form.reset();
      lastBody = key = "";
    } catch {
      status.className = "ir-status error";
      status.textContent = (navigator.onLine ? failure : t("인터넷 연결을 확인하고 다시 보내 주세요.", "Check your connection and retry.")) + " ";
      const contact = document.createElement("a");
      contact.href = "mailto:netmelon@netmelonai.com?subject=" + encodeURIComponent("IR · " + material.value);
      contact.textContent = t("이메일로 문의하기", "Email us");
      status.append(contact);
      label.textContent = t("다시 보내기", "Retry");
    } finally {
      clearTimeout(timeout);
      pending = false;
      grid.inert = false;
      submit.disabled = done;
      status.focus();
    }
  });
  submit.disabled = false;
})();
