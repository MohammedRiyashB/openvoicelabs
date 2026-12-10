import gzip,json,re,urllib.request,xml.etree.ElementTree as ET
from pathlib import Path
from datetime import datetime,timezone
ROBOTS=["https://elevenlabs.io/robots.txt","https://elevenlabs.com/robots.txt","https://join.elevenlabs.io/robots.txt"]
H={"User-Agent":"OpenVoiceLabs-public-sitemap-indexer/1.0"}
def fetch(u):
 r=urllib.request.Request(u,headers=H)
 with urllib.request.urlopen(r,timeout=25) as x: b=x.read(25000001)
 if len(b)>25000000: raise ValueError("over 25MB")
 return gzip.decompress(b) if u.endswith(".gz") or b[:2]==b"\x1f\x8b" else b
def tag(t): return t.rsplit("}",1)[-1].lower()
queue=[]; errors=[]; urls={}; seen=[]
for u in ROBOTS:
 try:
  for line in fetch(u).decode("utf-8","replace").splitlines():
   m=re.match(r"\s*Sitemap:\s*(https?://\S+)",line,re.I)
   if m: queue.append(m.group(1))
 except Exception as e: errors.append({"url":u,"error":str(e)[:200]})
while queue and len(seen)<500 and len(urls)<100000:
 u=queue.pop(0)
 if u in seen: continue
 seen.append(u)
 try:
  root=ET.fromstring(fetch(u)); typ=tag(root.tag)
  for node in root:
   k=tag(node.tag); loc=next((x.text.strip() for x in node if tag(x.tag)=="loc" and x.text),None)
   if not loc: continue
   if typ=="sitemapindex" or k=="sitemap": queue.append(loc)
   elif k=="url":
    lm=next((x.text.strip() for x in node if tag(x.tag)=="lastmod" and x.text),None)
    urls[loc]={"url":loc,"lastmod":lm,"source_sitemap":u}
 except Exception as e: errors.append({"url":u,"error":str(e)[:200]})
out={"generated_at":datetime.now(timezone.utc).isoformat(),"scope":"URLs listed in official robots.txt sitemaps","asset_downloads":False,"sitemaps_processed":seen,"url_count":len(urls),"urls":sorted(urls.values(),key=lambda x:x["url"]),"errors":errors}
p=Path("reference/elevenlabs-public-pages.json"); p.parent.mkdir(parents=True,exist_ok=True); p.write_text(json.dumps(out,indent=2)+"\n")
print("Indexed",len(urls),"URLs; no page assets downloaded.")
