"""Check identity for the project, credential, and profile URLs used by the site."""
from concurrent.futures import ThreadPoolExecutor
from html import unescape
import json
from pathlib import Path
import re
import subprocess
import sys
from urllib.parse import unquote

root = Path(__file__).resolve().parents[1]
content = json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    'import { candidate, credentials, projects } from "./content/portfolio.ts";'
    'console.log(JSON.stringify({candidate, credentials, projects}));'
], cwd=root, text=True))

def compact(value):
    return re.sub(r"[^a-z0-9]+", "", unescape(value).lower())

def embedded_certificate(value, certificate_id):
    if isinstance(value, dict):
        item = value.get(certificate_id)
        if isinstance(item, dict) and "certificates" in item:
            return item
        for child in value.values():
            result = embedded_certificate(child, certificate_id)
            if result:
                return result
    elif isinstance(value, list):
        for child in value:
            result = embedded_certificate(child, certificate_id)
            if result:
                return result
    return None

def retrieve(url):
    result = subprocess.run(["curl", "-fsSL", "--max-time", "20", url], capture_output=True, text=True)
    return result.stdout if result.returncode == 0 else ""

def title_contains(marker):
    def check(html):
        title = re.search(r"<title[^>]*>(.*?)</title>", html, re.IGNORECASE | re.DOTALL)
        return title and compact(marker) in compact(title[1])
    return check

def check_certificate(html, url, title):
    raw = re.search(r'<script type="application/json" id="initialData">\s*(.*?)\s*</script>', html, re.DOTALL)
    if not raw:
        return False
    item = embedded_certificate(json.loads(unquote(raw[1])), url.rsplit("/", 1)[1])
    if not item or item.get("status") != "test_passed":
        return False
    holder = compact(item.get("hacker_name", ""))
    names = item.get("certificates", ())
    return "anirudh" in holder and "singh" in holder and any(compact(title) == compact(name) for name in names)

def audit(item):
    label, url, matches = item
    try:
        verified = bool(matches(retrieve(url)))
    except (ValueError, AttributeError):
        verified = False
    return label, verified, url

candidate = content["candidate"]
checks = [
    ("GitHub profile", candidate["github"], title_contains("Anirudh-2512")),
    ("LinkedIn profile", candidate["linkedin"], title_contains("Anirudh Singh")),
]
live_titles = ("Skill Intelligence Dashboard", "LexiChat AI", "Student Performance Analysis")
for project, marker in zip(content["projects"], live_titles, strict=True):
    checks.append((project["title"] + " live", project["live"], title_contains(marker)))
    repo = project["repo"]
    checks.append((project["title"] + " source", repo, title_contains(repo.split("github.com/")[1])))
for credential in content["credentials"]:
    url, title = credential["url"], credential["title"]
    if not url or url.startswith("/"):
        continue
    if "hackerrank.com" in url:
        checks.append((title, url, lambda html, u=url, t=title: check_certificate(html, u, t)))
    else:
        checks.append((title, url, lambda html: "was issued by IBM SkillsBuild to anirudh singh" in html))

with ThreadPoolExecutor(max_workers=7) as pool:
    results = list(pool.map(audit, checks))
for label, verified, url in results:
    print(f'{"Verified" if verified else "Unverified"} · {label} · {url}')
failures = [label for label, verified, _ in results if not verified and label != "LinkedIn profile"]
sys.exit(bool(failures))
