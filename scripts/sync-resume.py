"""Copy resume content and PDFs from the resume builder into the site.

The resume folder's content.py is the single source of truth for resume text, so
the PDFs and the website never drift apart. Run after editing content.py and
rebuilding the PDFs there:

    python scripts/sync-resume.py                      # default resume folder
    python scripts/sync-resume.py "D:/path/to/resume"  # another location

Writes src/content/resume.json and copies output/pdf/*.pdf to public/resume/.
"""
from __future__ import annotations

import base64
import importlib.util
import json
import shutil
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
DEFAULT_RESUME = Path("F:/Work & Business/documents/resume")


def load_content(resume_dir: Path):
    spec = importlib.util.spec_from_file_location("resume_content", resume_dir / "content.py")
    if spec is None or spec.loader is None:
        raise SystemExit(f"content.py not found in {resume_dir}")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def public_contact(contact: dict) -> dict:
    """Contact data safe to ship in the site's HTML and JS bundles.

    The phone number is left out (the site never shows it) and the email address is
    stored reversed and base64-encoded, so no plain address reaches the build for
    scrapers to match. src/lib/email.ts decodes it in the browser.
    """
    public = {k: v for k, v in contact.items() if k not in ("phone", "email")}
    public["emailCode"] = base64.b64encode(contact["email"][::-1].encode("ascii")).decode("ascii")
    return public


def entries(rows):
    return [dict(zip(("title", "company", "type", "date", "scope"), row)) for row in rows]


def main() -> None:
    resume_dir = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_RESUME
    c = load_content(resume_dir)

    data: dict = {"contact": public_contact(c.CONTACT), "name": c.NAME, "locales": {}}
    for lang in ("en", "fa"):
        data["locales"][lang] = {
            "location": c.META[lang]["location"],
            "education": [dict(zip(("degree", "school", "date"), row)) for row in c.EDU[lang]],
            "languages": c.LANGS[lang],
            "earlier": c.EARLIER[lang],
            "variants": {
                key: {
                    "title": v[lang]["title"],
                    "tagline": v[lang]["tagline"],
                    "summary": v[lang]["summary"],
                    "skills": [{"group": g, "items": items} for g, items in v[lang]["skills"]],
                    "experience": entries(v[lang]["experience"]),
                    "projects": v[lang]["projects"],
                }
                for key, v in c.VARIANTS.items()
            },
        }

    out = SITE / "src" / "content" / "resume.json"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("wrote", out.relative_to(SITE))

    pdf_dest = SITE / "public" / "resume"
    pdf_dest.mkdir(parents=True, exist_ok=True)
    for pdf in sorted((resume_dir / "output" / "pdf").glob("*.pdf")):
        shutil.copy2(pdf, pdf_dest / pdf.name)
        print("copied", pdf.name)


if __name__ == "__main__":
    main()
