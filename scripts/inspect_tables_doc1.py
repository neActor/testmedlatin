import zipfile
import xml.etree.ElementTree as ET

NAMESPACES = {
    'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
    'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
    'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
}

with zipfile.ZipFile('Сборник для студентов специальности СД.docx') as z:
    tree = ET.fromstring(z.read('word/document.xml'))
    body = tree.find('w:body', NAMESPACES)
    tbls = body.findall('w:tbl', NAMESPACES)
    print(f"Total tables: {len(tbls)}")
    for t_idx, tbl in enumerate(tbls):
        print(f"\n--- TABLE {t_idx} ---")
        rows = tbl.findall('w:tr', NAMESPACES)
        print(f"Rows count: {len(rows)}")
        for r_idx, row in enumerate(rows[:10]):
            cells = row.findall('w:tc', NAMESPACES)
            cell_texts = [" ".join(c.itertext()).strip() for c in cells]
            print(f"  Row {r_idx} ({len(cells)} cells): {cell_texts}")
        if len(rows) > 10:
            print(f"  ... and {len(rows) - 10} more rows")
