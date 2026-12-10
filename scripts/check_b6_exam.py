with open('exam_doc_dump.txt', encoding='utf-8') as f:
    lines = f.readlines()

print("=== ALL LINES OF BLOCK 6 IN EXAM.DOCX (lines 387 to end) ===")
for idx in range(387, len(lines)):
    print(f"L#{idx:03d}: {lines[idx].strip()}")
