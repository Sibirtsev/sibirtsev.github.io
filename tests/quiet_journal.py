"""Run after Hugo builds: python tests/quiet_journal.py .checks/new .checks/baseline."""
import json
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.schema = False
        self.h1 = 0
        self.canonical = False
        self.frames = 0
    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.h1 += tag == 'h1'
        self.frames += tag == 'iframe'
        self.canonical |= tag == 'link' and attrs.get('rel') == 'canonical'
        self.schema = tag == 'script' and attrs.get('type') == 'application/ld+json'
    def handle_data(self, data):
        if self.schema:
            json.loads(data)
    def handle_endtag(self, tag):
        if tag == 'script':
            self.schema = False

root = Path(sys.argv[1])
for relative in ['index.html', 'portfolio/index.html', 'portfolio/guitar-helper/index.html', 'en/index.html', 'posts/index.html']:
    page = Page()
    page.feed((root / relative).read_text(encoding='utf-8'))
    assert page.h1 == 1, (relative, page.h1)
    assert page.canonical, relative
    assert page.frames == 0, 'Third-party video loaded before interaction'
for relative in ['index.xml', 'sitemap.xml', 'en/index.xml']:
    ET.parse(root / relative)
for relative in ['index.json', 'en/index.json']:
    pages = json.loads((root / relative).read_text(encoding='utf-8'))
    assert isinstance(pages, list)
    for page in pages:
        assert (root / page['url'].lstrip('/') / 'index.html').exists(), page['url']
if len(sys.argv) > 2:
    old = {p.relative_to(sys.argv[2]) for p in Path(sys.argv[2]).rglob('*.html')}
    new = {p.relative_to(root) for p in root.rglob('*.html')}
    assert not old - new, sorted(old - new)
print('Quiet Journal: markup, schemas, feeds, search URLs and legacy URLs passed')
