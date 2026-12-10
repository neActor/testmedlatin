with open('doc1_detailed_parsed.txt', encoding='utf-8') as f:
    lines = f.readlines()

for i, l in enumerate(lines):
    if any(k in l for k in ['ВПИСАТЬ НА ЛАТИНСКОМ', 'СООТНЕСЕНИЕ КАРТИНКИ']):
        print(f"Around line {i}:")
        for j in range(max(0, i-5), min(len(lines), i+15)):
            print(f"  {lines[j].strip()}")
