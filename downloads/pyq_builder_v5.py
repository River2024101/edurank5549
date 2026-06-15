import os, re, sys, time, zipfile, traceback
from pathlib import Path
from html.parser import HTMLParser
from urllib.request import Request, urlopen
from urllib.parse import urljoin, urlparse, unquote, parse_qs

YEARS = set(str(y) for y in range(2016, 2026))
DESKTOP = Path.home() / 'Desktop'
if not DESKTOP.exists():
    DESKTOP = Path.cwd()
OUT = DESKTOP / 'PYQ_BUILDER_OUTPUT'
OUT.mkdir(parents=True, exist_ok=True)
LOG = OUT / 'BUILD_LOG.txt'
LOG.write_text('PYQ Builder V5 log\n' + '='*70 + '\n', encoding='utf-8')

HEADERS = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) PYQBuilderV5/1.0'}


def log(msg):
    print(msg)
    with open(LOG, 'a', encoding='utf-8') as f:
        f.write(str(msg) + '\n')


def safe_name(s, max_len=120):
    s = unquote(str(s or 'file'))
    s = re.sub(r'[<>:"/\\|?*]+', '_', s)
    s = re.sub(r'\s+', '_', s).strip('._ ')
    return (s[:max_len] or 'file')


class LinkParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self._href = None
        self._text = []
    def handle_starttag(self, tag, attrs):
        if tag.lower() == 'a':
            d = dict(attrs)
            self._href = d.get('href')
            self._text = []
    def handle_data(self, data):
        if self._href:
            self._text.append(data)
    def handle_endtag(self, tag):
        if tag.lower() == 'a' and self._href:
            self.links.append((self._href, ' '.join(self._text).strip()))
            self._href = None
            self._text = []


def fetch(url, timeout=60):
    req = Request(url, headers=HEADERS)
    with urlopen(req, timeout=timeout) as r:
        return r.read(), r.headers.get('content-type','')


def page_links(url):
    try:
        data, ctype = fetch(url, timeout=60)
        html = data.decode('utf-8', errors='ignore')
        p = LinkParser(); p.feed(html)
        links = [(urljoin(url, h), t) for h,t in p.links if h]
        log(f'Found {len(links)} links on {url}')
        return links
    except Exception as e:
        log(f'ERROR reading page {url}: {e}')
        return []


def looks_pdf_or_zip(url, text=''):
    low = (url + ' ' + text).lower()
    return any(x in low for x in ['.pdf', '.zip', 'download', 'drive.google.com'])


def google_drive_direct(url):
    # Convert common Google Drive file links to uc download links.
    m = re.search(r'drive\.google\.com/file/d/([^/]+)', url)
    if m:
        return 'https://drive.google.com/uc?export=download&id=' + m.group(1)
    pr = urlparse(url)
    if 'drive.google.com' in pr.netloc:
        qs = parse_qs(pr.query)
        if qs.get('id'):
            return 'https://drive.google.com/uc?export=download&id=' + qs['id'][0]
    return url


def download(url, dest, min_bytes=800):
    dest = Path(dest)
    dest.parent.mkdir(parents=True, exist_ok=True)
    if dest.exists() and dest.stat().st_size > min_bytes:
        return True
    try:
        u = google_drive_direct(url)
        data, ctype = fetch(u, timeout=90)
        # Small HTML confirmation pages should not be treated as papers.
        if len(data) < min_bytes:
            log(f'SKIP small download: {url}')
            return False
        head = data[:50].lower()
        # Allow zip/pdf; reject obvious HTML unless extension says zip/pdf impossible.
        if head.startswith(b'<!doctype html') or head.startswith(b'<html'):
            log(f'SKIP html page instead of file: {url}')
            return False
        dest.write_bytes(data)
        log(f'DOWNLOADED: {dest}')
        return True
    except Exception as e:
        log(f'FAILED download {url}: {e}')
        return False


def guess_year(s):
    m = re.search(r'(20\d{2})', s or '')
    return m.group(1) if m and m.group(1) in YEARS else None


def write_answer_placeholder(folder, exam, year, paper, source=''):
    folder = Path(folder); folder.mkdir(parents=True, exist_ok=True)
    ans = folder / 'Answer_Key.txt'
    if not ans.exists():
        ans.write_text(
            f'Exam: {exam}\nYear: {year}\nPaper/Set: {paper}\n\n'
            'Separate answer file created as requested.\n'
            'If official answer key/marking scheme is downloaded separately, save it in this folder as Answer_Key.pdf.\n'
            f'Source: {source}\n', encoding='utf-8')


def unzip_cbse_if_needed(path, folder):
    path = Path(path)
    if path.suffix.lower() != '.zip':
        return
    try:
        extract_to = folder / 'Extracted_Official_ZIP'
        extract_to.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(path, 'r') as z:
            z.extractall(extract_to)
        log(f'Extracted official ZIP: {path.name}')
    except Exception as e:
        log(f'Could not extract {path}: {e}')


