"""Génère le CV en PDF avec Microsoft Edge.

python cv/generer.py                      CV public, sans téléphone (assets/)
python cv/generer.py "06 00 00 00 00"     CV complet, à joindre aux candidatures (prive/)
"""
import subprocess
import sys
import tempfile
from pathlib import Path

RACINE = Path(__file__).resolve().parent.parent
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

telephone = sys.argv[1] if len(sys.argv) > 1 else None
sortie = RACINE / ("prive/Arthur-Mages-CV-complet.pdf" if telephone else "assets/Arthur-Mages-CV.pdf")
html = (RACINE / "cv/cv.html").read_text(encoding="utf-8")
html = html.replace("<!--TEL-->", f"<span>{telephone}</span>" if telephone else "")
html = html.replace("../assets/", (RACINE / "assets").as_uri() + "/")

with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
    page = Path(tmp) / "cv.html"
    page.write_text(html, encoding="utf-8")
    subprocess.run([EDGE, "--headless=new", "--disable-gpu", f"--user-data-dir={tmp}/profil", "--allow-file-access-from-files",
                    "--no-pdf-header-footer", f"--print-to-pdf={sortie}", page.as_uri()],
                   check=True, capture_output=True, timeout=60)
print(sortie)
