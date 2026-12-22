"""Rendu des vidéos de formation en motion design (1080 × 1920, 30 images/s, MP4 H.264).

Chaque vidéo est une page HTML qui expose window.render(t) : la page dessine l'image du temps t (en secondes).
Ce script avance le temps image par image, prend une capture JPEG (qualité 92) et l'envoie à ffmpeg.

Utilisation (depuis la racine du dépôt) :
  Images de contrôle (à regarder AVANT le rendu complet) :
    python3 atelier-videos/render.py atelier-videos/livreur-1-borne/index.html 29 --frames 3.9 7.9 10.7
  Rendu complet :
    python3 atelier-videos/render.py atelier-videos/livreur-1-borne/index.html 29 --out videos/livreur-depart-1-borne.mp4

Prérequis : pip install playwright && playwright install chromium ; ffmpeg ; polices Inter et DejaVu Sans Mono.
"""
import argparse, os, subprocess, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument("html", help="page HTML de la vidéo (expose window.render(t))")
ap.add_argument("duree", type=float, help="durée totale en secondes")
ap.add_argument("--out", help="fichier MP4 à produire (rendu complet)")
ap.add_argument("--frames", nargs="*", type=float, help="temps (s) des images de contrôle")
ap.add_argument("--dossier", default="controle", help="dossier des images de contrôle")
ap.add_argument("--fps", type=int, default=30)
a = ap.parse_args()

url = Path(a.html).resolve().as_uri()
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(url)
    pg.wait_for_timeout(500)
    if a.frames:
        os.makedirs(a.dossier, exist_ok=True)
        for t in a.frames:
            pg.evaluate(f"render({t})")
            pg.screenshot(path=f"{a.dossier}/t_{t:05.2f}.jpg", type="jpeg", quality=92)
        print("images de contrôle dans", a.dossier)
    if a.out:
        tmp = a.out.replace(".mp4", ".part.mp4")
        ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "image2pipe", "-framerate", str(a.fps), "-c:v", "mjpeg", "-i", "-",
                               "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", tmp],
                              stdin=subprocess.PIPE)
        n = int(round(a.duree * a.fps))
        for i in range(n):
            pg.evaluate(f"render({i / a.fps})")
            ff.stdin.write(pg.screenshot(type="jpeg", quality=92))
            if i % 90 == 0:
                print("image", i, "/", n, flush=True)
        ff.stdin.close()
        if ff.wait() == 0:
            os.replace(tmp, a.out)
            print("vidéo prête :", a.out)
        else:
            print("échec ffmpeg", file=sys.stderr)
    if errs:
        print("erreurs dans la page :", errs, file=sys.stderr)
    b.close()
