(function () {
  "use strict";

  const listView = document.getElementById("list-view");
  const detailViews = Array.from(document.querySelectorAll("[data-english-job-detail]"));
  if (!listView || !detailViews.length) return;

  const previewAllowed = ["company-dev.netmelonai.com", "app-dev.naepopquiz.com", "npq-company-dev.web.app", "localhost", "127.0.0.1"].includes(window.location.hostname) || /^npq-company-dev--[a-z0-9-]+\.web\.app$/.test(window.location.hostname);
  if (previewAllowed) {
    const intake = window.CompanyCareerIntake;
    for (const row of document.querySelectorAll(".job-row[data-intake]")) {
      const mode = row.dataset.intake;
      const id = new URL(row.href).searchParams.get("job_id");
      const view = detailViews.find(item => item.dataset.englishJobDetail === id);
      if (!view || !intake.label(mode)) continue;
      const chip = document.createElement("span");
      chip.className = "meta-chip";
      chip.textContent = intake.label(mode);
      row.querySelector(".job-side").prepend(chip);
      view.querySelector(".detail-side").replaceChildren();
      intake.render(view.querySelector(".detail-side"), mode, view.querySelector("h1").textContent);
    }
  }

  const renderRoute = () => {
    const requestedJobId = new URLSearchParams(window.location.search).get("job_id");
    const jobId = requestedJobId === "head-of-creator-ecosystem" ? "chief-marketing-officer" : requestedJobId;
    const problemId = new URLSearchParams(window.location.search).get("problem_id");
    const rows = Array.from(document.querySelectorAll(".job-row"));
    rows.forEach((row) => {
      row.hidden = Boolean(problemId) && !(row.dataset.primaryProblems || "").split(" ").includes(problemId);
      row.style.display = row.hidden ? "none" : "";
    });
    const count = document.getElementById("job-count");
    if (count) {
      const modes = rows.filter(row => !row.hidden).map(row => previewAllowed ? row.dataset.intake : null);
      count.textContent = window.CompanyCareerIntake.summary(modes);
    }
    const selected = detailViews.find((view) => view.dataset.englishJobDetail === jobId);
    listView.hidden = Boolean(selected);
    detailViews.forEach((view) => {
      view.hidden = view !== selected;
    });
    if (jobId && !selected) {
      window.history.replaceState(null, "", "careers.html");
      listView.hidden = false;
    }
    if (selected) {
      selected.querySelector("h1")?.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  };

  window.addEventListener("popstate", renderRoute);
  renderRoute();
})();
