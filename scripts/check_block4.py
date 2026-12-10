import zipfile
import xml.etree.ElementTree as ET

NAMESPACES = {
    'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
}

def check_block4():
    with zipfile.ZipFile('Сборник для студентов специальности СД.docx') as z:
        tree1 = ET.fromstring(z.read('word/document.xml'))
        paras1 = ["".join(p.itertext()).strip() for p in tree1.iter(f"{{{NAMESPACES['w']}}}p") if "".join(p.itertext()).strip()]
    
    with zipfile.ZipFile('Артем -исправлены  Экзаменационные задания по латинскому языку.docx') as z:
        tree2 = ET.fromstring(z.read('word/document.xml'))
        paras2 = ["".join(p.itertext()).strip() for p in tree2.iter(f"{{{NAMESPACES['w']}}}p") if "".join(p.itertext()).strip()]

    print("Checking 'ПРОЧИТАЙТЕ' in Doc 1:")
    for i, p in enumerate(paras1):
        if 'прочитайте' in p.lower():
            print(f"Doc1 [{i}]: {p}")
            # print next 10 paras
            for j in range(i+1, min(i+15, len(paras1))):
                print(f"   [{j}] {paras1[j]}")
            break

    print("\nChecking 'ПРОЧИТАЙТЕ' in Doc 2:")
    found = False
    for i, p in enumerate(paras2):
        if 'прочитайте' in p.lower():
            print(f"Doc2 [{i}]: {p}")
            found = True
    if not found:
        print("NOT FOUND in Doc 2!")

check_block4()
