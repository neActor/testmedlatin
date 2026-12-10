import re

def analyze_blocks():
    with open('doc1_detailed_parsed.txt', encoding='utf-8') as f:
        doc1_lines = f.readlines()
    with open('doc2_detailed_parsed.txt', encoding='utf-8') as f:
        doc2_lines = f.readlines()

    print("=== DOC 1 BLOCK HEADERS ===")
    for line in doc1_lines:
        if any(h in line.upper() for h in ['БЛОК ЗАДАНИЙ', 'БЛОК  ЗАДАНИЙ']):
            print(line.strip())

    print("\n=== DOC 2 BLOCK HEADERS ===")
    for line in doc2_lines:
        # Check headings in Doc 2
        txt = line.split(': ', 1)[1].strip()
        if any(h in txt.lower() for h in ['клиническая терминология', 'анатомические термины', 'фармацевтическая лексика', 'структура рецепта', 'грамматика', 'фонетика']):
            if len(txt) < 120 and not txt.startswith(('a)', 'b)', 'c)', 'd)', '1.', '2.', '3.', '4.', '5.')):
                print(line.strip())

analyze_blocks()
