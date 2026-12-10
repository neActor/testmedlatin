import re

def inspect_block(b_num, start_p, end_p):
    with open('doc2_detailed_parsed.txt', encoding='utf-8') as f:
        lines = f.readlines()
    
    b_lines = []
    for l in lines:
        m = re.match(r'^#(\d+):', l)
        if m and start_p <= int(m.group(1)) < end_p:
            b_lines.append(l.strip())
            
    print(f"\n--- DETAIL FOR BLOCK {b_num} ---")
    for l in b_lines:
        print(l)

print("=== BLOCK 4 ===")
inspect_block(4, 739, 844)
