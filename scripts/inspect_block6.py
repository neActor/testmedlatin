import re

def inspect_block6():
    with open('doc2_detailed_parsed.txt', encoding='utf-8') as f:
        lines = f.readlines()
    
    b_lines = []
    for l in lines:
        m = re.match(r'^#(\d+):', l)
        if m and 917 <= int(m.group(1)) < 965:
            b_lines.append(l.strip())
            
    print("\n--- DETAIL FOR BLOCK 6 ---")
    for l in b_lines:
        print(l)

inspect_block6()
