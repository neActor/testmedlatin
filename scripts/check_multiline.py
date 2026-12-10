import json
import re

def inspect_multiline_prompts():
    from parse_doc2_full import parse_doc2
    items = parse_doc2()
    
    for it in items:
        # Check if options start with non-option lines
        opts = [o[1] for o in it['options']]
        non_labeled_lead = []
        for o in opts:
            m = re.match(r'^([a-zA-Zа-яА-Я0-9][\.\)])', o)
            if not m and not non_labeled_lead and not any(re.match(r'^[a-zA-Zа-яА-Я0-9][\.\)]', x) for x in opts[:opts.index(o)]):
                non_labeled_lead.append(o)
        if non_labeled_lead and any(re.match(r'^[a-zA-Zа-яА-Я0-9][\.\)]', x) for x in opts):
            print(f"Block {it['block_id']}, Q#{it['source_num_str']}: {it['prompt']}")
            print(f"   Leading non-option lines: {non_labeled_lead}")

inspect_multiline_prompts()
