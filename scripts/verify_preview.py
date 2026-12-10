import json

with open('questions_dataset_preview.json', encoding='utf-8') as f:
    data = json.load(f)

print(f"Total questions in preview: {len(data)}")
for b_id in range(1, 7):
    b_qs = [q for q in data if q['blockId'] == b_id]
    inc = [q for q in b_qs if q['isActive']]
    exc = [q for q in b_qs if not q['isActive']]
    print(f"Block {b_id} ({b_qs[0]['sourceBlock']}): Total {len(b_qs)}, Included {len(inc)}, Excluded {len(exc)}")
    if exc:
        for eq in exc:
            print(f"   EXCLUDED: Q#{eq['sourceQuestionNumber']}: {eq['questionText']} -> {eq['excludeReason']}")
