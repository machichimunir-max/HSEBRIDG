"""Download licensed illustrative stock images named after 3S Morocco product titles."""

from __future__ import annotations

import json
import re
import time
import unicodedata
from pathlib import Path
from urllib.parse import parse_qs, urljoin, urlparse

import requests
from bs4 import BeautifulSoup


BASE_URL = "https://3smorocco.com"
CATALOG_URL = f"{BASE_URL}/category/btp-GFPPL/details"
OUTPUT_DIR = Path(__file__).resolve().parents[1] / "downloaded-product-images"
REQUEST_DELAY_SECONDS = 0.35
MAX_IMAGE_BYTES = 2 * 1024 * 1024

# These are category-level Unsplash stock images, not the retailer's product photos.
STOCK_IMAGES = {
    "protection-tete": "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=1200&q=78&fm=jpg",
    "protection-yeux": "https://images.unsplash.com/photo-1577803645773-f96470509666?auto=format&fit=crop&w=1200&q=78&fm=jpg",
    "protection-auditive": "https://images.unsplash.com/photo-1589903308904-1010c2294adc?auto=format&fit=crop&w=1200&q=78&fm=jpg",
    "protection-mains": "https://images.unsplash.com/photo-1623935920795-b9d11a3149e2?auto=format&fit=crop&w=1200&q=78&fm=jpg",
    "protection-pieds": "https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=1200&q=78&fm=jpg",
    "vetements-haute-visibilite": "https://images.unsplash.com/photo-1571687949921-1306bfb24b72?auto=format&fit=crop&w=1200&q=78&fm=jpg",
    "travail-hauteur": "https://images.unsplash.com/photo-1581094271901-8022df4466f9?auto=format&fit=crop&w=1200&q=78&fm=jpg",
    "protection-respiratoire": "https://images.unsplash.com/photo-1584483766114-2cea6facdf57?auto=format&fit=crop&w=1200&q=78&fm=jpg",
    "lutte-incendie": "https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?auto=format&fit=crop&w=1200&q=78&fm=jpg",
    "epc-securisation": "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=1200&q=78&fm=jpg",
    "epi-divers": "https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1200&q=78&fm=jpg",
}

CATEGORY_RULES = (
    (re.compile(r"lunette|visiere|visière|ecran facial|écran facial|soudure|soudeur", re.I), "protection-yeux"),
    (re.compile(r"auditif|oreille|bouchon|anti.?bruit", re.I), "protection-auditive"),
    (re.compile(r"gant|main|manchette", re.I), "protection-mains"),
    (re.compile(r"chauss|botte|pied|surchauss", re.I), "protection-pieds"),
    (re.compile(r"harnais|antichute|anti.?chute|longe|corde|ancrage|hauteur", re.I), "travail-hauteur"),
    (re.compile(r"masque|respir|filtre|cartouche", re.I), "protection-respiratoire"),
    (re.compile(r"incendie|extincteur|feu", re.I), "lutte-incendie"),
    (re.compile(r"signalisation|balisage|barriere|barrière|cône|cone|chantier", re.I), "epc-securisation"),
    (re.compile(r"vetement|vêtement|gilet|veste|pantalon|combinaison|haute visibilite|haute visibilité", re.I), "vetements-haute-visibilite"),
    (re.compile(r"casque|tete|tête", re.I), "protection-tete"),
)


def make_session() -> requests.Session:
    session = requests.Session()
    session.headers.update(
        {"User-Agent": "HSEBridgeIllustrativeImageDownloader/1.0 (catalog image preparation)"}
    )
    return session


def get_soup(session: requests.Session, url: str) -> BeautifulSoup:
    response = session.get(url, timeout=(10, 30))
    response.raise_for_status()
    return BeautifulSoup(response.text, "html.parser")


def discover_product_urls(session: requests.Session) -> list[str]:
    first_page = get_soup(session, CATALOG_URL)
    page_numbers = [1]
    for link in first_page.select('a[href*="?page="]'):
        page_url = urlparse(urljoin(BASE_URL, link.get("href", "")))
        try:
            page_numbers.append(int(parse_qs(page_url.query).get("page", ["1"])[0]))
        except ValueError:
            continue

    last_page = min(max(page_numbers), 20)
    urls: set[str] = set()
    for page_number in range(1, last_page + 1):
        if page_number == 1:
            soup = first_page
        else:
            soup = get_soup(session, f"{CATALOG_URL}?page={page_number}")

        for link in soup.select('a[href*="/product/detail/"]'):
            product_url = urljoin(BASE_URL, link.get("href", ""))
            if urlparse(product_url).hostname == "3smorocco.com":
                urls.add(product_url)
        if page_number < last_page:
            time.sleep(REQUEST_DELAY_SECONDS)

    return sorted(urls)


