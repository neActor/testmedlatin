import json

with open('src/data/questions.json', encoding='utf-8') as f:
    bank = {q['id']: q for q in json.load(f)}

print("=== b1_q21 ===")
print("Bank:", bank['b1_q21'])
with open('exam_doc_dump.txt', encoding='utf-8') as f:
    lines = f.readlines()
print("Exam lines 42-44:", lines[42:45])

print("\n=== b3_q17 ===")
print("Bank:", bank['b3_q17'])
for idx, l in enumerate(lines[210:316]):
    if '17.' in l:
        print(f"Exam lines {idx}:", lines[210+idx:210+idx+3])

print("\n=== b4_q01 ===")
print("Bank:", bank['b4_q01'])
print("Exam lines 316-320:", lines[316:320])
