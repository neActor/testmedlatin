import zipfile
import xml.etree.ElementTree as ET
import re

NAMESPACES = {
    'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
}

def parse_docx_with_highlights(filename):
    with zipfile.ZipFile(filename) as z:
        tree = ET.fromstring(z.read('word/document.xml'))
        body = tree.find('w:body', NAMESPACES)
        
        paragraphs = []
        for p in body.findall('w:p', NAMESPACES):
            runs = []
            for r in p.findall('.//w:r', NAMESPACES):
                h = r.find('.//w:highlight', NAMESPACES)
                is_yellow = h is not None and h.attrib.get(f"{{{NAMESPACES['w']}}}val") == 'yellow'
                text = "".join(r.itertext())
                if text:
                    runs.append({'text': text, 'yellow': is_yellow})
            full_text = "".join(r['text'] for r in runs).strip()
            drawings = p.findall('.//w:drawing', NAMESPACES)
            paragraphs.append({
                'text': full_text,
                'runs': runs,
                'has_drawing': len(drawings) > 0,
                'drawings_count': len(drawings)
            })
    return paragraphs

paras2 = parse_docx_with_highlights('Артем -исправлены  Экзаменационные задания по латинскому языку.docx')

print(f"Total non-empty paragraphs in Doc 2: {len([p for p in paras2 if p['text']])}")

# Let's write a comprehensive script to group paragraphs into blocks and questions in Doc 2
with open('doc2_detailed_parsed.txt', 'w', encoding='utf-8') as f:
    for idx, p in enumerate(paras2):
        if not p['text'] and not p['has_drawing']:
            continue
        yellow_chunks = [r['text'] for r in p['runs'] if r['yellow']]
        ylw_str = f" [HL: {' | '.join(repr(c) for c in yellow_chunks)}]" if yellow_chunks else ""
        drw_str = f" [DRAWINGS: {p['drawings_count']}]" if p['has_drawing'] else ""
        f.write(f"#{idx:03d}: {p['text']}{ylw_str}{drw_str}\n")

print("Wrote doc2_detailed_parsed.txt")
