import json

with open('src/data/questions.json', encoding='utf-8') as f:
    qs = json.load(f)

b6_qs = [q for q in qs if q['blockId'] == 6]
print(f"Total questions in Block 6: {len(b6_qs)}")
print(f"Total points in Block 6: {sum(q['points'] for q in b6_qs)}")
for q in b6_qs:
    ans = str(q['correctAnswer'])
    print(f"{q['id']} | {q['type']} | {q['points']} pts | Num: {q['sourceNumber']} | Text: {q['questionText'][:50]}... | Ans: {ans[:40]}")
