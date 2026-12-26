# 把 src 里的文件拼成一个 index.html，并把字体裁到只剩用到的字
import base64, subprocess, sys, pathlib
from fontTools.ttLib import TTFont
R = pathlib.Path(__file__).parent; S = R / 'src'
js = '\n'.join((S / f).read_text() for f in ['brush.js', 'chara.js', 'props.js', 'scene.js', 'room.js', 'wear.js', 'game.js']).replace('/*__更多玩法__*/', (S / 'dress.js').read_text() + (S / 'flip.js').read_text())
page = (S / 'page.html').read_text().replace('__JS__', js)
chars = ''.join(sorted({c for c in page if ord(c) > 31} | {chr(i) for i in range(32, 127)}))
(S / 'chars.txt').write_text(chars)
subprocess.run([sys.executable, '-m', 'fontTools.subset', str(S / 'pixel12.woff2'), f'--text-file={S / "chars.txt"}', f'--output-file={S / "sub.ttf"}', '--name-IDs=*'], check=True)
f = TTFont(S / 'sub.ttf')
for n in f['name'].names:
    if n.nameID in (1, 3, 4, 6, 16): n.string = 'LangtuPixel'
f.flavor = 'woff2'; f.save(S / 'sub.woff2')
b = base64.b64encode((S / 'sub.woff2').read_bytes()).decode()
(R / 'index.html').write_text(page.replace('__FONT__', b))
for t in ('sub.ttf', 'chars.txt', 'sub.woff2'): (S / t).unlink()
miss = set(chars) - {chr(c) for c in TTFont(S / 'pixel12.woff2').getBestCmap()}
print('index.html', (R / 'index.html').stat().st_size, 'bytes; 缺字:', miss)
