with open('doc2_detailed_parsed.txt', encoding='utf-8') as f:
    lines = f.readlines()

import re
b4_lines = []
for l in lines:
    m = re.match(r'^#(\d+):', l)
    if m and 739 <= int(m.group(1)) < 844:
        b4_lines.append(l.strip())

for l in b4_lines:
    print(l)