def clean_title(title: str) -> str:
    normalized = unicodedata.normalize("NFKD", title)
    ascii_title = normalized.encode("ascii", "ignore").decode("ascii").lower()
    slug = re.sub(r"[^a-z0-9]+", "-", ascii_title).strip("-")
    return slug or "safety-product"


def category_for(source_category: str) -> str:
    for pattern, category_slug in CATEGORY_RULES:
        if pattern.search(source_category):
            return category_slug
    return "epi-divers"


def parse_product(session: requests.Session, detail_url: str) -> dict[str, str] | None:
    soup = get_soup(session, detail_url)
    title_element = soup.select_one("h1.product-title")
    if not title_element:
        return None

    title = title_element.get_text(" ", strip=True)
    breadcrumbs = [
        element.get_text(" ", strip=True)
        for element in soup.select("nav.breadcrumb-nav .breadcrumb-item a")
    ]
    source_category = next(
        (value for value in reversed(breadcrumbs) if value and value.lower() != "accueil"),
        "",
    )
    source_id = urlparse(detail_url).path.rstrip("/").split("/")[-1]
    standards = [tag.get_text(" ", strip=True) for tag in soup.select(".tag")]

    return {
        "title": title,
        "filename_stem": clean_title(title),
        "source_id": source_id,
        "source_url": detail_url,
        "source_category": source_category,
        "category_slug": category_for(source_category),
        "listed_standards": ", ".join(filter(None, standards)),
    }


def download_stock_image(
    session: requests.Session, image_url: str, destination: Path
) -> None:
    response = session.get(image_url, timeout=(10, 40), stream=True)
    response.raise_for_status()
    content_type = response.headers.get("Content-Type", "").lower()
    if not content_type.startswith("image/jpeg"):
        raise ValueError(f"Expected a JPEG stock image, got {content_type or 'unknown type'}")

    data = bytearray()
    for chunk in response.iter_content(chunk_size=64 * 1024):
        if not chunk:
            continue
        data.extend(chunk)
        if len(data) > MAX_IMAGE_BYTES:
            raise ValueError("Stock image exceeds the 2 MB download limit")

    if len(data) < 100 or not data.startswith(b"\xff\xd8\xff"):
        raise ValueError("Downloaded file is not a valid JPEG image")
    destination.write_bytes(data)


def download_products(session: requests.Session, products: list[dict[str, str]]) -> None:
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    used_names: set[str] = set()
    manifest: list[dict[str, str]] = []

    for index, product in enumerate(products, start=1):
        stem = product["filename_stem"]
        if stem in used_names:
            stem = f"{stem}-{clean_title(product['source_id'])}"
        used_names.add(stem)

        filename = f"{stem}.jpg"
        destination = OUTPUT_DIR / filename
        image_url = STOCK_IMAGES[product["category_slug"]]
        if not destination.exists():
            download_stock_image(session, image_url, destination)

        manifest.append(
            {
                **product,
                "image_filename": filename,
                "image_kind": "illustrative stock image; not the exact product photo",
                "image_source": image_url,
            }
        )
        print(f"[{index}/{len(products)}] {filename} ({product['category_slug']})")
        time.sleep(REQUEST_DELAY_SECONDS)

    manifest_path = OUTPUT_DIR / "catalog-images.json"
    manifest_path.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )


def main() -> int:
    session = make_session()
    print(f"Reading product titles from {CATALOG_URL}")
    product_urls = discover_product_urls(session)
    print(f"Found {len(product_urls)} product links")

    products: list[dict[str, str]] = []
    failures: list[str] = []
    for index, detail_url in enumerate(product_urls, start=1):
        try:
            product = parse_product(session, detail_url)
            if product:
                products.append(product)
            else:
                failures.append(f"No title found: {detail_url}")
        except requests.RequestException as error:
            failures.append(f"Could not fetch {detail_url}: {error}")
        if index < len(product_urls):
            time.sleep(REQUEST_DELAY_SECONDS)

    if not products:
        print("No product titles were parsed; no images were downloaded.")
        return 1

    print(f"Parsed {len(products)} product titles")
    download_products(session, products)
    print(f"Saved {len(products)} stock images and the title index in {OUTPUT_DIR}")

    if failures:
        print(f"Skipped {len(failures)} source pages:")
        for failure in failures:
            print(f"- {failure}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())