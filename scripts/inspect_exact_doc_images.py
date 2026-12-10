import docx

doc = docx.Document('экзамен.docx')

print("=== DETAILED INSPECTION OF PARAGRAPHS 200 TO 215 ===")
for idx in range(204, 210):
    p = doc.paragraphs[idx]
    print(f"\n--- Paragraph {idx} ---")
    print("Text:", repr(p.text))
    for r_idx, r in enumerate(p.runs):
        print(f"  Run {r_idx}: text={repr(r.text)}, xml_has_drawing={'drawing' in r._r.xml}")
        if 'drawing' in r._r.xml:
            # find blip r:embed
            import xml.etree.ElementTree as ET
            tree = ET.fromstring(r._r.xml)
            for elem in tree.iter():
                if elem.tag.endswith('blip'):
                    print("    Embed rId:", elem.attrib)

# Let's inspect document relationships to map rId to target image
for rel in doc.part.rels.values():
    if "image" in rel.target_ref:
        print(f"Rel: {rel.rId} -> {rel.target_ref}")
