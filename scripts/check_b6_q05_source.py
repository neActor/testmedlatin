with open('exam_doc_dump.txt', encoding='utf-8') as f:
    lines = f.readlines()

print("Lines 400 to 420 in exam_doc_dump.txt:")
for i in range(400, min(425, len(lines))):
    print(f"{i}: {lines[i].strip()}")
