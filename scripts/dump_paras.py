import zipfile
import xml.etree.ElementTree as ET

NAMESPACES = {
    'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
}

def get_doc_paragraphs(filename):
    with zipfile.ZipFile(filename) as z:
        tree = ET.fromstring(z.read('word/document.xml'))
        paras = []
        for p in tree.iter(f"{{{NAMESPACES['w']}}}p"):
            runs = []
            for r in p.iter(f"{{{NAMESPACES['w']}}}r"):
                # check highlight
                hl = r.find('.//w:highlight', NAMESPACES)
                is_yellow = hl is not None and hl.attrib.get(f"{{{NAMESPACES['w']}}}val") == 'yellow'
                
                # get text
                texts = []
                for t in r.findall('.//w:t', NAMESPACES):
                    if t.text:
                        texts.append(t.text)
                text = "".join(texts)
                if text:
                    runs.append({'text': text, 'yellow': is_yellow})
            full_text = "".join(r['text'] for r in runs).strip()
            paras.append({'text': full_text, 'runs': runs})
    return paras

# Let's inspect the first 100 paragraphs of both documents to understand the format and structure
paras1 = get_doc_paragraphs('Сборник для студентов специальности СД.docx')
paras2 = get_doc_paragraphs('Артем -исправлены  Экзаменационные задания по латинскому языку.docx')

print(f"Doc 1 paragraphs count: {len(paras1)}")
print(f"Doc 2 paragraphs count: {len(paras2)}")

with open('doc1_dump.txt', 'w', encoding='utf-8') as f:
    for i, p in enumerate(paras1):
        if p['text']:
            f.write(f"[{i}] {p['text']}\n")

with open('doc2_dump.txt', 'w', encoding='utf-8') as f:
    for i, p in enumerate(paras2):
        if p['text']:
            yellow_parts = [r['text'] for r in p['runs'] if r['yellow']]
            yellow_str = f" [YELLOW: {' | '.join(yellow_parts)}]" if yellow_parts else ""
            f.write(f"[{i}] {p['text']}{yellow_str}\n")

print("Dumps written to doc1_dump.txt and doc2_dump.txt")
