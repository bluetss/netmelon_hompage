(() => {
  "use strict";
  const en = document.documentElement.lang.startsWith("en");
  const labels = en
    ? { until_filled: "Open until filled", pool: "Join our talent pool", profile: "Role overview" }
    : { until_filled: "채용 시까지", pool: "상시 인재풀 등록", profile: "포지션 소개" };
  const mailbox = "netmelon@netmelonai.com";
  const label = mode => Object.hasOwn(labels, mode) ? labels[mode] : "";
  function summary(modes) {
    if (!modes.length || !modes.every(label)) {
      return en ? `${modes.length} ${modes.length === 1 ? "position" : "positions"}` : `포지션 ${modes.length}개`;
    }
    const names = en
      ? { until_filled: "Hiring", pool: "Talent pool", profile: "Role overview" }
      : { until_filled: "채용 중", pool: "인재풀", profile: "포지션 소개" };
    return Object.entries(names).flatMap(([mode, name]) => {
      const count = modes.filter(value => value === mode).length;
      return count ? [en ? `${name} ${count}` : `${name} ${count}개`] : [];
    }).join(" · ");
  }
  const element = (tag, text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };

  function render(container, mode, title) {
    if (!label(mode)) return;
    const block = element("section", "");
    block.className = "career-intake";
    block.append(element("h2", label(mode)));
    container.append(block);
    if (mode === "profile") {
      block.append(element("p", en ? "This role is not accepting applications." : "현재 지원을 받지 않습니다."));
      return;
    }
    const pool = mode === "pool";
    const consent = en
      ? "I agree that Netmelon may retain my name, email, role and experience summary for six months from receipt to consider me for future openings and contact me."
      : "네트멜론이 향후 채용 검토와 연락을 위해 이름, 이메일, 희망 직무, 경력 요약을 접수일부터 6개월간 보관·이용하는 데 동의합니다.";
    const subject = (pool ? (en ? "[Talent pool] " : "[인재풀 등록] ") : (en ? "[Application] " : "[채용지원] ")) + title;
    const body = pool ? consent + "\r\n\r\n" + (en ? "Name: \r\nExperience: " : "이름: \r\n경력 요약: ") : "";
    const url = "mailto:" + mailbox + "?subject=" + encodeURIComponent(subject) + (body ? "&body=" + encodeURIComponent(body) : "");
    const action = element("a", pool ? (en ? "Write registration email" : "등록 메일 작성") : (en ? "Apply by email" : "이메일로 지원하기"));
    action.className = "apply-button";
    if (pool) {
      block.append(element("p", en
        ? "This is not an application. We may contact you when this role opens. Consent is optional but required to join. Email us to withdraw."
        : "현재 채용 중인 직무가 아닙니다. 채용이 시작되면 등록 정보를 검토해 연락드릴 수 있습니다. 동의를 거부하면 등록할 수 없으며 이메일로 언제든 철회할 수 있습니다."));
      const field = element("label", "");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.autocomplete = "off";
      field.append(checkbox, element("span", consent));
      block.append(field);
      const sync = () => {
        if (checkbox.checked) action.href = url;
        else action.removeAttribute("href");
        action.setAttribute("aria-disabled", String(!checkbox.checked));
      };
      checkbox.addEventListener("change", sync);
      sync();
    } else {
      block.append(element("p", en
        ? "Email your résumé or profile link. We review applications as they arrive and close the opening once filled. We will email you about next steps and the outcome."
        : "지원서는 접수 순서대로 검토하며 채용이 확정되면 모집을 마감합니다. 전형 일정과 결과는 이메일로 개별 안내합니다."));
      action.href = url;
    }
    block.append(action, element("p", en
      ? "Send the draft in your email app. If it does not open, email " + mailbox + " with the subject “" + subject + "”." + (pool ? " Include your name, experience summary and the consent statement above." : "")
      : "메일 앱에서 전송해야 합니다. 앱이 열리지 않으면 " + mailbox + "으로 ‘" + subject + "’ 제목의 메일을 보내 주세요." + (pool ? " 동의 문구와 이름, 경력 요약을 함께 적어 주세요." : "")));
    const privacy = element("a", en ? "Privacy policy" : "개인정보처리방침");
    privacy.href = en ? "/en/company-privacy" : "/company-privacy";
    block.append(privacy);
  }
  window.CompanyCareerIntake = { label, render, summary };
})();
