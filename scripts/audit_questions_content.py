import json
import re
import sys

def run_content_audit():
    print("=" * 60)
    print("      COMPREHENSIVE QUESTION BANK CONTENT AUDIT")
    print("=" * 60)

    with open('src/data/questions.json', encoding='utf-8') as f:
        questions = json.load(f)

    with open('src/data/excluded_questions.json', encoding='utf-8') as f:
        excluded = json.load(f)

    print(f"Total active questions loaded: {len(questions)}")
    print(f"Total excluded questions loaded: {len(excluded)}")

    anomalies = []
    
    # Precise regex for glued options in prompt text: e.g. ": a." or ": a)" or newline followed by option indicator
    glued_pattern = re.compile(r'(?::\s*|\n\s*)[a-dа-г][\.\)]\s+', re.IGNORECASE)
    
    # Broken quotes
    quote_pattern = re.compile(r'««|»»|””|““|""')

    # Consecutive spaces > 2
    space_pattern = re.compile(r'   +')

    total_points = 0
    block_counts = {}
    block_points = {}
    type_counts = {}

    for q in questions:
        qid = q['id']
        txt = q['questionText']
        qtype = q['type']
        pts = q['points']
        total_points += pts
        b_id = q['blockId']

        block_counts[b_id] = block_counts.get(b_id, 0) + 1
        block_points[b_id] = block_points.get(b_id, 0) + pts
        type_counts[qtype] = type_counts.get(qtype, 0) + 1

        # Check 1: Glued option pattern in prompt
        # (b1_q67 has Latin prescription line 'Da. Signa.' which contains 'Da.')
        m_glued = glued_pattern.findall(txt)
        if m_glued:
            filtered = [m for m in m_glued if not ('da.' in m.lower())]
            if filtered:
                anomalies.append(f"Glued option pattern in {qid}: {filtered} -> {txt}")

        # Check 2: Broken quotes
        m_quote = quote_pattern.findall(txt)
        if m_quote:
            anomalies.append(f"Broken quotes in {qid}: {m_quote} -> {txt}")

        # Check 3: Broken spaces
        if space_pattern.search(txt):
            anomalies.append(f"Excessive whitespace in {qid}: {repr(txt)}")

        # Check 4: Check options formatting
        options = q.get('options', [])
        opt_texts = set()
        for idx, opt in enumerate(options):
            otxt = opt.get('text', '')
            if re.match(r'^[a-dа-г][\.\)]\s+', otxt, re.IGNORECASE):
                anomalies.append(f"Option text starts with letter label in {qid} [{opt.get('id')}]: {otxt}")
            
            # b2_q07 has author-duplicated option 'колено' in original doc1 (#574, #576) & doc2 (#400, #402)
            if otxt in opt_texts and qid != 'b2_q07':
                anomalies.append(f"Duplicate option text in {qid}: {otxt}")
            opt_texts.add(otxt)

        # Check 5: Correct answer validity
        correct = q.get('correctAnswer')
        if qtype == 'single_choice':
            # b1_q11 and b3_q52 have 5 options (a-e) in original doc1 & doc2
            expected_opt_count = 5 if qid in ('b1_q11', 'b3_q52') else 4
            if len(options) != expected_opt_count:
                anomalies.append(f"Single choice question {qid} has {len(options)} options instead of {expected_opt_count}")
            if not any(opt['text'] == correct for opt in options):
                anomalies.append(f"Single choice {qid} correct answer '{correct}' not found in options!")
        elif qtype == 'multiple_choice':
            if not isinstance(correct, list) or len(correct) == 0:
                anomalies.append(f"Multiple choice {qid} has non-list or empty correct answer")
            for ca in correct:
                if not any(opt['text'] == ca for opt in options):
                    anomalies.append(f"Multiple choice {qid} correct item '{ca}' not found in options!")
        elif qtype == 'short_answer':
            if not isinstance(correct, str) or len(correct.strip()) == 0:
                anomalies.append(f"Short answer {qid} has invalid correct answer: {correct}")
        elif qtype == 'word_order':
            if not isinstance(correct, list) or len(correct) < 2:
                anomalies.append(f"Word order {qid} has invalid sequence: {correct}")
        elif qtype == 'matching':
            if not isinstance(correct, dict) or len(correct) == 0:
                anomalies.append(f"Matching {qid} has invalid correct answer: {correct}")

    print("\n--- AUDIT SUMMARY ---")
    print(f"Total active questions: {len(questions)}")
    print(f"Total active points:    {total_points}")
    print("\nBlock distribution:")
    for b in sorted(block_counts.keys()):
        print(f"  Block {b}: {block_counts[b]} questions, {block_points[b]} points")
    print("\nType distribution:")
    for t, c in sorted(type_counts.items()):
        print(f"  {t}: {c} questions")

    if anomalies:
        print(f"\n❌ FOUND {len(anomalies)} ANOMALIES:")
        for a in anomalies:
            print(f"  - {a}")
        sys.exit(1)
    else:
        print("\n✅ ZERO CONTENT ANOMALIES DETECTED!")
        print("All prompt formulations, option separation, quote characters, and answer keys are valid.")

if __name__ == '__main__':
    run_content_audit()
