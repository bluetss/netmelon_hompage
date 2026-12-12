"""Refresh the two public staging announcement snapshots through the managed route."""
import json
import os
from pathlib import Path
import subprocess

if os.environ.get("NPQ_OWNER_OPERATION_ENVIRONMENT") != "staging":
    raise SystemExit("Managed staging operation required")
root = Path(__file__).resolve().parents[1]
for locale in ("ko", "en"):
    snapshot = root / "data" / f"company-announcements.{locale}.json"
    if json.loads(snapshot.read_text()).get("source") == "company-website-editorial-preview":
        raise SystemExit("Publish or reconcile the website editorial candidate before replacing it with a CMS snapshot")
for locale in ("ko", "en"):
    environment = dict(os.environ)
    environment.update(
        COMPANY_PUBLIC_ANNOUNCEMENTS_URL="https://app-dev.naepopquiz.com/__api/company/public-announcements",
        COMPANY_ANNOUNCEMENTS_LOCALE=locale,
        COMPANY_ANNOUNCEMENTS_JSON_PATH=str(root / "data" / f"company-announcements.{locale}.json"),
    )
    subprocess.run(["node", "scripts/fetch-company-announcements.mjs"],
                   cwd=root, env=environment, check=True, timeout=40)
    payload = json.loads((root / "data" / f"company-announcements.{locale}.json").read_text())
    print(json.dumps({"locale": locale, "publishedCount": len(payload["announcements"])}))
