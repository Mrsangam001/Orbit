from collections import Counter
from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import re
import time
from urllib.parse import urlencode
from urllib.request import urlopen

from pypdf import PdfReader


root = Path(__file__).parent
pdf = PdfReader(r'C:\Users\KIIT0001\Downloads\Ultimate_60_Songs_Playlist.pdf')
tracks = []
for page in pdf.pages:
    lines = page.extract_text().splitlines()
    start = lines.index('ARTIST / MOVIE') + 1
    for offset in range(start, start + 45, 3):
        index, title, credit = lines[offset:offset + 3]
        assert int(index) == (offset - start) // 3 + 1
        tracks.append(dict(section=lines[1], index=index, title=title, credit=credit))
assert len(tracks) == 60
(root / 'tracks.json').write_text(json.dumps(tracks, ensure_ascii=False, indent=2), encoding='utf-8')

overrides = {
    'Hook Raja Ji': 'Huk Raja Ji Arvind Akela Kallu',
    'Palang Sagwan Ke': 'Palang Sagwan Ke',
    'Aara Ke Othlali': 'Ara Ke Othlali Pawan Singh',
    'Raate Diya Butake': 'Raate Diya Butake Pawan Singh',
    'Chhalakata Hamro Jawaniya': 'Chhalakata Hamro Jawaniya Pawan Singh',
    'Hasi Ban Gaye': 'Hasi Hamari Adhuri Kahani',
    'Woh Lamhe Woh Baatein': 'Woh Lamhe Woh Baatein Zeher',
    'Hamari Adhuri Kahani': 'Hamari Adhuri Kahani Title Track Arijit Singh',
    'Sach Keh Raha Hai Deewana': 'Sach Keh Raha Hai Rehnaa Hai Terre Dil Mein',
    'Main Dhoondne Ko Zamaane Mein': 'Main Dhoondne Ko Zamaane Mein Heartless',
    'Aadat': 'Aadat Kalyug Atif Aslam',
    'Maahi': 'Maahi Raaz Pritam',
    'Zaroori Tha': 'Zaroori Tha Rahat Fateh Ali Khan',
}
shared_credits = Counter(t['credit'] for t in tracks if t['section'] != 'Bhojpuri Hits')
jobs = {}
for track in tracks:
    title, credit = track['title'], track['credit']
    shared = shared_credits[credit] > 1
    term = overrides.get(title, credit if shared else f"{title} {credit.split(',')[0]}")
    jobs.setdefault(term, []).append(title)

more = root / 'additional.json'
if more.exists():
    jobs.update(json.loads(more.read_text(encoding='utf-8')))

cache = root / 'catalog.json'
results = json.loads(cache.read_text(encoding='utf-8')) if cache.exists() else {}
fields = (
    'trackName', 'artistName', 'collectionName', 'trackId', 'collectionId',
    'trackViewUrl', 'trackPrice', 'currency', 'trackTimeMillis',
)


def fetch(term):
    params = urlencode(dict(term=term, country='IN', entity='song', media='music', limit=24))
    with urlopen('https://itunes.apple.com/search?' + params, timeout=15) as response:
        rows = json.load(response)['results']
    return [{key: row.get(key) for key in fields} for row in rows]


pending = [term for term in jobs if term not in results]
batch_size = 4
with ThreadPoolExecutor(max_workers=batch_size) as pool:
    for start in range(0, len(pending), batch_size):
        began = time.monotonic()
        batch = pending[start:start + batch_size]
        requests = {term: pool.submit(fetch, term) for term in batch}
        for term, future in requests.items():
            try:
                results[term] = future.result()
                print(f'{term}: {len(results[term])}', flush=True)
            except Exception as error:
                print(f'{term}: {error}', flush=True)
        cache.write_text(json.dumps(results, ensure_ascii=False), encoding='utf-8')
        if start + batch_size < len(pending):
            time.sleep(max(0, 12.5 - (time.monotonic() - began)))

(root / 'jobs.json').write_text(json.dumps(jobs, ensure_ascii=False), encoding='utf-8')
