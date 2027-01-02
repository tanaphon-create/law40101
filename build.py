# รวม index.html + data/*.js เป็นไฟล์เดียว: python3 build.py  ->  law40101.html
import re, pathlib
d = pathlib.Path(__file__).parent
h = (d/'index.html').read_text()
h = re.sub(r'<script src="(data/(?:[uct]\d+|key|more|fill|why|plan|lawref|lawez|law|term)\.js)"></script>', lambda m: '<script>\n' + (d/m[1]).read_text() + '</script>', h)
(d/'law40101.html').write_text(h)
