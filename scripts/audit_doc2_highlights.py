import re
import json

def load_doc2_parsed():
    with open('doc2_detailed_parsed.txt', encoding='utf-8') as f:
        return [l.strip() for l in f]

# Let's import parse_doc2 from parse_doc2_full
from parse_doc2_full import parse_doc2

items = parse_doc2()

print("Auditing all 187 items in Doc 2 for yellow highlights:")
no_hl_items = []
multi_hl_items = []
valid_items = []

for it in items:
    # Find all HLs in prompt and options
    hl_chunks = []
    # check prompt
    m_p = re.findall(r"\[HL: (.*?)\]", it['prompt'])
    if m_p:
        hl_chunks.append(('PROMPT', m_p))
    for p_num, opt in it['options']:
        m_o = re.findall(r"\[HL: (.*?)\]", opt)
        if m_o:
            hl_chunks.append((opt, m_o))
            
    it['hl_chunks'] = hl_chunks
    if len(hl_chunks) == 0:
        no_hl_items.append(it)
    elif len(hl_chunks) > 1:
        multi_hl_items.append(it)
    else:
        valid_items.append(it)

print(f"\nItems with NO yellow highlight: {len(no_hl_items)}")
for it in no_hl_items:
    print(f"  Block {it['block_id']} ({it['block_name']}), Q#{it['source_num_str']}: {it['prompt'][:60]}")

print(f"\nItems with MULTIPLE yellow highlight lines: {len(multi_hl_items)}")
for it in multi_hl_items:
    print(f"  Block {it['block_id']} ({it['block_name']}), Q#{it['source_num_str']}: {it['prompt'][:60]} -> {len(it['hl_chunks'])} HL lines")
    for src, hl in it['hl_chunks']:
        print(f"      {src[:40]} -> {hl}")

print(f"\nItems with EXACTLY ONE yellow highlight line: {len(valid_items)}")
