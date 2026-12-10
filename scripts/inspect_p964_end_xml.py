import zipfile
import xml.etree.ElementTree as ET

NAMESPACES = {
    'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
}

with zipfile.ZipFile('Артем -исправлены  Экзаменационные задания по латинскому языку.docx') as z:
    tree = ET.fromstring(z.read('word/document.xml'))
    body = tree.find('w:body', NAMESPACES)
    paras = body.findall('w:p', NAMESPACES)
    for i in range(964, len(paras)):
        xml_str = ET.tostring(paras[i], encoding='utf-8').decode('utf-8')
        print(f"--- P#{i} ---")
        print(xml_str)
