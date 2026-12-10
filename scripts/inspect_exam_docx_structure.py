import docx

doc = docx.Document('экзамен.docx')

print(f"Total paragraphs in экзамен.docx: {len(doc.paragraphs)}")

for i, p in enumerate(doc.paragraphs):
    text = p.text.strip()
    if any(k in text.lower() for k in ['скелет', 'соотнесение', 'ребус', 'mandibula', 'patella', 'lien']):
        print(f"P#{i:03d}: '{text}'")
        for r in p.runs:
            if 'graphic' in r._r.xml:
                print(f"   [run has graphic]")

print("\n--- Let's inspect P#200 to P#215 ---")
for i in range(200, min(215, len(doc.paragraphs))):
    p = doc.paragraphs[i]
    r_graphics = [j for j, r in enumerate(p.runs) if 'graphic' in r._r.xml]
    print(f"P#{i:03d}: text='{p.text}' | graphics in runs: {r_graphics}")

print("\n--- Let's inspect P#420 to P#435 ---")
for i in range(420, min(435, len(doc.paragraphs))):
    p = doc.paragraphs[i]
    r_graphics = [j for j, r in enumerate(p.runs) if 'graphic' in r._r.xml]
    print(f"P#{i:03d}: text='{p.text}' | graphics in runs: {r_graphics}")
