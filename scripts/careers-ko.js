(() => {
      const FIREBASE_APP_MODULE_URL = "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
      const FIREBASE_FIRESTORE_MODULE_URL = "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore-lite.js";

      let firebaseModulesPromise = null;

      const loadFirebaseModules = () => {
        if (!firebaseModulesPromise) {
          firebaseModulesPromise = Promise.all([
            import(FIREBASE_APP_MODULE_URL),
            import(FIREBASE_FIRESTORE_MODULE_URL),
          ])
            .then(([appMod, firestoreMod]) => ({ appMod, firestoreMod }))
            .catch((error) => {
              console.warn("[careers] Firebase SDK load failed; fallback JSON will be used.", error);
              return null;
            });
        }
        return firebaseModulesPromise;
      };

      const DEFAULT_FIREBASE_CONFIG = {
        apiKey: "AIzaSyAAa3pAOZ9nBMqGR-JLEdGUj3NBIT3Z9do",
        authDomain: "naepopquiz.firebaseapp.com",
        projectId: "naepopquiz",
        appId: "1:204464087208:web:88015d36bbe3406e51229d",
        messagingSenderId: "204464087208",
      };

      const CAREERS_COLLECTION = "careers_jobs";
      const careersReadyContent = document.querySelectorAll("[data-careers-ready]");
      const listView = document.getElementById("list-view");
      const detailView = document.getElementById("detail-view");
      const heroTagline = document.getElementById("hero-tagline");
      const heroHeadline = document.getElementById("hero-headline");
      const heroIntro = document.getElementById("hero-intro");
      const searchInput = document.getElementById("search-input");
      const teamFilter = document.getElementById("team-filter");
      const typeFilter = document.getElementById("type-filter");
      const jobCount = document.getElementById("job-count");
      const jobList = document.getElementById("job-list");
      const emptyState = document.getElementById("empty-state");
      const traitsList = document.getElementById("traits-list");
      const compensationList = document.getElementById("compensation-list");
      const technologySection = document.getElementById("technology-section");
      const technologyGrid = document.getElementById("technology-grid");

      const detailNotFound = document.getElementById("detail-not-found");
      const detailLayout = document.getElementById("detail-layout");
      const detailUpdated = document.getElementById("detail-updated");
      const detailTitle = document.getElementById("detail-title");
      const detailMeta = document.getElementById("detail-meta");
      const detailMission = document.getElementById("detail-mission");
      const detailTechStackSection = document.getElementById("detail-tech-stack-section");
      const detailTechStack = document.getElementById("detail-tech-stack");
      const detailToolStackSection = document.getElementById("detail-tool-stack-section");
      const detailToolStack = document.getElementById("detail-tool-stack");
      const detailExperienceTagsSection = document.getElementById("detail-experience-tags-section");
      const detailExperienceTags = document.getElementById("detail-experience-tags");
      const detailTechnicalChallengesSection = document.getElementById("detail-technical-challenges-section");
      const detailTechnicalChallenges = document.getElementById("detail-technical-challenges");
      const detailResponsibilities = document.getElementById("detail-responsibilities");
      const detailRequirements = document.getElementById("detail-requirements");
      const detailPreferred = document.getElementById("detail-preferred");
      const detailKpi = document.getElementById("detail-kpi");
      const detailMaterials = document.getElementById("detail-materials");
      const detailProcess = document.getElementById("detail-process");
      const detailSideInfo = document.getElementById("detail-side-info");

      const applyDesktop = document.getElementById("apply-button-desktop");
      const applyMobile = document.getElementById("apply-button-mobile");
      const mobileApplyWrap = document.getElementById("mobile-apply-wrap");

      const params = new URLSearchParams(window.location.search);
      const jobId = params.get("job_id");
      const problemId = params.get("problem_id");
      const previewAllowed = ["company-dev.netmelonai.com", "app-dev.naepopquiz.com", "npq-company-dev.web.app", "localhost", "127.0.0.1"].includes(window.location.hostname) || /^npq-company-dev--[a-z0-9-]+\.web\.app$/.test(window.location.hostname);

      const completeDataLoad = (hasData = true) => {
        document.getElementById("careers-skeleton")?.remove();
        listView.setAttribute("aria-busy", "false");
        careersReadyContent.forEach((element) => { element.hidden = !hasData; element.inert = !hasData; });
      };

      const isValidLink = (value) => /^https?:\/\//i.test(value) || /^mailto:/i.test(value);
      const mappedPrimaryProblemIds = (job) => (Array.isArray(job?.technicalChallenges) ? job.technicalChallenges : [])
        .map((item) => String(item || "").trim().match(/^Primary\s*·\s*([a-z0-9]+(?:-[a-z0-9]+)*)\b/)?.[1] || "")
        .filter(Boolean);

      const DEFAULT_TECHNOLOGY = [
        {
          category: "Mobile App",
          description: "내팝퀴즈 앱과 쉐도잉 훈련 경험을 구현합니다.",
          items: ["Flutter", "Dart", "Swift", "Kotlin"],
          order: 1,
        },
        {
          category: "Web Studio",
          description: "콘텐츠 제작과 운영을 위한 내부 웹 도구를 관리합니다.",
          items: ["React", "TypeScript", "Vite", "Firebase"],
          order: 2,
        },
        {
          category: "Backend",
          description: "콘텐츠 생성, 퀴즈 생성, 인증 연동, API 요청 처리를 담당합니다.",
          items: ["Python", "Flask", "REST API"],
          order: 3,
        },
        {
          category: "Data",
          description: "단어, 뜻, 문장, 대화, 사용자 학습 데이터를 구조화합니다.",
          items: ["PostgreSQL", "Cloud SQL", "Firestore"],
          order: 4,
        },
        {
          category: "Cloud & Storage",
          description: "앱과 콘텐츠 운영에 필요한 클라우드, 저장소, 배포 흐름을 관리합니다.",
          items: ["Google Cloud Run", "Firebase Storage", "Docker"],
          order: 5,
        },
        {
          category: "AI & Content",
          description: "고품질 대화 콘텐츠 생성과 검수 흐름을 제품에 연결합니다.",
          items: ["OpenAI API", "LLM", "Google ML Kit"],
          order: 6,
        },
        {
          category: "Quality & Operations",
          description: "앱 안정성, 배포, 오류 추적, 협업 흐름을 관리합니다.",
          items: ["Firebase Crashlytics", "Firebase Analytics", "GitHub", "Figma"],
          order: 7,
        },
      ];

      const renderListItems = (el, items) => {
        el.innerHTML = "";
        items.forEach((item) => {
          const li = document.createElement("li");
          li.textContent = item;
          el.appendChild(li);
        });
      };

      const updateMeta = (selector, value) => {
        const el = document.querySelector(selector);
        const text = String(value || "").trim();
        if (!el || !text) return;
        el.setAttribute("content", text);
      };

      const readBuildTimeCompanySource = () => {
        try {
          const el = document.getElementById("company-source-careers-data");
          const data = JSON.parse(el?.textContent || "{}");
          return {
            recruitingOneLiner: String(data?.recruitingOneLiner || "").trim(),
          };
        } catch (error) {
          console.warn("[careers] build-time company source is unavailable.", error);
          return null;
        }
      };

      const markdownToHtml = (text) => text.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");

      const normalizeList = (value) => {
        if (Array.isArray(value)) {
          return value.map((item) => String(item ?? "").trim()).filter((item) => item.length > 0);
        }
        if (typeof value === "string") {
          return value
            .split(/[\n,]/)
            .map((item) => item.trim())
            .filter((item) => item.length > 0);
        }
        return [];
      };

      const resolveTechStack = (job) => {
        const techStack = normalizeList(job?.techStack);
        return techStack.length > 0 ? techStack : normalizeList(job?.requiredStack);
      };

      const resolveToolStack = (job) => {
        const toolStack = normalizeList(job?.toolStack);
        return toolStack.length > 0 ? toolStack : normalizeList(job?.preferredStack);
      };

      const normalizeTechStackGroups = (value) => {
        const raw = Array.isArray(value) ? value : [];
        return raw
          .map((item, index) => {
            const category = String(item?.category || "").trim();
            const description = String(item?.description || "").trim();
            const items = normalizeList(item?.items);
            const order = Number.isFinite(Number(item?.order)) ? Number(item.order) : index + 1;
            if (!category || items.length === 0) return null;
            return { category, description, items, order };
          })
          .filter(Boolean)
          .sort((a, b) => a.order - b.order)
          .map((item, index) => ({ ...item, order: index + 1 }));
      };

      const normalizeCommonTechnology = (commonRaw) => {
        const raw = commonRaw && typeof commonRaw === "object" ? commonRaw : {};
        const technology = normalizeTechStackGroups(raw.technology);
        if (technology.length > 0) return technology;

        const platformStack = normalizeList(raw.platformStack);
        const collaborationTools = normalizeList(raw.collaborationTools);
        const domainTechnology = normalizeTechStackGroups(raw.domainTechnology);
        const converted = [
          platformStack.length > 0
            ? {
                category: "Company Platform",
                description: "포지션과 관계없이 공통으로 쓰는 플랫폼/인프라 기술입니다.",
                items: platformStack,
                order: 1,
              }
            : null,
          collaborationTools.length > 0
            ? {
                category: "Development Tools",
                description: "협업, 디자인, 배포, 운영에 사용하는 도구입니다.",
                items: collaborationTools,
                order: 2,
              }
            : null,
          ...domainTechnology.map((group, index) => ({ ...group, order: index + 3 })),
        ].filter(Boolean);
        return normalizeTechStackGroups(converted).length > 0 ? normalizeTechStackGroups(converted) : DEFAULT_TECHNOLOGY;
      };

      const createTechTag = (label, className = "tech-tag") => {
        const span = document.createElement("span");
        span.className = className;
        span.textContent = label;
        return span;
      };

      const renderTagList = (el, items, className = "tech-tag") => {
        if (!el) return;
        el.innerHTML = "";
        normalizeList(items).forEach((item) => {
          el.appendChild(createTechTag(item, className));
        });
      };

      const renderTechnologyGroups = (groups) => {
        const normalized = normalizeTechStackGroups(groups);
        if (!technologySection || !technologyGrid) return;

        technologyGrid.innerHTML = "";

        if (normalized.length === 0) {
          technologySection.hidden = true;
          return;
        }

        normalized.forEach((group) => {
          const card = document.createElement("article");
          card.className = "technology-card";

          const title = document.createElement("h3");
          title.dataset.companyComponent = 'item-title';
          title.textContent = group.category;
          card.appendChild(title);

          if (group.description) {
            const description = document.createElement("p");
            description.textContent = group.description;
            card.appendChild(description);
          }

          const tags = document.createElement("div");
          tags.className = "tech-tag-list";
          renderTagList(tags, group.items);
          card.appendChild(tags);

          technologyGrid.appendChild(card);
        });

        technologySection.hidden = false;
      };

      const normalizeDate = (value) => {
        if (!value) return null;
        if (value instanceof Date) return value;

        if (typeof value === "object") {
          if (typeof value.toDate === "function") {
            try {
              const date = value.toDate();
              if (!Number.isNaN(date.getTime())) return date;
            } catch {
              // ignore
            }
          }

          const seconds =
            typeof value.seconds === "number"
              ? value.seconds
              : typeof value._seconds === "number"
                ? value._seconds
                : null;
          const nanos =
            typeof value.nanoseconds === "number"
              ? value.nanoseconds
              : typeof value._nanoseconds === "number"
                ? value._nanoseconds
                : 0;

          if (seconds !== null) {
            return new Date(seconds * 1000 + Math.floor(nanos / 1000000));
          }
        }

        if (typeof value === "string" || typeof value === "number") {
          const date = new Date(value);
          if (!Number.isNaN(date.getTime())) return date;
        }

        return null;
      };

      const toDateLabel = (value) => {
        if (!value) return "-";
        return value.toLocaleDateString("ko-KR", {
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        });
      };

      const formatHiringPeriod = (job) => {
        const periodType = String(job.hiringPeriodType ?? "until_filled").trim().toLowerCase();
        const start = String(job.hiringStartDate ?? "").trim();
        const end = String(job.hiringEndDate ?? "").trim();
        if (periodType !== "fixed_term") return "채용 시까지";
        if (start && end) return `${start} ~ ${end}`;
        if (start || end) return `${start || "-"} ~ ${end || "-"}`;
        return "기간 지정";
      };

      const fallbackApplyUrl = (job) => {
        const direct = String(job.applyUrl ?? "").trim();
        if (isValidLink(direct)) return direct;
        return `mailto:netmelon@netmelonai.com?subject=${encodeURIComponent(`[채용지원] ${job.title}`)}`;
      };

      const hasConfig = (config) => {
        if (!config || typeof config !== "object") return false;
        return ["apiKey", "authDomain", "projectId", "appId", "messagingSenderId"].every(
          (key) => typeof config[key] === "string" && config[key].trim().length > 0,
        );
      };

      const resolveFirebaseConfig = () => {
        const override =
          window.__NPQ_CAREERS_FIREBASE_CONFIG__ ||
          window.CompanySourceConfig?.careersFirebaseConfig;
        if (hasConfig(override)) return override;
        return DEFAULT_FIREBASE_CONFIG;
      };

      const fetchLocalData = async () => {
        const response = await fetch("data/careers.ko.json", { cache: "no-store" });
        if (!response.ok) {
          throw new Error("채용 데이터 로드 실패");
        }
        return response.json();
      };

      const fetchJobsFromFirestore = async () => {
        const config = resolveFirebaseConfig();
        if (!hasConfig(config)) return null;

        const modules = await loadFirebaseModules();
        if (!modules) return null;

        const { appMod, firestoreMod } = modules;
        const { getApp, getApps, initializeApp } = appMod;
        const { collection, doc, getDoc, getDocs, getFirestore, query, where } = firestoreMod;

        try {
          const app = getApps().length > 0 ? getApp() : initializeApp(config);
          const firestore = getFirestore(app);

          const jobsQuery = query(collection(firestore, CAREERS_COLLECTION), where("status", "==", "open"));
          const snap = await getDocs(jobsQuery);

          const jobs = snap.docs
            .map((jobDoc) => {
              const raw = jobDoc.data() || {};
              const title = String(raw.title ?? "").trim();
              const team = String(raw.team ?? "").trim();
              if (!title || !team) return null;

              const updatedAt = normalizeDate(raw.updatedAt);
              const applyUrl = String(raw.applyUrl ?? "").trim();
              const requiredStack = normalizeList(raw.requiredStack);
              const preferredStack = normalizeList(raw.preferredStack);
              const legacyTechStack = normalizeList(raw.techStack);
              const legacyToolStack = normalizeList(raw.toolStack);

              return {
                id: String(raw.id ?? raw.slug ?? jobDoc.id).trim() || jobDoc.id,
                slug: String(raw.slug ?? "").trim(),
                title,
                team,
                mission: String(raw.mission ?? "").trim(),
                responsibilities: normalizeList(raw.responsibilities),
                requirements: normalizeList(raw.requirements),
                preferred: normalizeList(raw.preferred),
                kpi: normalizeList(raw.kpi),
                requiredStack,
                preferredStack,
                techStack: legacyTechStack.length > 0 ? legacyTechStack : requiredStack,
                toolStack: legacyToolStack.length > 0 ? legacyToolStack : preferredStack,
                primaryDomain: String(raw.primaryDomain ?? "").trim(),
                experienceTags: normalizeList(raw.experienceTags),
                technicalChallenges: normalizeList(raw.technicalChallenges),
                employmentType: String(raw.employmentType ?? "정규직").trim() || "정규직",
                location: String(raw.location ?? "Seoul, KR").trim() || "Seoul, KR",
                workMode: String(raw.workMode ?? "하이브리드").trim() || "하이브리드",
                seniority: String(raw.seniority ?? "미들").trim() || "미들",
                experienceBand: String(raw.experienceBand ?? "3-5년").trim() || "3-5년",
                hiringPeriodType: String(raw.hiringPeriodType ?? "until_filled").trim().toLowerCase() === "fixed_term" ? "fixed_term" : "until_filled",
                hiringStartDate: String(raw.hiringStartDate ?? "").trim(),
                hiringEndDate: String(raw.hiringEndDate ?? "").trim(),
                priority: String(raw.priority ?? "High").trim() || "High",
                applyUrl: isValidLink(applyUrl) ? applyUrl : "",
                updatedAt,
              };
            })
            .filter(Boolean);

          jobs.sort((a, b) => {
            const aTime = a.updatedAt ? a.updatedAt.getTime() : 0;
            const bTime = b.updatedAt ? b.updatedAt.getTime() : 0;
            if (aTime !== bTime) return bTime - aTime;
            return a.title.localeCompare(b.title, "ko");
          });

          let updatedDate = "";
          if (jobs.length > 0) {
            const newest = jobs[0].updatedAt;
            updatedDate = newest ? toDateLabel(newest) : "";
          }

          let common = null;
          try {
            const commonSnap = await getDoc(doc(firestore, "careers_meta", "common_ko"));
            if (commonSnap.exists()) {
              const commonRaw = commonSnap.data() || {};
              const materials = normalizeList(commonRaw.materials);
              const process = normalizeList(commonRaw.process);
              const values = normalizeList(commonRaw.values);
              const technology = normalizeCommonTechnology(commonRaw);
              common = {
                materials,
                process,
                values,
                technology,
              };
            }
          } catch (commonError) {
            console.warn("[careers] common meta load failed; fallback common data will be used.", commonError);
          }

          return { jobs, updatedDate, common };
        } catch (error) {
          console.warn("[careers] Firestore load failed; fallback JSON will be used.", error);
          return null;
        }
      };

      const selectListedJobs = (fallbackJobs, publicJobs) => {
        const previewJobs = previewAllowed ? fallbackJobs.filter(job => String(job.status || 'open').toLowerCase() === 'closed') : [];
        const previewIds = new Set(previewJobs.flatMap(job => [String(job.id || ''),String(job.slug || '')]).filter(Boolean));
        return [...previewJobs,...publicJobs.filter(job => !previewIds.has(String(job.id || '')) && !previewIds.has(String(job.slug || '')))];
      };

      const fetchData = async () => {
        const firestoreResult = Promise.race([
          fetchJobsFromFirestore(),
          new Promise((resolve) => {
            window.setTimeout(() => {
              console.warn("[careers] Firestore load timed out; fallback JSON will be used.");
              resolve(null);
            }, 3000);
          }),
        ]);
        const fallback = await fetchLocalData();
        const fallbackJobs = Array.isArray(fallback.jobs) ? fallback.jobs : [];
        const publicFallbackJobs = fallbackJobs.filter(job => String(job.status || 'open').toLowerCase() !== 'closed');
        const withPreviewJobs = publicJobs => selectListedJobs(fallbackJobs,publicJobs);
        const companySource = readBuildTimeCompanySource();
        const fromFirestore = await firestoreResult;

        const fallbackCommon = fallback.common || {};
        const commonFromFirestore = fromFirestore?.common || {};
        const fallbackTechnology = normalizeCommonTechnology(fallbackCommon);
        const firestoreTechnology = normalizeCommonTechnology(commonFromFirestore);
        const hasFirestoreCommon = fromFirestore?.common && Object.keys(fromFirestore.common).length > 0;
        const nextData = fromFirestore
          ? {
              ...fallback,
              jobs: withPreviewJobs(fromFirestore.jobs),
              updatedDate: fromFirestore.updatedDate || fallback.updatedDate,
              common: {
                materials: (commonFromFirestore.materials || []).length > 0
                  ? commonFromFirestore.materials
                  : (fallbackCommon.materials || []),
                process: (commonFromFirestore.process || []).length > 0
                  ? commonFromFirestore.process
                  : (fallbackCommon.process || []),
                values: (commonFromFirestore.values || []).length > 0
                  ? commonFromFirestore.values
                  : (fallbackCommon.values || []),
                technology: hasFirestoreCommon ? firestoreTechnology : fallbackTechnology,
              },
            }
          : {
              ...fallback,
              jobs: withPreviewJobs(publicFallbackJobs),
              common: {
                ...fallbackCommon,
                technology: fallbackTechnology,
              },
            };

        if (companySource?.recruitingOneLiner) {
          nextData.headline = companySource.recruitingOneLiner;
        }

        return nextData;
      };

      const createMetaChip = (label, className) => {
        const span = document.createElement("span");
        span.className = className ? `meta-chip ${className}` : "meta-chip";
        span.textContent = label;
        return span;
      };

      const createJobRow = (job) => {
        const link = document.createElement("a");
        link.className = "job-row company-content-row";
        link.dataset.companyComponent = "content-item";
        link.href = `careers.html?job_id=${encodeURIComponent(job.id)}`;
        link.setAttribute("aria-label", `${job.title} 상세 보기`);

        const left = document.createElement("div");
        left.className = "job-main company-row-main";

        const title = document.createElement("h2");
        title.dataset.companyComponent = 'item-title';
        title.className = "job-title company-row-title";
        title.textContent = job.title;

        const mission = document.createElement("p");
        mission.className = "job-mission company-row-description";
        mission.textContent = job.mission;

        left.appendChild(title);
        left.appendChild(mission);

        const previewTags = [
          ...resolveTechStack(job).slice(0, 4).map((tag) => ({ label: tag, className: "job-tech-tag" })),
          ...resolveToolStack(job).slice(0, 2).map((tag) => ({ label: tag, className: "job-tech-tag job-tool-tag" })),
          ...normalizeList(job.experienceTags).slice(0, 2).map((tag) => ({ label: tag, className: "job-tech-tag job-experience-tag" })),
        ].slice(0, 7);
        if (previewTags.length > 0) {
          const tags = document.createElement("div");
          tags.className = "job-tech-tags";
          previewTags.forEach((tag) => tags.appendChild(createTechTag(tag.label, tag.className)));
          left.appendChild(tags);
        }

        const right = document.createElement("div");
        right.className = "job-side company-row-meta";
        right.appendChild(createMetaChip(job.team, "team"));
        right.appendChild(createMetaChip(job.employmentType));

        const arrow = document.createElement("span");
        arrow.className = "job-arrow";
        arrow.textContent = "→";
        right.appendChild(arrow);

        link.appendChild(left);
        link.appendChild(right);
        return link;
      };

      const setDetailSection = (el, items) => {
        el.innerHTML = "";
        (items || []).forEach((item) => {
          const li = document.createElement("li");
          li.textContent = item;
          el.appendChild(li);
        });
      };

      const setOptionalDetailListSection = (sectionEl, listEl, items) => {
        const normalized = normalizeList(items);
        if (!sectionEl || !listEl) return;
        if (normalized.length === 0) {
          sectionEl.hidden = true;
          listEl.innerHTML = "";
          return;
        }
        setDetailSection(listEl, normalized);
        sectionEl.hidden = false;
      };

      const setOptionalDetailTagSection = (sectionEl, tagEl, items) => {
        const normalized = normalizeList(items);
        if (!sectionEl || !tagEl) return;
        if (normalized.length === 0) {
          sectionEl.hidden = true;
          tagEl.innerHTML = "";
          return;
        }
        renderTagList(tagEl, normalized);
        sectionEl.hidden = false;
      };

      const renderDetail = (data, job) => {
        completeDataLoad();
        listView.hidden = true;
        detailView.hidden = false;
        applyDesktop.hidden = true;
        applyDesktop.removeAttribute("href");
        applyMobile.removeAttribute("href");

        if (!job) {
          detailNotFound.hidden = false;
          detailLayout.hidden = true;
          mobileApplyWrap.hidden = true;
          applyDesktop.hidden = true;
          document.title = "네트멜론 채용";
          return;
        }

        detailNotFound.hidden = true;
        detailLayout.hidden = false;
        const acceptingApplications = String(job.status || "open").toLowerCase() !== "closed";
        applyDesktop.hidden = !acceptingApplications;
        mobileApplyWrap.hidden = !acceptingApplications;

        document.title = job.title;

        detailUpdated.textContent = `업데이트: ${data.updatedDate || "-"}`;
        detailTitle.textContent = job.title;

        detailMeta.innerHTML = "";
        detailMeta.appendChild(createMetaChip(job.team, "team"));

        detailMission.textContent = job.mission;

        setOptionalDetailTagSection(detailTechStackSection, detailTechStack, resolveTechStack(job));
        setOptionalDetailTagSection(detailToolStackSection, detailToolStack, resolveToolStack(job));
        setOptionalDetailTagSection(detailExperienceTagsSection, detailExperienceTags, job.experienceTags);
        setOptionalDetailListSection(detailTechnicalChallengesSection, detailTechnicalChallenges, job.technicalChallenges);

        setDetailSection(detailResponsibilities, job.responsibilities);
        setDetailSection(detailRequirements, job.requirements);
        setDetailSection(detailPreferred, job.preferred);
        setDetailSection(detailKpi, job.kpi);
        setDetailSection(detailMaterials, data.common.materials || []);
        setDetailSection(detailProcess, data.common.process || []);

        detailSideInfo.innerHTML = "";
        [
          ...(!acceptingApplications ? ["현재 지원을 받지 않습니다."] : []),
          `직군: ${job.team}`,
          `고용형태: ${job.employmentType}`,
          `근무지: ${job.location || "-"}`,
          `근무방식: ${job.workMode || "-"}`,
          `레벨: ${job.seniority || "-"}`,
          `경력구간: ${job.experienceBand || "-"}`,
          `공고기간: ${formatHiringPeriod(job)}`,
          `우선순위: ${job.priority}`,
          ...(resolveTechStack(job).length > 0
            ? [`관련기술: ${resolveTechStack(job).slice(0, 6).join(", ")}`]
            : []),
          ...(resolveToolStack(job).length > 0
            ? [`개발/협업 도구: ${resolveToolStack(job).slice(0, 6).join(", ")}`]
            : []),
        ].forEach((item) => {
          const li = document.createElement("li");
          li.textContent = item;
          detailSideInfo.appendChild(li);
        });

        if (acceptingApplications) {
          const targetUrl = fallbackApplyUrl(job);
          applyDesktop.href = targetUrl;
          applyMobile.href = targetUrl;
        }
      };

      const renderListHero = (data) => {
        heroTagline.textContent = data.tagline || "";
        heroHeadline.textContent = data.headline || "";
        heroIntro.innerHTML = (data.intro || []).map(markdownToHtml).join(" ");
        heroTagline.hidden = !data.tagline;
        heroHeadline.hidden = !data.headline;
        heroIntro.hidden = !(data.intro && data.intro.length);
      };

      const renderList = (data) => {
        completeDataLoad();
        listView.hidden = false;
        detailView.hidden = true;
        document.title = "네트멜론 채용";

        renderListHero(data);

        if (data.headline) {
          updateMeta('meta[name="description"]', data.headline);
          updateMeta('meta[property="og:description"]', data.headline);
        }

        renderListItems(traitsList, data.traits || []);
        renderListItems(compensationList, data.compensation || []);
        renderTechnologyGroups(data.common?.technology || DEFAULT_TECHNOLOGY);
        const scopedJobs = problemId
          ? (data.jobs || []).filter((job) => mappedPrimaryProblemIds(job).includes(problemId))
          : (data.jobs || []);
        const teams = [...new Set(scopedJobs.map((job) => job.team))];
        const types = [...new Set(scopedJobs.map((job) => job.employmentType))];

        teamFilter.innerHTML = '<option value="">모든 직군</option>';
        teams.forEach((team) => {
          const option = document.createElement("option");
          option.value = team;
          option.textContent = team;
          teamFilter.appendChild(option);
        });

        typeFilter.innerHTML = '<option value="">모든 고용형태</option>';
        types.forEach((type) => {
          const option = document.createElement("option");
          option.value = type;
          option.textContent = type;
          typeFilter.appendChild(option);
        });

        const runFilter = () => {
          const queryText = searchInput.value.trim().toLowerCase();
          const team = teamFilter.value;
          const type = typeFilter.value;

          const filtered = scopedJobs.filter((job) => {
            const queryHit = !queryText || [
              job.title,
              job.mission,
              job.team,
              ...(job.kpi || []),
              ...resolveTechStack(job),
              ...resolveToolStack(job),
              ...(job.technicalChallenges || []),
            ].join(" ").toLowerCase().includes(queryText);
            const teamHit = !team || job.team === team;
            const typeHit = !type || job.employmentType === type;
            return queryHit && teamHit && typeHit;
          });

          jobList.innerHTML = "";
          filtered.forEach((job) => {
            jobList.appendChild(createJobRow(job));
          });

          jobCount.textContent = String(filtered.length);
          emptyState.hidden = filtered.length !== 0;
        };

        searchInput.addEventListener("input", runFilter);
        teamFilter.addEventListener("change", runFilter);
        typeFilter.addEventListener("change", runFilter);
        runFilter();
      };

      const renderError = () => {
        completeDataLoad(false);
        listView.hidden = false;
        detailView.hidden = true;
        heroTagline.hidden = true;
        heroHeadline.hidden = false;
        heroIntro.hidden = false;
        heroHeadline.textContent = "채용 정보를 불러오지 못했습니다.";
        heroIntro.textContent = "잠시 후 다시 시도해 주세요.";
        jobList.innerHTML = "";
        emptyState.hidden = false;
        emptyState.textContent = "채용 공고를 불러오지 못했습니다.";
        if (technologySection) technologySection.hidden = true;
      };

      // Use precisely the same renderer and public snapshot for the loading geometry.
      // The snapshot is masked/inert until the actual request resolves, not reported as live data.
      const layoutSeed = document.getElementById('careers-layout-seed');
      const skeleton = document.getElementById('careers-skeleton');
      if (layoutSeed && skeleton && !jobId) {
        const seed = JSON.parse(layoutSeed.textContent);
        renderListHero({...seed,headline:readBuildTimeCompanySource()?.recruitingOneLiner || seed.headline});
        const listed = selectListedJobs(seed.jobs || [], (seed.jobs || []).filter(job => String(job.status || 'open').toLowerCase() !== 'closed'));
        const jobs = problemId ? listed.filter(job => mappedPrimaryProblemIds(job).includes(problemId)) : listed;
        for (const job of jobs) {
          const row = createJobRow(job);
          row.removeAttribute('href'); row.removeAttribute('aria-label');
          row.classList.add('job-skeleton');
          skeleton.appendChild(row);
        }
      }
      fetchData()
        .then((data) => {
          if (jobId) {
            const job = (data.jobs || []).find((item) => item.id === jobId);
            renderDetail(data, job);
          } else {
            renderList(data);
          }
        })
        .catch((error) => {
          console.error("[careers] load failed", error);
          renderError();
        });
    })();
