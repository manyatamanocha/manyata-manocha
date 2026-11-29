#!/usr/bin/env python3
"""Build the downloadable profile PDF from the live pages in final/.

All text comes from final/resume.html and final/project-*.html. The only
additions are the email, the portfolio link and the "Projects" label.
Run: python3 build_profile.py
"""
import pathlib
import re
import subprocess

HERE = pathlib.Path(__file__).resolve().parent
SITE = "https://manyata-manocha.vercel.app"
EMAIL = "manyata126@gmail.com"
OUT = HERE / "final" / "Manyata_Manocha_Profile.pdf"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
ORDER = ["pwc", "adhikaar", "vantage", "shravan", "hamsty", "teammates", "palmonas"]


def read(name):
    return (HERE / "final" / name).read_text()


def need(pattern, text, what):
    match = re.search(pattern, text, re.S)
    if not match:
        raise SystemExit(f"Not found: {what}")
    return match.group(1)


def resume():
    body = need(r"<main>(.*?)</main>", read("resume.html"), "resume body")
    body = re.sub(r'<a class="back".*?</a>', "", body, flags=re.S)
    contact = (f'<a href="mailto:{EMAIL}">{EMAIL}</a> | '
               f'<a href="{SITE}">{SITE[8:]}</a> | ')
    body, count = re.subn(r"(Bangalore, India \| )", r"\1" + contact, body, count=1)
    if count != 1:
        raise SystemExit("Not found: resume contact line")
    return f'<section class="cv">{body}</section>'


def block(html, cls):
    """Return the whole <div|figure|dl class="cls">, counting nested tags."""
    start = re.search(rf'<(div|figure|dl) class="{cls}[" ]', html)
    if not start:
        return ""
    tag, depth = start.group(1), 0
    for hit in re.finditer(rf"<(/?){tag}\b[^>]*>", html[start.start():]):
        depth += -1 if hit.group(1) else 1
        if depth == 0:
            return html[start.start():start.start() + hit.end()]
    raise SystemExit(f"Unclosed block: {cls}")


def project(slug):
    page = read(f"project-{slug}.html")
    case = need(r'<section class="case".*?>(.*?)</section>', page, slug)
    head = block(case, "case-head")
    links = []
    for url, label in re.findall(r'<a class="pill-link[^"]*" href="([^"]+)">([^<]+)<', head):
        url = url if url.startswith("http") else f"{SITE}/{url}"
        links.append(f'<p class="link"><b>{label}:</b> <a href="{url}">{url[8:]}</a></p>')
    head = head.replace(block(head, "case-links"), "".join(links))
    shot = block(case, "shot").replace(' loading="lazy"', "")
    if slug == "pwc":
        shot = ""  # repeats the 67% figure shown in the row below it
    return (f'<section class="case" id="{slug}">' + head + shot + block(case, "nums")
            + block(case, "blocks") + block(case, "meta") + "</section>")


CSS = """
@page { size: A4; margin: 14mm 15mm; }
* { box-sizing: border-box; margin: 0; padding: 0; }
body { font: 10pt/1.45 'IBM Plex Sans', Helvetica, sans-serif; color: #161616;
  -webkit-print-color-adjust: exact; print-color-adjust: exact; }
a { color: #161616; }
h1, h2, h3, .serif { font-family: 'Space Mono', Menlo, monospace; }
h1 { font-size: 22pt; }
h4 { break-after: avoid; }
.cv h2 { font-size: 11.5pt; margin: 8pt 0 3pt; padding-bottom: 2pt;
  border-bottom: 2px solid #161616; break-after: avoid; }
.cv h3 { font-size: 9.5pt; margin-top: 5pt; break-after: avoid; }
.cv h4 { font-size: 9.5pt; margin-top: 3pt; }
.cv { font-size: 9.2pt; line-height: 1.34; }
.cv ul, .blk ul { padding-left: 13pt; }
.cv li { break-inside: avoid; }
.case { break-before: page; }
.case-label { font-size: 9pt; color: #555; display: flex; gap: 8pt; }
.case-label span:first-child { color: #e46f3a; font-weight: 700; }
.case h3 { font-size: 20pt; margin: 2pt 0 4pt; }
.case-one { font-size: 11.5pt; margin-bottom: 5pt; }
.link { font-size: 9pt; }
.shot { margin: 9pt 0; border: 2px solid #161616; box-shadow: 4px 4px 0 #161616; }
#hamsty .shot img { object-fit: contain; }
#palmonas .shot { background: #2a1424; }
#palmonas .shot img { object-fit: contain; }
.shot img { display: block; width: 100%; max-height: 82mm; object-fit: cover; object-position: top; }
.statvis, .flowvis { padding: 12pt; }
.statvis > span { font-size: 34pt; color: #e46f3a; display: block; }
.flowvis ol { list-style: none; }
.flowvis li span { color: #e46f3a; margin-right: 8pt; }
.flowvis figcaption { margin-top: 6pt; font-size: 9pt; }
.nums { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8pt; margin: 10pt 0; }
.num { border: 1.5px solid #161616; padding: 7pt; }
.num .serif { display: block; font-size: 13pt; font-weight: 700; color: #e46f3a; }
.num span:last-child { font-size: 8.5pt; }
.blk { margin-top: 8pt; }
.blk h4 { font-size: 10.5pt; }
.meta { margin-top: 10pt; border-top: 1.5px solid #161616; padding-top: 6pt; font-size: 9pt; }
.meta div { display: flex; gap: 8pt; }
.meta dt { width: 62pt; font-weight: 600; }
.label { font-family: 'Space Mono', monospace; font-size: 9pt; margin-bottom: 6pt; }
"""

FONTS = ("https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;600"
         "&family=Space+Mono:wght@400;700&display=swap")


def main():
    cases = [project(slug) for slug in ORDER]
    cases[0] = cases[0].replace('<div class="case-head">',
                                '<p class="label">PROJECTS</p><div class="case-head">', 1)
    page = (f'<!doctype html><meta charset="utf-8"><title>Manyata Manocha - Profile</title>'
            f'<base href="{(HERE / "final").as_uri()}/">'
            f'<link rel="stylesheet" href="{FONTS}"><style>{CSS}</style>'
            + resume() + "".join(cases))
    source = OUT.with_suffix(".html")
    source.write_text(page)
    subprocess.run([CHROME, "--headless=new", "--no-pdf-header-footer",
                    "--virtual-time-budget=10000", "--allow-file-access-from-files",
                    f"--print-to-pdf={OUT}", source.as_uri()],
                   check=True, capture_output=True, timeout=90)
    source.unlink()
    print(OUT, OUT.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
