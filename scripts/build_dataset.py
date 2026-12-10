import re
import json
import os

from parse_doc2_full import parse_doc2

def build_dataset():
    items = parse_doc2()
    
    dataset = []
    
    # We will generate clean IDs:
    # block 1: b1_q01 ... b1_q70 (handling duplicates 28 -> b1_q28_1, b1_q28_2; 63 -> b1_q63_1, b1_q63_2)
    # block 2: b2_q01 ... b2_q26
    # block 3: b3_q01 ... b3_q52
    # block 4: b4_q01 ... b4_q15
    # block 5: b5_q01 ... b5_q14
    # block 6: b6_q01 ... b6_q08
    
    seen_numbers = {}
    
    # Points according to syllabus in Doc 1:
    # Block 1:
    # выбор одного правильного ответа – 1 балл
    # установление соответствия – 2 балла
    # Block 2:
    # выбор одного правильного ответа – 1 балл
    # вписать короткий ответ – 2 балла (Q22, Q23)
    # выбор слов из перечня для составления словосочетаний – 2 балла
    # установление правильной последовательности слов – 2 балла (Q25, Q26)
    # соотнесение изображения и термина – 3 балла
    # написать короткий ответ на задание в картинках – 2 балла
    # Block 3:
    # вписать короткий ответ – 2 балла (Q1)
    # выбор одного правильного ответа – 1 балл (Q2..Q52)
    # Block 4:
    # выбор одного правильного ответа – 1 балл (Q1..Q15)
    # Block 5:
    # выбор одного правильного ответа – 1 балл (Q1..Q14)
    # Block 6:
    # выбор одного или нескольких правильных ответов – 1 балл
    # установление соответствия – 1 балл (Q5)
    
    for it in items:
        b_id = it['block_id']
        b_name = it['block_name']
        s_num = it['source_num']
        s_num_str = it['source_num_str']
        raw_prompt = it['prompt']
        
        # Track duplicate source numbers within block
        key = (b_id, s_num)
        count = seen_numbers.get(key, 0) + 1
        seen_numbers[key] = count
        
        if count == 1:
            q_id = f"b{b_id}_q{s_num:02d}"
        else:
            # duplicate number in source!
            q_id = f"b{b_id}_q{s_num:02d}_{count}"
            # also update the first one if we can, or keep it clear
            
        # Clean prompt
        prompt_clean = re.sub(r'\s*\[HL:.*?\]', '', raw_prompt).strip()
        m_p = re.match(r'^\d+\.\s*(.*)', prompt_clean)
        clean_text = m_p.group(1).strip() if m_p else prompt_clean.strip()
        
        # Parse options
        options = []
        correct_answers = []
        
        for p_num, raw_opt in it['options']:
            hl_matches = re.findall(r"\[HL: (.*?)\]", raw_opt)
            opt_clean = re.sub(r'\s*\[HL:.*?\]', '', raw_opt).strip()
            is_hl = len(hl_matches) > 0
            
            # Extract option letter / label if present (e.g. "a) calor", "a. epicardium", "1) ch")
            m_label = re.match(r'^([a-zA-Zа-яА-Я0-9][\.\)])\s*(.*)', opt_clean)
            if m_label:
                opt_label = m_label.group(1).strip()
                opt_val = m_label.group(2).strip()
            else:
                opt_label = ""
                opt_val = opt_clean
                
            options.append({
                'label': opt_label,
                'text': opt_val,
                'full_text': opt_clean,
                'is_correct': is_hl,
                'hl_chunks': hl_matches
            })
            if is_hl:
                correct_answers.append(opt_val if opt_val else opt_clean)
                
        # Type & Points
        q_type = 'single_choice'
        points = 1
        validation_settings = {'trim_whitespace': True, 'case_sensitive': False}
        
        if b_id == 2 and s_num in [22, 23]:
            q_type = 'short_answer'
            points = 2
            # For Q22: truncus, Q23: pectus
            # Clean correct answer:
            # option has: "brachium, truncus, digitus, carpus, manus [HL: 'truncus']"
            # so the correct answer is 'truncus' or 'pectus'
            hl_m = re.findall(r"\[HL: '(.*?)'\]", it['options'][0][1])
            if hl_m:
                correct_answers = [hl_m[0]]
            options = [] # short answer doesn't have multiple choice options
            clean_text = clean_text + " " + re.sub(r'\s*\[HL:.*?\]', '', it['options'][0][1]).strip()
        elif b_id == 2 and s_num in [25, 26]:
            q_type = 'sequence'
            points = 2
            # Sequence ordering
            # For Q25: щитовидная железа, толстая кишка, мочевой пузырь
            # highlighted: glandula thyroidea, intestinum crassum, vesica urinaria
            # For Q26: «ПЕРЕЛОМ ГОЛОВКИ РЕБРА»: fractura capitis costae
            if s_num == 25:
                correct_answers = ['glandula thyroidea', 'intestinum crassum', 'vesica urinaria']
                # words available to order:
                options = [
                    {'text': 'glandula'}, {'text': 'thyroidea'},
                    {'text': 'intestinum'}, {'text': 'crassum'},
                    {'text': 'vesica'}, {'text': 'urinaria'}
                ]
            elif s_num == 26:
                correct_answers = ['fractura', 'capitis', 'costae']
                options = [
                    {'text': 'capitis'}, {'text': 'costae'}, {'text': 'fractura'}
                ]
        elif b_id == 3 and s_num == 1:
            q_type = 'short_answer'
            points = 2
            # tinctura, infusum, solutio, suppositorium, decoctum [HL: 'suppositorium']
            hl_m = re.findall(r"\[HL: '(.*?)'\]", it['options'][0][1])
            if hl_m:
                correct_answers = [hl_m[0]]
            options = []
            clean_text = clean_text + " " + re.sub(r'\s*\[HL:.*?\]', '', it['options'][0][1]).strip()
        elif b_id == 6 and s_num == 5:
            q_type = 'matching'
            points = 1
        elif b_id == 6 and s_num in [1, 2, 3, 4, 6, 7, 8]:
            q_type = 'multiple_choice'
            points = 1
            
        status = 'included'
        exclude_reason = None
        if b_id == 2 and s_num == 24:
            status = 'excluded'
            exclude_reason = 'Отсутствуют варианты ответов в обоих документах и отсутствует подтверждённый правильный ответ по жёлтой подсветке во 2-м документе.'
        elif b_id == 6 and s_num == 5:
            status = 'excluded'
            exclude_reason = 'Во втором документе отсутствует жёлтая подсветка для правильного ответа / соответствий (буквосочетания и звуки).'
            
        dataset.append({
            'id': q_id,
            'sourceId': f"doc2_{it['p_nums'][0]}",
            'sourceBlock': b_name,
            'sourceQuestionNumber': s_num_str if count == 1 else f"{s_num_str} (повтор {count})",
            'blockId': b_id,
            'type': q_type,
            'questionText': clean_text,
            'options': options,
            'correctAnswer': correct_answers[0] if len(correct_answers) == 1 and q_type in ['single_choice', 'short_answer'] else correct_answers,
            'points': points,
            'image': None,
            'isActive': (status == 'included'),
            'status': status,
            'excludeReason': exclude_reason,
            'validationSettings': validation_settings
        })
        
    # Also fix duplicate ID for the first occurrence if count > 1
    for key, c in seen_numbers.items():
        if c > 1:
            b_id, s_num = key
            first_id = f"b{b_id}_q{s_num:02d}"
            # find first occurrence
            for q in dataset:
                if q['id'] == first_id:
                    q['id'] = f"b{b_id}_q{s_num:02d}_1"
                    q['sourceQuestionNumber'] = f"{s_num} (№1)"
                    break

    return dataset

dataset = build_dataset()
with open('questions_dataset_preview.json', 'w', encoding='utf-8') as f:
    json.dump(dataset, f, ensure_ascii=False, indent=2)

print(f"Generated dataset with {len(dataset)} items.")
print(f"Active items: {len([q for q in dataset if q['isActive']])}")
print(f"Excluded items: {len([q for q in dataset if not q['isActive']])}")
