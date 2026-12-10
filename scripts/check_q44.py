with open('doc2_detailed_parsed.txt', encoding='utf-8') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if '44. Определите слово' in l:
        print("=== Doc 2 around Q#44 ===")
        for j in range(max(0, i-2), min(len(lines), i+10)):
            print(lines[j].strip())
        break

with open('doc1_detailed_parsed.txt', encoding='utf-8') as f:
    lines1 = f.readlines()

for i, l in enumerate(lines1):
    if '44. Определите слово' in l:
        print("=== Doc 1 around Q#44 ===")
        for j in range(max(0, i-2), min(len(lines1), i+10)):
            print(lines1[j].strip())
        break
