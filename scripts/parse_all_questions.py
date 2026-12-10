import re
import json

def clean_option(raw_text):
    # Remove [HL: ...]
    text = re.sub(r'\s*\[HL:.*?\]', '', raw_text).strip()
    return text

def parse_all_questions_for_json():
    from parse_doc2_full import parse_doc2
    items = parse_doc2()
    
    parsed_questions = []
    
    for it in items:
        b_id = it['block_id']
        b_name = it['block_name']
        s_num = it['source_num']
        s_num_str = it['source_num_str']
        raw_prompt = it['prompt']
        
        # Check HLs in prompt and options
        prompt_hl = re.findall(r"\[HL: (.*?)\]", raw_prompt)
        prompt_clean = clean_option(raw_prompt)
        
        # Strip leading question number from prompt: "1. Отсутствие дыхания" -> "Отсутствие дыхания"
        # But in block 5, only the first had 1., rest didn't
        m_p = re.match(r'^\d+\.\s*(.*)', prompt_clean)
        clean_text = m_p.group(1).strip() if m_p else prompt_clean.strip()
        
        options_data = []
        correct_answers = []
        is_highlighted_in_prompt = len(prompt_hl) > 0
        
        # Check type
        # In Block 2:
        # Q22 and Q23: "Найдите лишнее по значению слово и впишите его в строку:" -> short answer!
        # Q25 and Q26: "Установите правильную последовательность слов..." -> sequence ordering!
        # In Block 3:
        # Q1: "Найдите лишнее по значению слово и впишите его в строку:" -> short answer!
        # In Block 6:
        # Q1, 2, 3, 4, 6, 7, 8: multiple choice!
        # Q5: matching task (no hl)
        
        for p_num, raw_opt in it['options']:
            hl_match = re.findall(r"\[HL: (.*?)\]", raw_opt)
            opt_clean = clean_option(raw_opt)
            is_hl = len(hl_match) > 0
            options_data.append({
                'raw': raw_opt,
                'clean': opt_clean,
                'is_hl': is_hl,
                'hl_content': hl_match
            })
            if is_hl:
                correct_answers.append(opt_clean)
                
        # Determine task type
        q_type = 'single_choice'
        if b_id == 2 and s_num in [22, 23]:
            q_type = 'short_answer'
        elif b_id == 2 and s_num in [25, 26]:
            q_type = 'sequence'
        elif b_id == 3 and s_num == 1:
            q_type = 'short_answer'
        elif b_id == 6 and s_num == 5:
            q_type = 'matching'
        elif b_id == 6 and s_num in [1, 2, 3, 4, 6, 7, 8]:
            q_type = 'multiple_choice'
            
        status = 'included'
        exclude_reason = None
        
        if b_id == 2 and s_num == 24:
            status = 'excluded'
            exclude_reason = 'Отсутствуют варианты ответов в обоих документах и отсутствует подтверждённый правильный ответ по жёлтой подсветке во 2-м документе.'
        elif b_id == 6 and s_num == 5:
            status = 'excluded'
            exclude_reason = 'Во втором документе отсутствует жёлтая подсветка для правильного ответа / соответствий (буквосочетания и звуки).'
            
        parsed_questions.append({
            'block_id': b_id,
            'block_name': b_name,
            'source_num': s_num,
            'source_num_str': s_num_str,
            'question_text': clean_text,
            'raw_prompt': raw_prompt,
            'type': q_type,
            'options': options_data,
            'correct_answers': correct_answers,
            'status': status,
            'exclude_reason': exclude_reason
        })
        
    return parsed_questions

qs = parse_all_questions_for_json()
print(f"Total parsed questions: {len(qs)}")
inc = [q for q in qs if q['status'] == 'included']
exc = [q for q in qs if q['status'] == 'excluded']
print(f"Included: {len(inc)}, Excluded: {len(exc)}")

# Check any included questions that have NO correct answer
bad_included = [q for q in inc if len(q['correct_answers']) == 0]
print(f"Included questions with 0 correct answers: {len(bad_included)}")
if bad_included:
    for b in bad_included:
        print(f"  Block {b['block_id']}, Q#{b['source_num_str']}: {b['question_text']}")
