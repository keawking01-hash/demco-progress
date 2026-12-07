# Pull approved Demco OA photos from the LINE bot (read-only endpoints) -> photos/ + demco_photos.js
# Run by .github/workflows/demco-photos.yml. Only rows in the bot's DemcoApproved sheet are served.
import base64, io, json, os, sys, urllib.request
from PIL import Image
URL = os.environ['BOT_URL'].strip()
def get(q):
    with urllib.request.urlopen(URL + ('&' if '?' in URL else '?') + q, timeout=120) as r: d = json.loads(r.read().decode('utf-8'))  # follows the googleusercontent redirect
    if isinstance(d, dict) and d.get('error'): raise SystemExit(f'bot error for {q}: {d["error"]}')  # bot errors come back as HTTP 200
    return d
rows = get('f=demco_photos')['rows']
rows.sort(key=lambda r: (r['date'], r['station'], r['timestamp'], r['fileId']))
old = {}
if os.path.exists('demco_photos.js'):
    for p in json.loads(open('demco_photos.js', encoding='utf-8').read().split('=', 1)[1].rstrip().rstrip(';')): old[p[4]] = p
out, cnt, new = [], {}, 0
os.makedirs('photos', exist_ok=True)
for r in rows:
    k = (r['date'], r['station']); cnt[k] = cnt.get(k, 0) + 1
    base = f"photos/{r['date']}_{r['station']}_{cnt[k]:02d}"
    sig = r['fileId'][-8:]  # detect replacement when a day is re-approved
    stamp = f'{base}.id'
    if not (os.path.exists(base + '.jpg') and os.path.exists(stamp) and open(stamp).read() == sig):
        im = Image.open(io.BytesIO(base64.b64decode(get('f=demco_photo&id=' + r['fileId'])['b64']))).convert('RGB')  # re-encode drops EXIF/GPS
        a = im.copy(); a.thumbnail((1280, 1280)); a.save(base + '.jpg', quality=80, optimize=True)
        t = im.copy(); t.thumbnail((360, 360)); t.save(base + '_t.jpg', quality=72, optimize=True)
        open(stamp, 'w').write(sig); new += 1
    out.append([r['date'], r['station'], r['timestamp'], r['activity'], base])
keep = {p[4] for p in out}
for f in os.listdir('photos'):  # drop photos no longer approved (day re-approved with fewer photos)
    if f.rsplit('.', 1)[0].removesuffix('_t') not in {k.split('/', 1)[1] for k in keep}: os.remove('photos/' + f)
js = 'window.DEMCO_PHOTOS=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';'
if not os.path.exists('demco_photos.js') or open('demco_photos.js', encoding='utf-8').read() != js:
    open('demco_photos.js', 'w', encoding='utf-8').write(js)
print(f'{len(out)} approved photos, {new} downloaded')
