import zipfile
import xml.etree.ElementTree as ET

NAMESPACES = {
    'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
    'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
    'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
}

def parse_doc1():
    with zipfile.ZipFile('Сборник для студентов специальности СД.docx') as z:
        rels_tree = ET.fromstring(z.read('word/_rels/document.xml.rels'))
        rel_map = {r.attrib['Id']: r.attrib['Target'] for r in rels_tree.findall('{http://schemas.openxmlformats.org/package/2006/relationships}Relationship')}
        
        tree = ET.fromstring(z.read('word/document.xml'))
        body = tree.find('w:body', NAMESPACES)
        
        paragraphs = []
        for p in body.findall('w:p', NAMESPACES):
            runs = []
            for r in p.findall('.//w:r', NAMESPACES):
                text = "".join(r.itertext())
                if text:
                    runs.append(text)
            full_text = "".join(runs).strip()
            drawings = p.findall('.//a:blip', NAMESPACES)
            img_targets = [rel_map.get(b.attrib.get(f"{{{NAMESPACES['r']}}}embed")) for b in drawings]
            paragraphs.append({
                'text': full_text,
                'images': img_targets
            })
    return paragraphs

paras1 = parse_doc1()

with open('doc1_detailed_parsed.txt', 'w', encoding='utf-8') as f:
    for idx, p in enumerate(paras1):
        if not p['text'] and not p['images']:
            continue
        img_str = f" [IMAGES: {', '.join(str(i) for i in p['images'])}]" if p['images'] else ""
        f.write(f"#{idx:04d}: {p['text']}{img_str}\n")

print(f"Total non-empty paragraphs in Doc 1: {len([p for p in paras1 if p['text'] or p['images']])}")
print("Wrote doc1_detailed_parsed.txt")
