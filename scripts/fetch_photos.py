#!/usr/bin/env python3
"""
KPLE Photo Asset Downloader & WebP Optimizer
Downloads open-licensed Wikimedia Commons photographs, center-crops to 3:2 (1200x800),
converts to optimized WebP via cwebp/Pillow, and writes license attribution to images/credits.json.
"""

import io
import json
import pathlib
import subprocess
import urllib.parse
import urllib.request
from PIL import Image, ImageOps

ROOT = pathlib.Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "images"
IMG_DIR.mkdir(parents=True, exist_ok=True)

USER_AGENT = "KPLE-Site-AssetFetcher/1.0 (https://kple.km.ua)"

ASSETS = [
    {
        "slug": "lab-01",
        "file": "File:Keysight InfiniiVision DSOX 4024A and digital multimeter and power supply in laboratory use.jpg",
        "alt": "Лабораторія мікроелектроніки — цифровий осцилограф, мультиметр і лабораторний блок живлення на стенді",
    },
    {
        "slug": "lab-02",
        "file": "File:Young mechanic with modern laptop doing car diagnostic at automobile repair.jpg",
        "alt": "Центр автодіагностики — комп'ютерна діагностика електронних систем автомобіля",
    },
    {
        "slug": "lab-03",
        "file": "File:19-inch rackmount Ethernet switches and patch panels.jpg",
        "alt": "IT та мережеві технології — комутаційна стійка, патч-панелі та мережеве обладнання",
    },
    {
        "slug": "lab-04",
        "file": "File:Typical contents of a control panel for automated equipment.jpg",
        "alt": "Системи безпеки та автоматики — промисловий щит контролерів та релейної автоматики",
    },
]


def fetch_commons_info(file_title: str) -> dict:
    params = urllib.parse.urlencode(
        {
            "action": "query",
            "format": "json",
            "titles": file_title,
            "prop": "imageinfo",
            "iiprop": "url|size|mime|extmetadata",
            "iiurlwidth": "1400",
        }
    )
    req = urllib.request.Request(
        f"https://commons.wikimedia.org/w/api.php?{params}",
        headers={"User-Agent": USER_AGENT},
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    page = next(iter(payload["query"]["pages"].values()))
    ii = page["imageinfo"][0]
    meta = ii.get("extmetadata", {})
    return {
        "url": ii.get("thumburl") or ii["url"],
        "source_page": f"https://commons.wikimedia.org/wiki/{urllib.parse.quote(file_title.replace(' ', '_'))}",
        "license": meta.get("LicenseShortName", {}).get("value", "CC"),
        "artist": meta.get("Artist", {}).get("value", "Wikimedia Commons"),
    }


def download_and_optimize(item: dict) -> dict:
    info = fetch_commons_info(item["file"])
    req = urllib.request.Request(info["url"], headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(req, timeout=30) as resp:
        raw = resp.read()

    img = Image.open(io.BytesIO(raw)).convert("RGB")
    img = ImageOps.fit(img, (1200, 800), method=Image.Resampling.LANCZOS)

    tmp_png = IMG_DIR / f"{item['slug']}.tmp.png"
    out_webp = IMG_DIR / f"{item['slug']}.webp"
    img.save(tmp_png, format="PNG")

    try:
        subprocess.run(
            ["cwebp", "-q", "82", "-m", "5", str(tmp_png), "-o", str(out_webp)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    finally:
        tmp_png.unlink(missing_ok=True)

    size_kb = round(out_webp.stat().st_size / 1024, 1)
    print(f"[OK] {out_webp.name} ({size_kb} KB, 1200x800, {info['license']})")
    return {
        "slug": item["slug"],
        "path": f"images/{out_webp.name}",
        "width": 1200,
        "height": 800,
        "size_kb": size_kb,
        "alt": item["alt"],
        "source": info["source_page"],
        "license": info["license"],
    }


def main():
    credits = [download_and_optimize(item) for item in ASSETS]
    credits_path = IMG_DIR / "credits.json"
    credits_path.write_text(json.dumps(credits, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"Saved {len(credits)} optimized WebP images and {credits_path.name}")


if __name__ == "__main__":
    main()
