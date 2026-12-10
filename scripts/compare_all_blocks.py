import re
import json

def get_block_lines(filename, start_p, end_p):
    with open(filename, encoding='utf-8') as f:
        lines = f.readlines()
    res = []
    for l in lines:
        m = re.match(r'^#(\d+):', l)
        if m:
            p_num = int(m.group(1))
            if start_p <= p_num < end_p:
                res.append(l)
    return res

# Let's inspect block ranges
doc1_ranges = {
    1: (175, 541),
    2: (541, 682),
    3: (682, 945),
    4: (945, 1393),
    5: (1393, 1467),
    6: (1467, 1533)
}

doc2_ranges = {
    1: (1, 367),
    2: (367, 479),
    3: (479, 739),
    4: (739, 844),
    5: (844, 917),
    6: (917, 986)
}

def analyze_block_questions(b_num):
    print(f"\n=======================================================")
    print(f"               ANALYZING BLOCK {b_num}")
    print(f"=======================================================")
    
    l1 = get_block_lines('doc1_detailed_parsed.txt', *doc1_ranges[b_num])
    l2 = get_block_lines('doc2_detailed_parsed.txt', *doc2_ranges[b_num])
    
    print(f"Doc 1 lines: {len(l1)}, Doc 2 lines: {len(l2)}")
    
    # Let's see all lines that start with numbers in l1 and l2
    q_re = re.compile(r'^#\d+:\s*(\d+)\.\s*(.*)')
    
    q1_starts = []
    for idx, l in enumerate(l1):
        m = q_re.match(l)
        if m:
            q1_starts.append((int(m.group(1)), m.group(2)[:50], idx, l.strip()))
            
    q2_starts = []
    for idx, l in enumerate(l2):
        m = q_re.match(l)
        if m:
            q2_starts.append((int(m.group(1)), m.group(2)[:50], idx, l.strip()))
            
    print(f"Doc 1 numbered items count: {len(q1_starts)}")
    print(f"Doc 2 numbered items count: {len(q2_starts)}")
    print(f"Doc 1 numbers: {[q[0] for q in q1_starts]}")
    print(f"Doc 2 numbers: {[q[0] for q in q2_starts]}")
    
    # Check for duplicates or anomalies in numbers
    nums1 = [q[0] for q in q1_starts]
    nums2 = [q[0] for q in q2_starts]
    dups1 = [n for n in set(nums1) if nums1.count(n) > 1]
    dups2 = [n for n in set(nums2) if nums2.count(n) > 1]
    if dups1:
        print(f"  Doc 1 duplicate numbers: {dups1}")
    if dups2:
        print(f"  Doc 2 duplicate numbers: {dups2}")

for b in range(1, 7):
    analyze_block_questions(b)
