import zipfile
import xml.etree.ElementTree as ET
import os

NAMESPACES = {
    'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
    'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
    'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
    'pic': 'http://schemas.openxmlformats.org/drawingml/2006/picture',
    'v': 'urn:schemas-microsoft-com:vml'
}

def inspect_doc(filename):
    print(f"=== {filename} ===")
    with zipfile.ZipFile(filename) as z:
        tree = ET.fromstring(z.read('word/document.xml'))
        
        # Check highlights and colors
        highlights = set()
        for rPr in tree.iter(f"{{{NAMESPACES['w']}}}rPr"):
            for hl in rPr.findall('w:highlight', NAMESPACES):
                highlights.add(('highlight', hl.attrib.get(f"{{{NAMESPACES['w']}}}val")))
            for shd in rPr.findall('w:shd', NAMESPACES):
                highlights.add(('shd', shd.attrib.get(f"{{{NAMESPACES['w']}}}fill"), shd.attrib.get(f"{{{NAMESPACES['w']}}}val")))
            for color in rPr.findall('w:color', NAMESPACES):
                highlights.add(('color', color.attrib.get(f"{{{NAMESPACES['w']}}}val")))
        print("Highlights/shd/color values found:", highlights)
        
        paragraphs = tree.findall('.//w:p', NAMESPACES)
        tables = tree.findall('.//w:tbl', NAMESPACES)
        drawings = tree.findall('.//w:drawing', NAMESPACES)
        picts = tree.findall('.//w:pict', NAMESPACES)
        print(f"Paragraphs: {len(paragraphs)}, Tables: {len(tables)}, Drawings: {len(drawings)}, Picts: {len(picts)}")

inspect_doc('Сборник для студентов специальности СД.docx')
inspect_doc('Артем -исправлены  Экзаменационные задания по латинскому языку.docx')
