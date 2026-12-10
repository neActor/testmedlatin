import json
import re

def detailed_block_analysis():
    with open('doc1_detailed_parsed.txt', encoding='utf-8') as f:
        d1_lines = f.readlines()
    with open('doc2_detailed_parsed.txt', encoding='utf-8') as f:
        d2_lines = f.readlines()

    # Let's write an exact parser for Doc 2 questions
    # Doc 2 is our authority for verified answers.
    # We will also cross-check with Doc 1.
    pass

