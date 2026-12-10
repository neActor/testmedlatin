import re
from parse_doc2_full import parse_doc2

def compare_questions_doc1_doc2():
    # Load Doc 1 parsed lines
    with open('doc1_detailed_parsed.txt', encoding='utf-8') as f:
        d1_lines = f.readlines()
        
    doc2_items = parse_doc2()
    
    # We will look for matches of question prompts in doc 1
    discrepancies = []
    
    for it in doc2_items:
        b_id = it['block_id']
        s_num = it['source_num']
        s_str = it['source_num_str']
        prompt = it['prompt']
        prompt_clean = re.sub(r'\s*\[HL:.*?\]', '', prompt).strip()
        
        # Search in d1_lines
        found = False
        # Simplify text for fuzzy searching: remove punctuation, lowercase
        def norm(s):
            return re.sub(r'[^a-zA-Zа-яА-Я0-9]', '', s.lower())
        
        norm_p = norm(prompt_clean)
        # Search around block range in Doc 1
        for l in d1_lines:
            l_clean = re.sub(r'#\d+:\s*', '', l).strip()
            l_clean = re.sub(r'\s*\[IMAGES:.*?\]', '', l_clean).strip()
            norm_l = norm(l_clean)
            if norm_p and (norm_p in norm_l or norm_l in norm_p or (len(norm_p) > 15 and norm_p[:20] in norm_l)):
                found = True
                break
                
        if not found:
            discrepancies.append((it, prompt_clean))
            
    print(f"Total Doc 2 items compared: {len(doc2_items)}")
    print(f"Items not directly found in Doc 1 by text: {len(discrepancies)}")
    for it, p in discrepancies:
        print(f"  Block {it['block_id']}, Q#{it['source_num_str']}: {p}")

compare_questions_doc1_doc2()
