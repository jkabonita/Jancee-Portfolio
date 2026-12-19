"""Regenerate checked-in project previews: python scripts/generate-social-cards.py.

Uses Pillow for local graphic composition; production builds need only Node.js.
Screenshots come from the existing, credited project assets.
"""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets/og/projects'
OUT.mkdir(parents=True, exist_ok=True)
FONT = next((p for p in [Path('C:/Windows/Fonts/arial.ttf'), Path('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf')] if p.exists()), None)
BOLD = next((p for p in [Path('C:/Windows/Fonts/arialbd.ttf'), Path('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')] if p.exists()), FONT)
def font(size, bold=False):
    return ImageFont.truetype(str(BOLD if bold else FONT), size) if FONT else ImageFont.load_default(size=size)

def wrap(draw, text, face, width):
    lines, line = [], ''
    for word in text.split():
        candidate = (line + ' ' + word).strip()
        if line and draw.textlength(candidate, font=face) > width:
            lines.append(line)
            line = word
        else:
            line = candidate
    return lines + [line]

for project in json.loads((ROOT / 'assets/data/projects.json').read_text(encoding='utf-8')):
    image = Image.new('RGB', (1200, 630), '#090909')
    draw = ImageDraw.Draw(image)
    for x in range(0, 1200, 40): draw.line((x, 0, x, 630), fill='#181818')
    for y in range(0, 630, 40): draw.line((0, y, 1200, y), fill='#181818')
    draw.rounded_rectangle((48, 40, 105, 97), radius=12, fill='#ffffff')
    draw.text((57, 48), 'jk.', font=font(34, True), fill='#090909')
    draw.text((126, 46), 'Jancee Kenn Escuro Abonita', font=font(24, True), fill='#fafafa')
    draw.text((127, 77), 'SOFTWARE DEVELOPER / PROJECT CASE STUDY', font=font(13), fill='#b8b8b8')
    draw.text((52, 135), project['category'].upper(), font=font(16), fill='#ffffff')
    title_font = font(52 if len(project['title']) < 34 else 40, True)
    lines = wrap(draw, project['title'], title_font, 655)
    y = 178
    for line in lines:
        draw.text((48, y), line, font=title_font, fill='#fafafa')
        y += 62 if len(project['title']) < 34 else 50
    y += 14
    for line in wrap(draw, project['subtitle'], font(23), 640)[:3]:
        draw.text((51, y), line, font=font(23), fill='#b8b8b8'); y += 31
    photos = project.get('gallery', [])
    photo = next((p for p in photos if any(term in p['src'] for term in ['admin-dashboard', 'system-home', 'platform-home', 'coordinator-calendar', 'prodaxsys/customer-dashboard-desktop'])), photos[0] if photos else None)
    draw.rounded_rectangle((760, 150, 1148, 466), radius=14, fill='#111111', outline='#383838', width=2)
    if photo:
        source = Image.open(ROOT / photo['src']).convert('RGB')
        source = ImageOps.contain(source, (362, 286), Image.Resampling.LANCZOS)
        image.paste(source, (773 + (362 - source.width) // 2, 164 + (286 - source.height) // 2))
    else:
        draw.text((790, 181), 'BUILT WITH', font=font(15), fill='#ffffff')
        for index, tech in enumerate(project.get('stack', [])[:5]):
            draw.text((790, 226 + index * 40), tech, font=font(21), fill='#fafafa')
    draw.line((52, 530, 1148, 530), fill='#383838', width=2)
    draw.text((52, 558), 'jancee.vercel.app/projects/' + project['id'], font=font(19), fill='#b8b8b8')
    draw.text((974, 555), 'Case study', font=font(22, True), fill='#ffffff')
    image.save(OUT / (project['id'] + '.png'), optimize=True)
print('Generated project-specific 1200 × 630 social previews.')