def build_cbse():
    log('\n--- CBSE Class 10 and 12 ---')
    sources = [
        ('Question Papers', 'https://www.cbse.gov.in/cbsenew/question-paper.html'),
        ('Marking Schemes', 'https://www.cbse.gov.in/cbsenew/marking-scheme.html'),
        ('Sample Papers', 'https://www.cbse.gov.in/cbsenew/samplepaper.html'),
    ]
    downloaded = 0
    seen = set()
    for source_name, page in sources:
        for url, text in page_links(page):
            key = (url, source_name)
            if key in seen:
                continue
            seen.add(key)
            combined = (url + ' ' + text)
            year = guess_year(combined)
            if not year or not looks_pdf_or_zip(url, text):
                continue
            low = combined.lower()
            cls = None
            if re.search(r'/(xii|12)(/|_|-|\b)', low) or 'class xii' in low or 'class 12' in low:
                cls = 'Class_12'
            elif re.search(r'/(x|10)(/|_|-|\b)', low) or 'class x ' in low or 'class x,' in low or 'class 10' in low:
                cls = 'Class_10'
            else:
                # CBSE official filenames often contain /X/ or /XII/ in URL; if not, keep in unsorted.
                cls = 'Unsorted_Class10_12'
            title = safe_name(text or Path(urlparse(url).path).name or f'CBSE_{year}')
            folder = OUT / '02_CBSE_Class10_12' / year / cls / title
            ext = '.zip' if '.zip' in url.lower() else '.pdf'
            fname = 'Question_Paper' + ext if source_name != 'Marking Schemes' else 'Answer_Key' + ext
            if download(url, folder / fname):
                downloaded += 1
                write_answer_placeholder(folder, 'CBSE ' + cls.replace('_',' '), year, title, url)
                unzip_cbse_if_needed(folder / fname, folder)
    if downloaded == 0:
        note = OUT / '02_CBSE_Class10_12' / 'CBSE_DOWNLOAD_NOTE.txt'
        note.parent.mkdir(parents=True, exist_ok=True)
        note.write_text('No CBSE PDF/ZIP was downloaded automatically. Check internet access or CBSE website blocking.\nOfficial page used: https://www.cbse.gov.in/cbsenew/question-paper.html\n', encoding='utf-8')
    log(f'CBSE files downloaded: {downloaded}')


def build_jee_main():
    log('\n--- JEE Main ---')
    pages = [
        'https://www.mathongo.com/iit-jee/jee-main-previous-year-question-paper',
        'https://jeemain.nta.nic.in/document-category/archive/',
    ]
    # Also try NTA archive pagination.
    pages += [f'https://jeemain.nta.nic.in/document-category/archive/page/{i}/' for i in range(2, 16)]
    downloaded = 0
    seen = set()
    for page in pages:
        links = page_links(page)
        time.sleep(0.4)
        for url, text in links:
            if url in seen:
                continue
            seen.add(url)
            combined = (url + ' ' + text)
            year = guess_year(combined)
            if not year or not looks_pdf_or_zip(url, text):
                continue
            low = combined.lower()
            if any(bad in low for bad in ['mock-test', 'mock_test', 'test-series', 'chapterwise', 'chapter-wise', 'syllabus']):
                continue
            title = safe_name(text or Path(urlparse(url).path).stem or f'JEE_Main_{year}_Paper')
            if title.lower() in ['download', 'download_pdf', 'pdf', 'file']:
                title = safe_name(Path(urlparse(url).path).stem or f'JEE_Main_{year}_Paper')
            folder = OUT / '01_JEE_Main' / year / title
            ok = download(url, folder / 'Question_Paper.pdf')
            if ok:
                downloaded += 1
                write_answer_placeholder(folder, 'JEE Main', year, title, url)
    if downloaded == 0:
        note = OUT / '01_JEE_Main' / 'JEE_MAIN_DOWNLOAD_NOTE.txt'
        note.parent.mkdir(parents=True, exist_ok=True)
        note.write_text(
            'No direct JEE Main PDF was downloaded automatically.\n'
            'Reason: many JEE Main links use JavaScript/redirected Google Drive pages, which a simple offline-safe script may not access.\n'
            'You can still use this folder structure and place PDFs manually as Question_Paper.pdf with Answer_Key.pdf/txt.\n'
            'Pages checked: MathonGo PYQ page and NTA JEE Main archive.\n', encoding='utf-8')
    log(f'JEE Main files downloaded: {downloaded}')


def create_summary_zip():
    qps = list(OUT.rglob('Question_Paper.*'))
    answers = list(OUT.rglob('Answer_Key.*'))
    summary = OUT / 'SUMMARY.txt'
    summary.write_text(
        'PYQ Builder V5 Output\n' + '='*50 + '\n'
        f'Question paper files: {len(qps)}\n'
        f'Separate answer files: {len(answers)}\n\n'
        'Open BUILD_LOG.txt to see exactly what downloaded or failed.\n'
        'Folders are arranged for website/app use.\n', encoding='utf-8')
    zpath = DESKTOP / 'PYQ_BUILDER_OUTPUT.zip'
    try:
        if zpath.exists():
            zpath.unlink()
        with zipfile.ZipFile(zpath, 'w', zipfile.ZIP_DEFLATED) as z:
            for p in OUT.rglob('*'):
                if p.is_file():
                    z.write(p, p.relative_to(OUT.parent))
        log(f'ZIP created: {zpath}')
    except Exception as e:
        log(f'ZIP creation failed: {e}')


if __name__ == '__main__':
    log(f'Output folder: {OUT}')
    try:
        build_cbse()
        build_jee_main()
    except Exception:
        log('FATAL ERROR:')
        log(traceback.format_exc())
    create_summary_zip()
    log('\nDONE. Open Desktop\\PYQ_BUILDER_OUTPUT')
