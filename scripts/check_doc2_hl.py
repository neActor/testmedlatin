import zipfile
import xml.etree.ElementTree as ET
import re

NAMESPACES = {
    'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
}

def load_doc2_parsed():
    with open('doc2_detailed_parsed.txt', encoding='utf-8') as f:
        lines = f.readlines()
    return lines

def analyze_all_doc2_questions():
    lines = load_doc2_parsed()
    
    # Block split lines in doc2:
    # #001: Клиническая терминология
    # #367: Анатомические термины
    # #479: Фармацевтическая лексика
    # #739: Структура рецепта и требования к оформлению записи
    # #844: Грамматика
    # #917: Фонетика. Правила чтения. Ударение.
    
    blocks = [
        (1, "Клиническая терминология", 1, 367),
        (2, "Анатомические термины", 367, 479),
        (3, "Фармацевтическая лексика", 479, 739),
        (4, "Структура рецепта и требования к оформлению записи", 739, 844),
        (5, "Грамматика", 844, 917),
        (6, "Фонетика. Правила чтения. Ударение.", 917, 986)
    ]
    
    for b_num, b_name, start_p, end_p in blocks:
        print(f"\n==================== BLOCK {b_num}: {b_name} ====================")
        b_lines = []
        for l in lines:
            m = re.match(r'^#(\d+):', l)
            if m:
                p_num = int(m.group(1))
                if start_p <= p_num < end_p:
                    b_lines.append((p_num, l))
        
        # Now let's group by question in this block
        # For block 5, questions don't all have numbers, so we handle each block's structure
        print(f"Total lines in block {b_num}: {len(b_lines)}")
        
        # Check all lines with [HL: ...]
        hl_count = sum(1 for p_num, l in b_lines if '[HL:' in l)
        print(f"Lines with yellow highlight: {hl_count}")

analyze_all_doc2_questions()
