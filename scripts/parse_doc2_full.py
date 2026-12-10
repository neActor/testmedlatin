import re
import json

def parse_doc2():
    with open('doc2_detailed_parsed.txt', encoding='utf-8') as f:
        lines = f.readlines()
        
    blocks_meta = [
        (1, "Клиническая терминология", 1, 367),
        (2, "Анатомические термины", 367, 479),
        (3, "Фармацевтическая лексика", 479, 739),
        (4, "Структура рецепта и требования к оформлению записи", 739, 844),
        (5, "Грамматика", 844, 917),
        (6, "Фонетика. Правила чтения. Ударение.", 917, 986)
    ]
    
    doc2_items = []
    
    for b_id, b_name, start_p, end_p in blocks_meta:
        b_lines = []
        for l in lines:
            m = re.match(r'^#(\d+): (.*)', l)
            if m:
                p_num = int(m.group(1))
                if start_p <= p_num < end_p:
                    b_lines.append((p_num, m.group(2).strip()))
                    
        # Now parse questions within block
        if b_id == 5:
            # Block 5: questions start with specific lines
            # In block 5, we have 14 questions. Let's see how they split.
            # Question prompts in Block 5:
            # 1. При составлении ...
            # В форме повелительного ...
            # При составлении согласованного ...
            # Найдите существительное первого ...
            # Определите существительное второго ...
            # Определите существительное третьего ...
            # Определите существительное четвёртого ...
            # В форме повелительного ...
            # Найдите существительное пятого ...
            # При составлении несогласованного ...
            # Определите существительное:
            # Определите прилагательное первой ...
            # Определите прилагательное второй ...
            # Определите существительное в родительном ...
            curr = None
            q_idx = 1
            for p_num, text in b_lines:
                if p_num == 844: # block header
                    continue
                # check if this is a prompt
                is_prompt = any(text.startswith(prefix) for prefix in [
                    '1. При составлении', 'В форме повелительного', 'При составлении согласованного',
                    'Найдите существительное первого', 'Определите существительное второго',
                    'Определите существительное третьего', 'Определите существительное четвёртого',
                    'Найдите существительное пятого', 'При составлении несогласованного',
                    'Определите существительное:', 'Определите прилагательное первой',
                    'Определите прилагательное второй', 'Определите существительное в родительном'
                ])
                if is_prompt:
                    if curr:
                        doc2_items.append(curr)
                    curr = {
                        'block_id': b_id,
                        'block_name': b_name,
                        'source_num': q_idx,
                        'source_num_str': str(q_idx) if q_idx == 1 else f"б/н ({q_idx})",
                        'prompt': text,
                        'options': [],
                        'p_nums': [p_num]
                    }
                    q_idx += 1
                else:
                    if curr:
                        curr['options'].append((p_num, text))
                        curr['p_nums'].append(p_num)
            if curr:
                doc2_items.append(curr)
        else:
            # Normal blocks where questions start with \d+\.
            curr = None
            for p_num, text in b_lines:
                # check if block header
                if p_num in [1, 367, 479, 739, 917]:
                    continue
                m = re.match(r'^(\d+)\.\s*(.*)', text)
                if m:
                    if curr:
                        doc2_items.append(curr)
                    curr = {
                        'block_id': b_id,
                        'block_name': b_name,
                        'source_num': int(m.group(1)),
                        'source_num_str': m.group(1),
                        'prompt': text,
                        'options': [],
                        'p_nums': [p_num]
                    }
                else:
                    if curr:
                        curr['options'].append((p_num, text))
                        curr['p_nums'].append(p_num)
            if curr:
                doc2_items.append(curr)
                
    return doc2_items

items = parse_doc2()
print(f"Total parsed items in Doc 2: {len(items)}")
for b in range(1, 7):
    b_items = [it for it in items if it['block_id'] == b]
    print(f"Block {b}: {len(b_items)} questions, source nums: {[it['source_num_str'] for it in b_items]}")
