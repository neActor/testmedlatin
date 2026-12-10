import json
import random

# Load questions
with open('src/data/questions.json', encoding='utf-8') as f:
    questions = json.load(f)

def get_by_block(b_id):
    return [q for q in questions if q['blockId'] == b_id]

def shuffle(arr):
    res = list(arr)
    random.shuffle(res)
    return res

def generate_exam():
    selected = []
    # Block 1: 7 questions
    selected.extend(shuffle(get_by_block(1))[:7])
    
    # Block 2: 9 questions
    b2_all = get_by_block(2)
    b2_complex = shuffle([q for q in b2_all if q['points'] == 2])
    b2_graphic = shuffle([q for q in b2_all if q.get('image') and q['points'] == 1])
    b2_single = shuffle([q for q in b2_all if q['type'] == 'single_choice'])
    selected.extend(b2_complex[:4])
    selected.extend(b2_graphic[:1])
    selected.extend(b2_single[:4])
    
    # Block 3: 6 questions
    b3_non_single = shuffle([q for q in get_by_block(3) if q['type'] != 'single_choice'])
    b3_single = shuffle([q for q in get_by_block(3) if q['type'] == 'single_choice'])
    selected.extend(b3_non_single[:1])
    selected.extend(b3_single[:5])
    
    # Block 4: 4 questions
    selected.extend(shuffle(get_by_block(4))[:4])
    
    # Block 5: 2 questions
    selected.extend(shuffle(get_by_block(5))[:2])
    
    # Block 6: 2 questions
    selected.extend(shuffle(get_by_block(6))[:2])
    
    return selected

pts_list = []
lens_list = []
block_dist_list = []
for _ in range(100):
    ex = generate_exam()
    lens_list.append(len(ex))
    pts_list.append(sum(q['points'] for q in ex))
    dist = {}
    for q in ex:
        dist[q['blockId']] = dist.get(q['blockId'], 0) + 1
    block_dist_list.append(dist)

print("100 Simulated Exams:")
print(f"Questions per exam: min={min(lens_list)}, max={max(lens_list)}")
print(f"Points per exam: min={min(pts_list)}, max={max(pts_list)}, avg={sum(pts_list)/len(pts_list)}")
print(f"Block distribution in sample exam: {block_dist_list[0]}")
