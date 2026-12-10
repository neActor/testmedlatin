import json

with open('src/data/questions.json', encoding='utf-8') as f:
    qs = json.load(f)

print("Current Block 2 questions in questions.json:")
for q in qs:
    if q['blockId'] == 2:
        print(f"{q['id']} (src #{q['sourceNumber']}): {q['questionText'][:50]} | ans={q['correctAnswer']}")
