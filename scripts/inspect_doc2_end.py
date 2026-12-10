import zipfile
import xml.etree.ElementTree as ET

NAMESPACES = {
    'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
    'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
    'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
}

with zipfile.ZipFile('Артем -исправлены  Экзаменационные задания по латинскому языку.docx') as z:
    tree = ET.fromstring(z.read('word/document.xml'))
    body = tree.find('w:body', NAMESPACES)
    paras = body.findall('w:p', NAMESPACES)
    print(f"Total paras in body: {len(paras)}")
    for i in range(950, len(paras)):
        p = paras[i]
        txt = "".join(p.itertext()).strip()
        yellow_runs = []
        for r in p.findall('.//w:r', NAMESPACES):
            h = r.find('.//w:highlight', NAMESPACES)
            if h is not None and h.attrib.get(f"{{{NAMESPACES['w']}}}val") == 'yellow':
                yellow_runs.append("".join(r.itertext()))
        drawings = p.findall('.//w:drawing', NAMESPACES)
        print(f"P#{i}: drawings={len(drawings)} yellow={yellow_runs} txt='{txt}'")
