with open('doc1_detailed_parsed.txt', encoding='utf-8') as f:
    d1 = f.readlines()
with open('doc2_detailed_parsed.txt', encoding='utf-8') as f:
    d2 = f.readlines()

print("=== DOC 1 BLOCK 5 ALL LINES ===")
import re
for l in d1:
    m = re.match(r'^#(\d+):', l)
    if m and 1393 <= int(m.group(1)) < 1467:
        print(l.strip())

print("\n=== DOC 2 BLOCK 5 ALL LINES ===")
for l in d2:
    m = re.match(r'^#(\d+):', l)
    if m and 844 <= int(m.group(1)) < 917:
        print(l.strip())
