import json
import re

with open('src/data/questions.json', encoding='utf-8') as f:
    bank_questions = json.load(f)

with open('exam_doc_dump.txt', encoding='utf-8') as f:
    lines = f.readlines()

def clean_hl(hl_str):
    matches = re.findall(r"'([^']+)\s+\[hl=yellow", hl_str)
    if not matches:
        matches = re.findall(r"'([^']*)\[hl=yellow", hl_str)
    return "".join(matches).strip()

print("=" * 70)
print("COMPREHENSIVE BLOCK-BY-BLOCK COMPARISON")
print("=" * 70)

# Let's inspect Block 1
b1_bank = [q for q in bank_questions if q['blockId'] == 1]
print(f"Bank Block 1: {len(b1_bank)} questions")

# In exam_doc_dump.txt, lines 2 to 148:
b1_exam = []
for idx in range(2, 149, 2):
    p_line = lines[idx].strip()
    a_line = lines[idx+1].strip() if idx+1 < 149 else ""
    b1_exam.append((p_line, a_line))

print(f"Exam Block 1: {len(b1_exam)} questions")

for i in range(len(b1_bank)):
    bq = b1_bank[i]
    ep, ea = b1_exam[i]
    ehl = clean_hl(ea)
    # Check if correctAnswer matches or is contained in ehl
    c_ans = str(bq['correctAnswer'])
    # Check normalized
    c_norm = c_ans.lower().replace(' ', '')
    e_norm = ehl.lower().replace(' ', '')
    match = (c_norm in e_norm) or (e_norm in c_norm)
    if not match:
        print(f"B1 Q{i+1} mismatch! Bank ID={bq['id']} ({bq['sourceNumber']}): prompt='{bq['questionText'][:30]}'")
        print(f"   Bank ans: '{c_ans}'")
        print(f"   Exam prompt: '{ep[:40]}'")
        print(f"   Exam ans: '{ehl}'")

print("Block 1 check complete.")

# Let's inspect Block 3
b3_bank = [q for q in bank_questions if q['blockId'] == 3]
print(f"\nBank Block 3: {len(b3_bank)} questions")
b3_lines = lines[210:316]
b3_exam = []
idx = 1
while idx < len(b3_lines):
    l = b3_lines[idx].strip()
    if re.search(r'P#\d+:\s*\d+[\.\)]', l):
        next_l = b3_lines[idx+1].strip() if idx+1 < len(b3_lines) else ""
        b3_exam.append((l, next_l))
        idx += 2
    else:
        idx += 1

print(f"Exam Block 3: {len(b3_exam)} questions")
for i in range(min(len(b3_bank), len(b3_exam))):
    bq = b3_bank[i]
    ep, ea = b3_exam[i]
    ehl = clean_hl(ea)
    c_ans = str(bq['correctAnswer'])
    c_norm = c_ans.lower().replace(' ', '')
    e_norm = ehl.lower().replace(' ', '')
    match = (c_norm in e_norm) or (e_norm in c_norm)
    if not match:
        print(f"B3 Q{i+1} mismatch! Bank ID={bq['id']} ({bq['sourceNumber']}): prompt='{bq['questionText'][:30]}'")
        print(f"   Bank ans: '{c_ans}'")
        print(f"   Exam ans: '{ehl}'")

# Let's inspect Block 4
b4_bank = [q for q in bank_questions if q['blockId'] == 4]
print(f"\nBank Block 4: {len(b4_bank)} questions")
b4_lines = lines[316:356]
b4_exam = []
idx = 1
while idx < len(b4_lines):
    l = b4_lines[idx].strip()
    if re.search(r'P#\d+:\s*\d+[\.\)]', l):
        next_l = b4_lines[idx+1].strip() if idx+1 < len(b4_lines) else ""
        b4_exam.append((l, next_l))
        idx += 2
    else:
        idx += 1

print(f"Exam Block 4: {len(b4_exam)} questions")
for i in range(min(len(b4_bank), len(b4_exam))):
    bq = b4_bank[i]
    ep, ea = b4_exam[i]
    ehl = clean_hl(ea)
    c_ans = str(bq['correctAnswer'])
    c_norm = c_ans.lower().replace(' ', '')
    e_norm = ehl.lower().replace(' ', '')
    match = (c_norm in e_norm) or (e_norm in c_norm)
    if not match:
        print(f"B4 Q{i+1} mismatch! Bank ID={bq['id']} ({bq['sourceNumber']}): prompt='{bq['questionText'][:30]}'")
        print(f"   Bank ans: '{c_ans}'")
        print(f"   Exam ans: '{ehl}'")

# Let's inspect Block 5
b5_bank = [q for q in bank_questions if q['blockId'] == 5]
print(f"\nBank Block 5: {len(b5_bank)} questions")
b5_lines = lines[356:387]
b5_exam = []
idx = 1
while idx < len(b5_lines):
    l = b5_lines[idx].strip()
    if re.search(r'P#\d+:\s*\d+[\.\)]', l):
        next_l = b5_lines[idx+1].strip() if idx+1 < len(b5_lines) else ""
        b5_exam.append((l, next_l))
        idx += 2
    else:
        idx += 1

print(f"Exam Block 5: {len(b5_exam)} questions")
for i in range(min(len(b5_bank), len(b5_exam))):
    bq = b5_bank[i]
    ep, ea = b5_exam[i]
    ehl = clean_hl(ea)
    c_ans = str(bq['correctAnswer'])
    c_norm = c_ans.lower().replace(' ', '')
    e_norm = ehl.lower().replace(' ', '')
    match = (c_norm in e_norm) or (e_norm in c_norm)
    if not match:
        print(f"B5 Q{i+1} mismatch! Bank ID={bq['id']} ({bq['sourceNumber']}): prompt='{bq['questionText'][:30]}'")
        print(f"   Bank ans: '{c_ans}'")
        print(f"   Exam ans: '{ehl}'")
