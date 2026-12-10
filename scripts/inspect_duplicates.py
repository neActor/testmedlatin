import re

def inspect_lines_matching(filename, patterns):
    with open(filename, encoding='utf-8') as f:
        lines = f.readlines()
    for l in lines:
        for p in patterns:
            if re.search(p, l):
                print(l.strip())

print("=== Doc 1 Block 1 duplicates ===")
inspect_lines_matching('doc1_detailed_parsed.txt', [r':\s*2[789]\.', r':\s*6[234]\.'])

print("\n=== Doc 2 Block 1 duplicates ===")
inspect_lines_matching('doc2_detailed_parsed.txt', [r':\s*2[789]\.', r':\s*6[234]\.'])
