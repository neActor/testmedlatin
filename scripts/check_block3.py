import re

def inspect_block3_questions():
    with open('doc2_detailed_parsed.txt', encoding='utf-8') as f:
        lines = f.readlines()
    
    b3_lines = []
    for l in lines:
        m = re.match(r'^#(\d+):', l)
        if m and 479 <= int(m.group(1)) < 739:
            b3_lines.append(l.strip())

    q_re = re.compile(r'^#\d+:\s*(\d+)\.\s*(.*)')
    current_q = None
    questions = []
    
    for l in b3_lines:
        m = q_re.match(l)
        if m:
            if current_q:
                questions.append(current_q)
            current_q = {'num': int(m.group(1)), 'text': m.group(2), 'lines': [l], 'hl': []}
        else:
            if current_q:
                current_q['lines'].append(l)
        if '[HL:' in l and current_q:
            current_q['hl'].append(l)
            
    if current_q:
        questions.append(current_q)
        
    print(f"Block 3 parsed questions: {len(questions)}")
    for q in questions:
        hl_count = len(q['hl'])
        if hl_count != 1:
            print(f"Question #{q['num']} has {hl_count} HL lines: {q['hl']}")
        # check if no hl
        if hl_count == 0:
            print(f"WARNING: Question #{q['num']} has NO HL!")

inspect_block3_questions()
