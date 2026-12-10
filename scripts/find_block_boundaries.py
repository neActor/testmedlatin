import re

def find_blocks(lines):
    blocks = []
    # Block titles to look for
    patterns = [
        (1, r'1\s*БЛОК.*КЛИНИЧЕСК|Клиническая терминология'),
        (2, r'2\s*БЛОК.*АНАТОМИЧЕСК|Анатомические термины'),
        (3, r'3\s*БЛОК.*ФАРМАЦЕВТ|Фармацевтическая лексика'),
        (4, r'4\s*БЛОК.*СТРУКТУРА|Структура рецепта'),
        (5, r'5\s*БЛОК.*ГРАММАТИК|Грамматика'),
        (6, r'6\s*БЛОК.*ФОНЕТИК|Фонетика'),
        (7, r'ИНФОРМАЦИОННЫЙ МАТЕРИАЛ|ГЛОССАРИЙ|Информационный материал')
    ]
    
    for i, line in enumerate(lines):
        txt = line.split(': ', 1)[1].strip()
        for b_num, pat in patterns:
            if re.search(pat, txt, re.IGNORECASE):
                # Only if not an outline / table of contents / syllabus
                if 'сборник' not in txt.lower() and 'виды заданий' not in txt.lower() and len(txt) < 120:
                    blocks.append((i, b_num, txt, line[:5]))
    return blocks

with open('doc1_detailed_parsed.txt', encoding='utf-8') as f:
    d1 = f.readlines()
with open('doc2_detailed_parsed.txt', encoding='utf-8') as f:
    d2 = f.readlines()

print("Doc 1 found headings:")
for b in find_blocks(d1):
    print(f"  Line {b[0]} (P#{b[3]}): Block {b[1]} - {b[2]}")

print("\nDoc 2 found headings:")
for b in find_blocks(d2):
    print(f"  Line {b[0]} (P#{b[3]}): Block {b[1]} - {b[2]}")
