import json
import re

with open('src/data/questions.json', encoding='utf-8') as f:
    bank = json.load(f)

with open('exam_doc_dump.txt', encoding='utf-8') as f:
    lines = f.readlines()

print("Auditing all questions in exam_doc_dump.txt...")

# Let's see all items in exam_doc_dump.txt with their line numbers
items = []
curr = None
for idx, l in enumerate(lines):
    l_str = l.strip()
    m = re.match(r'^P#\d+:\s*(\d+)[\.\)]\s*(.*)', l_str)
    is_special = any(l_str.startswith(k) for k in [
        'P#0204: ЗАДАНИЕ:', 'P#0207: ЗАДАНИЕ:',
        'P#0417: Установить', 'P#0424: В данном ребусе',
        'P#0430: Установите', 'P#0432: Укажите'
    ])
    if m or is_special:
        if curr:
            items.append(curr)
        curr = {'idx': idx, 'line': l_str, 'content': [l_str]}
    else:
        if curr:
            curr['content'].append(l_str)

if curr:
    items.append(curr)

print(f"Total extracted question units in exam.docx: {len(items)}")
for i, it in enumerate(items):
    # Print if line is outside normal 1..N
    hl = [c for c in it['content'] if 'HIGHLIGHTS:' in c]
    # print sample
    if i in [0, 71, 72, 97, 98, 149, 150, 164, 165, 178, 179, 180, 181, 182, 183, 184, 185, 186]:
        print(f"Item {i+1} (Line {it['idx']}): {it['line'][:80]} | HL={len(hl)}")

