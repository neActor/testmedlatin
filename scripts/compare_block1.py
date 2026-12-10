import re

def parse_block(lines, start_idx, end_idx):
    block_lines = lines[start_idx:end_idx]
    questions = []
    curr_q = None
    
    for l in block_lines:
        txt = l.split(': ', 1)[1].strip()
        # Check if line starts with question number: e.g. "1. " or "24. "
        m = re.match(r'^(\d+)\.\s*(.*)', txt)
        if m:
            q_num = int(m.group(1))
            q_text = m.group(2)
            # If curr_q exists, push it
            if curr_q:
                questions.append(curr_q)
            curr_q = {'num': q_num, 'text': q_text, 'lines': [l], 'raw_first': txt}
        else:
            if curr_q:
                curr_q['lines'].append(l)
    if curr_q:
        questions.append(curr_q)
    return questions

with open('doc1_detailed_parsed.txt', encoding='utf-8') as f:
    d1 = f.readlines()
with open('doc2_detailed_parsed.txt', encoding='utf-8') as f:
    d2 = f.readlines()

# Block 1 boundaries:
# Doc 1: 175 to 541
# Doc 2: 1 to 367
q1 = parse_block(d1, 175, 541)
q2 = parse_block(d2, 1, 367)

print(f"Doc 1 Block 1 questions count: {len(q1)}")
print(f"Doc 2 Block 1 questions count: {len(q2)}")

print("Doc 1 Block 1 question numbers:", [q['num'] for q in q1])
print("Doc 2 Block 1 question numbers:", [q['num'] for q in q2])
