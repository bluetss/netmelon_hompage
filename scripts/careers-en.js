(function () {
  "use strict";

  const listView = document.getElementById("list-view");
  const detailViews = Array.from(document.querySelectorAll("[data-english-job-detail]"));
  if (!listView || !detailViews.length) return;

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
    if (count) count.textContent = String(rows.filter((row) => !row.hidden).length);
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
