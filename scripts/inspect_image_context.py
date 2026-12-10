import zipfile
import xml.etree.ElementTree as ET

NAMESPACES = {
    'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
    'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
    'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
}

def inspect_around_p(docx_path, target_indices):
    with zipfile.ZipFile(docx_path) as z:
        rels_tree = ET.fromstring(z.read('word/_rels/document.xml.rels'))
        rel_map = {r.attrib['Id']: r.attrib['Target'] for r in rels_tree.findall('{http://schemas.openxmlformats.org/package/2006/relationships}Relationship')}
        
        tree = ET.fromstring(z.read('word/document.xml'))
        body = tree.find('w:body', NAMESPACES)
        
        for idx, elem in enumerate(body):
            if any(abs(idx - t) <= 3 for t in target_indices):
                txt = "".join(elem.itertext()).strip()
                imgs = []
                for b in elem.findall('.//a:blip', NAMESPACES):
                    rId = b.attrib.get(f"{{{NAMESPACES['r']}}}embed")
                    imgs.append((rId, rel_map.get(rId)))
                print(f"[{idx}] (tag={elem.tag.split('}')[-1]}) imgs={imgs} txt='{txt[:120]}'")

print("=== Doc 1 around 650-665 ===")
inspect_around_p('Сборник для студентов специальности СД.docx', [654, 656, 657, 658])

print("=== Doc 1 around 1545 (table) ===")
inspect_around_p('Сборник для студентов специальности СД.docx', [1545])
