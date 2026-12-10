with open('doc1_detailed_parsed.txt', encoding='utf-8') as f:
    lines = f.readlines()

print("=== Doc 1: Lines 60 to 95 ===")
for l in lines[60:95]:
    print(l.strip())
