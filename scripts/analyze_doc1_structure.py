import zipfile
import xml.etree.ElementTree as ET
import re

NAMESPACES = {
    'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
}

def analyze_doc1_structure():
    with zipfile.ZipFile('Сборник для студентов специальности СД.docx') as z:
        tree = ET.fromstring(z.read('word/document.xml'))
        paras = []
        for p in tree.iter(f"{{{NAMESPACES['w']}}}p"):
            txt = "".join(p.itertext()).strip()
            if txt:
                paras.append(txt)
    
    print("=== DOC 1 BLOCKS AND QUESTIONS ===")
    current_block = None
    for i, p in enumerate(paras):
        if "БЛОК ЗАДАНИЙ" in p.upper() or "БЛОК  ЗАДАНИЙ" in p.upper():
            print(f"\nBLOCK HEADER: {p}")
            current_block = p
        elif re.match(r'^\d+\.', p):
            # looks like question number
            m = re.match(r'^(\d+)\.\s*(.*)', p)
            num = m.group(1)
            q_text = m.group(2)[:60]
            # print first few of each block
            if int(num) in [1, 2, 3, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]:
                print(f"  Q#{num}: {q_text}")
        elif p.startswith("ЗАДАНИЕ"):
            print(f"  SPECIAL TASK: {p[:80]}")

analyze_doc1_structure()
