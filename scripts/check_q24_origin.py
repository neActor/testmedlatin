with open('exam_doc_dump.txt', encoding='utf-8') as f:
    exam_lines = f.readlines()

print("--- EXAM.DOCX around Q24 ---")
for i in range(194, 202):
    print(f"{i}: {exam_lines[i].strip()}")

with open('doc2_detailed_parsed.txt', encoding='utf-8') as f:
    doc2_lines = f.readlines()

print("\n--- DOC 2 around Q24 ---")
for i, l in enumerate(doc2_lines):
    if '24.' in l and int(l[1:4]) > 400 and int(l[1:4]) < 500:
        for j in range(max(0, i-2), min(len(doc2_lines), i+5)):
            print(f"{j}: {doc2_lines[j].strip()}")

with open('doc1_dump.txt', encoding='utf-8') as f:
    doc1_lines = f.readlines()

print("\n--- DOC 1 around Q24 ---")
for i, l in enumerate(doc1_lines):
    if '24.' in l and i > 600 and i < 700:
        for j in range(max(0, i-2), min(len(doc1_lines), j+5)):
            print(f"{j}: {doc1_lines[j].strip()}")
