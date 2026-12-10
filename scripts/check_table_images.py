import zipfile
import xml.etree.ElementTree as ET

NAMESPACES = {
    'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
    'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
    'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
}

with zipfile.ZipFile('Сборник для студентов специальности СД.docx') as z:
    rels_tree = ET.fromstring(z.read('word/_rels/document.xml.rels'))
    rel_map = {r.attrib['Id']: r.attrib['Target'] for r in rels_tree.findall('{http://schemas.openxmlformats.org/package/2006/relationships}Relationship')}
    tree = ET.fromstring(z.read('word/document.xml'))
    tbls = tree.findall('.//w:tbl', NAMESPACES)
    t1 = tbls[1]
    for r_idx, row in enumerate(t1.findall('w:tr', NAMESPACES)):
        imgs = []
        for b in row.findall('.//a:blip', NAMESPACES):
            rId = b.attrib.get(f"{{{NAMESPACES['r']}}}embed")
            imgs.append((rId, rel_map.get(rId)))
        txt = ' '.join(row.itertext()).strip()
        if imgs:
            print(f"Row {r_idx}: imgs={imgs} txt='{txt[:80]}'")
