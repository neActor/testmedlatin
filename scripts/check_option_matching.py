import json
import re

with open('questions_dataset_preview.json', encoding='utf-8') as f:
    qs = json.load(f)

print(f"Total questions: {len(qs)}")
active = [q for q in qs if q['isActive']]
print(f"Active questions: {len(active)}")

# Let's check each question's options and correct answer
dirty_found = []
for q in active:
    # check options
    if q['type'] == 'single_choice':
        # check that correctAnswer is in options
        opt_texts = [o['text'] for o in q['options']]
        opt_fulls = [o['full_text'] for o in q['options']]
        corr = q['correctAnswer']
        if corr not in opt_texts and corr not in opt_fulls:
            dirty_found.append((q['id'], q['sourceQuestionNumber'], corr, opt_texts[:2]))
    elif q['type'] == 'multiple_choice':
        opt_texts = [o['text'] for o in q['options']]
        opt_fulls = [o['full_text'] for o in q['options']]
        corr = q['correctAnswer'] # list
        for c in corr:
            if c not in opt_texts and c not in opt_fulls:
                dirty_found.append((q['id'], q['sourceQuestionNumber'], c, opt_texts[:2]))

print(f"Issues with matching correctAnswer in options: {len(dirty_found)}")
for d in dirty_found:
    print(d)
