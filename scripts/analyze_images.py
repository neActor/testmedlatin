import zipfile
import xml.etree.ElementTree as ET

NAMESPACES = {
    'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
    'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
    'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
    'pic': 'http://schemas.openxmlformats.org/drawingml/2006/picture',
    'v': 'urn:schemas-microsoft-com:vml',
    'pr': 'http://schemas.openxmlformats.org/package/2006/relationships'
}

def analyze_images(filename):
    print(f"\n==================== IMAGES IN {filename} ====================")
    with zipfile.ZipFile(filename) as z:
        # read rels
        rels_xml = z.read('word/_rels/document.xml.rels')
        rels_tree = ET.fromstring(rels_xml)
        rel_map = {}
        for rel in rels_tree.findall('{http://schemas.openxmlformats.org/package/2006/relationships}Relationship'):
            rel_map[rel.attrib['Id']] = rel.attrib['Target']

        # read document.xml
        doc_tree = ET.fromstring(z.read('word/document.xml'))
        body = doc_tree.find('w:body', NAMESPACES)
        
        p_index = 0
        for elem in body:
            # check paragraphs
            if elem.tag == f"{{{NAMESPACES['w']}}}p":
                p_text = "".join(elem.itertext()).strip()
                # check blip (drawings)
                blips = elem.findall('.//a:blip', NAMESPACES)
                # check v:imagedata (picts)
                imagedatas = elem.findall('.//v:imagedata', NAMESPACES)
                
                img_targets = []
                for b in blips:
                    rId = b.attrib.get(f"{{{NAMESPACES['r']}}}embed")
                    if rId and rId in rel_map:
                        img_targets.append((rId, rel_map[rId]))
                for im in imagedatas:
                    rId = im.attrib.get(f"{{{NAMESPACES['r']}}}id")
                    if rId and rId in rel_map:
                        img_targets.append((rId, rel_map[rId]))
                
                if img_targets or p_text:
                    if img_targets:
                        print(f"P#{p_index}: Text='{p_text[:80]}' Images={img_targets}")
                    elif any(k in p_text.lower() for k in ['картинк', 'изображен', 'скелет', 'соотнесение']):
                        print(f"P#{p_index}: Text='{p_text}' (No direct image tag in this paragraph)")
                p_index += 1
            elif elem.tag == f"{{{NAMESPACES['w']}}}tbl":
                print(f"TABLE at index {p_index}")
                # check if images in table
                for cell in elem.findall('.//w:tc', NAMESPACES):
                    blips = cell.findall('.//a:blip', NAMESPACES)
                    if blips:
                        for b in blips:
                            rId = b.attrib.get(f"{{{NAMESPACES['r']}}}embed")
                            print(f"  Table cell image: {rId} -> {rel_map.get(rId)}")
                p_index += 1

analyze_images('Сборник для студентов специальности СД.docx')
analyze_images('Артем -исправлены  Экзаменационные задания по латинскому языку.docx')
