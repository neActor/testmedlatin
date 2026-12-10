import zipfile
import xml.etree.ElementTree as ET
import re

NAMESPACES = {
    'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
}

def analyze_doc2_structure():
    with zipfile.ZipFile('Артем -исправлены  Экзаменационные задания по латинскому языку.docx') as z:
        tree = ET.fromstring(z.read('word/document.xml'))
        paras = []
        for p in tree.iter(f"{{{NAMESPACES['w']}}}p"):
            txt = "".join(p.itertext()).strip()
            # check yellow
            yellow = []
            for r in p.findall('.//w:r', NAMESPACES):
                h = r.find('.//w:highlight', NAMESPACES)
                if h is not None and h.attrib.get(f"{{{NAMESPACES['w']}}}val") == 'yellow':
                    yellow.append("".join(r.itertext()))
            if txt:
                paras.append((txt, yellow))
    
    print("=== DOC 2 BLOCKS AND QUESTIONS ===")
    for i, (p, yellow) in enumerate(paras):
        if any(h in p.lower() for h in ['клиническая терминология', 'анатомические термины', 'фармацевтическая лексика', 'структура рецепта', 'грамматика', 'фонетика']):
            if len(p) < 100:
                print(f"\nBLOCK HEADER: {p}")
        elif re.match(r'^\d+\.', p):
            m = re.match(r'^(\d+)\.\s*(.*)', p)
            num = m.group(1)
            q_text = m.group(2)[:60]
            if int(num) in [1, 2, 3, 10, 20, 24, 25, 26, 30, 40, 50, 60, 70, 80]:
                print(f"  Q#{num}: {q_text} | yellow={yellow}")
        elif p.startswith("ЗАДАНИЕ"):
            print(f"  SPECIAL TASK: {p[:80]} | yellow={yellow}")

analyze_doc2_structure()
