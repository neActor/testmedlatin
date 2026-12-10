import json
import re

with open('src/data/questions.json', encoding='utf-8') as f:
    bank_questions = json.load(f)

with open('exam_doc_dump.txt', encoding='utf-8') as f:
    lines = f.readlines()

def clean_hl(hl_str):
    # Extracts the text inside '... [hl=yellow...]'
    matches = re.findall(r"'([^']+)\s+\[hl=yellow", hl_str)
    if not matches:
        matches = re.findall(r"'([^']*)\[hl=yellow", hl_str)
    return "".join(matches).strip()

blocks_slices = [
    (1, 1, 149),
    (2, 149, 210),
    (3, 210, 316),
    (4, 316, 356),
    (5, 356, 387),
    (6, 387, len(lines))
]

for b_id, s_l, e_l in blocks_slices:
    print(f"\n=================== BLOCK {b_id} ===================")
    b_bank = {q['sourceNumber']: q for q in bank_questions if q['blockId'] == b_id}
    b_lines = lines[s_l:e_l]
    
    i = 0
    while i < len(b_lines):
        l = b_lines[i].strip()
        m = re.search(r'P#\d+:\s*(\d+)[\.\)]\s*(.*)', l)
        if m:
            num = m.group(1)
            prompt_start = m.group(2)
            j = i + 1
            hl_texts = []
            full_item_lines = [l]
            while j < len(b_lines):
                next_l = b_lines[j].strip()
                if re.search(r'P#\d+:\s*\d+[\.\)]\s*', next_l) or 'ЗАДАНИЕ:' in next_l or 'Установит' in next_l or 'Укажите' in next_l or 'В данном ребусе' in next_l:
                    break
                full_item_lines.append(next_l)
                if 'HIGHLIGHTS:' in next_l and 'hl=yellow' in next_l:
                    hl_texts.append(clean_hl(next_l))
                j += 1
            
            bank_q = b_bank.get(num)
            if not bank_q:
                print(f"  [NEW IN EXAM] Q#{num}: {prompt_start[:60]} -> HL: {hl_texts}")
            else:
                pass
            i = j
        else:
            if 'ЗАДАНИЕ:' in l or 'Установит' in l or 'Укажите' in l or 'В данном ребусе' in l:
                print(f"  [SPECIAL ITEM] Line {s_l + i}: {l[:80]}")
            i += 1

