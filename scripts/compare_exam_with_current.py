import json
import re

with open('src/data/questions.json', encoding='utf-8') as f:
    current_questions = json.load(f)

with open('exam_doc_dump.txt', encoding='utf-8') as f:
    lines = f.readlines()

blocks_slices = [
    (1, "Клиническая терминология", 1, 149),
    (2, "Анатомические термины", 149, 210),
    (3, "Фармацевтическая лексика", 210, 316),
    (4, "Структура рецепта и требования к оформлению записи", 316, 356),
    (5, "Грамматика", 356, 387),
    (6, "Фонетика. Правила чтения. Ударение.", 387, len(lines))
]

print("=" * 70)
print("COMPARING EXAM.DOCX WITH CURRENT QUESTIONS.JSON")
print("=" * 70)

for b_id, b_name, start_l, end_l in blocks_slices:
    b_curr = [q for q in current_questions if q['blockId'] == b_id]
    print(f"\n--- BLOCK {b_id}: {b_name} ---")
    print(f"Current questions in bank: {len(b_curr)}")
    
    # Let's inspect all lines in exam_doc_dump.txt for this block
    b_lines = lines[start_l:end_l]
    
    # Find numbered items or questions in b_lines
    items = []
    curr_item = None
    for l_idx, l in enumerate(b_lines):
        line_num = start_l + l_idx
        text = l.strip()
        # Look for e.g. "P#0005: 1. ..." or similar
        m = re.match(r'^P#(\d+):\s*(.*)', text)
        if not m:
            continue
        p_id = int(m.group(1))
        p_content = m.group(2)
        
        # Check if line starts with a number like "1.", "24.", etc.
        m_num = re.match(r'^(\d+)[\.\)]\s*(.*)', p_content)
        # Check if line is "ЗАДАНИЕ:"
        is_task = p_content.startswith('ЗАДАНИЕ:') or p_content.startswith('Установит') or p_content.startswith('Укажите')
        
        if m_num or is_task:
            if curr_item:
                items.append(curr_item)
            curr_item = {
                'line_num': line_num,
                'p_id': p_id,
                'header': p_content,
                'lines': [(p_id, p_content)]
            }
        else:
            if curr_item:
                curr_item['lines'].append((p_id, p_content))
            else:
                # header or preliminary line
                pass
    if curr_item:
        items.append(curr_item)
        
    print(f"Items found in exam.docx: {len(items)}")
    for idx, it in enumerate(items):
        hl = [l for _, l in it['lines'] if 'HIGHLIGHTS:' in l]
        print(f"  Item {idx+1} (Line {it['line_num']}): {it['header'][:70]} | Lines: {len(it['lines'])} | HL: {len(hl)}")

