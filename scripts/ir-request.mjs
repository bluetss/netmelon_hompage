// A single contact panel for the Korean and English company pages.
export const irLead = {
  ko: '이메일 주소를 남겨 주시면 대표가 직접 연락드립니다.',
  en: 'Leave your email address and our CEO will contact you directly.',
};

export function irRequest(locale) {
  const en = locale === 'en';
  const email = en ? 'Email' : '이메일 주소';
  const privacy = en ? '/en/company-privacy' : '/company-privacy?lang=ko';
  const consent = en
    ? 'By submitting, you agree we can use your email address and any replies to handle your inquiry.'
    : '문의 시 이메일 주소와 회신 내용을 답변에 사용하는 데 동의합니다.';

  return `<article class="ir-slide ir-request-slide" id="ir-request">
        <div class="ir-slide-inner ir-request-panel">
          <h1 class="ir-title" id="ir-title">${en ? 'Investor inquiries' : '투자 문의'}</h1>
          <p class="ir-subtitle">${irLead[locale]}</p>
          <form id="ir-request-form" aria-labelledby="ir-title" method="post" novalidate>
            <div class="ir-form-grid">
              <div class="ir-entry">
                <label class="ir-field">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true" focusable="false">
                    <rect x="2.5" y="4.5" width="19" height="15" rx="3.5"/>
                    <path d="m3.5 6.5 7.2 5.4a2.2 2.2 0 0 0 2.6 0l7.2-5.4"/>
                  </svg>
                  <input type="email" name="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="200" aria-label="${email}" placeholder="${email}" required>
                </label>
                <input type="text" name="website" tabindex="-1" autocomplete="off" hidden aria-hidden="true">
                <button type="submit" name="consent" value="agree" aria-describedby="ir-consent" disabled class="button primary"><span class="ir-submit-label">${en ? 'Contact us' : '문의하기'}</span></button>
              </div>
              <p class="ir-consent" id="ir-consent">${consent} <a target="_blank" rel="noopener" href="${privacy}">${en ? 'Privacy Policy' : '개인정보처리방침'}</a></p>
            </div>
            <p class="ir-status" id="ir-request-status" role="status" tabindex="-1" aria-live="polite"></p>
          </form>
        </div>
      </article>`;
}
