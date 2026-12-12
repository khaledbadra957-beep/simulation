"""Build the static homepage links from the same catalogue used by search."""
import html
import json
import re
from pathlib import Path


def static_catalog(page):
    start = page.index('[', page.index('var LABS = ['))
    labs, _ = json.JSONDecoder().raw_decode(page[start:])
    links = []
    for lab in labs:
        grades = lab['g'].split()
        grade = '–'.join(dict.fromkeys([grades[0], grades[-1]]))
        subject = 'Physics' if lab['s'] == 'phys' else 'Science' if grade == '7' else 'Chemistry'
        detail = ', '.join(filter(None, [f'Grade {grade}', subject, lab.get('m')]))
        link = f'<a href="{html.escape(lab["f"])}">{html.escape(lab["t"])}</a>'
        if lab.get('cam'):
            link += f' <a href="{html.escape(lab["cam"])}">Also with camera</a>'
        links.append(f'  <li>{link} ({html.escape(detail)})</li>')
    content = '\n'.join(links)
    pattern = r'(<ul id="static-labs">).*?(</ul>)'
    return re.sub(pattern, lambda match: f'{match[1]}\n{content}\n{match[2]}', page, count=1, flags=re.S)


if __name__ == '__main__':
    homepage = Path(__file__).resolve().parents[1] / 'index.html'
    homepage.write_text(static_catalog(homepage.read_text(encoding='utf-8')), encoding='utf-8')
