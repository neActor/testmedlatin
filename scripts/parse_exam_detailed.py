import zipfile
import xml.etree.ElementTree as ET
import os

NAMESPACES = {
    'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main',
    'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
    'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
}

# 1. Extract media
os.makedirs('media_exam', exist_ok=True)
with zipfile.ZipFile('экзамен.docx') as z:
    for name in z.namelist():
        if name.startswith('word/media/'):
            base = os.path.basename(name)
            out_path = os.path.join('media_exam', base)
            with open(out_path, 'wb') as f:
                f.write(z.read(name))
            print(f"Extracted {name} -> {out_path} ({os.path.getsize(out_path)} bytes)")

# 2. Extract rels to map rId -> target media
rels = {}
with zipfile.ZipFile('экзамен.docx') as z:
    try:
        rels_tree = ET.fromstring(z.read('word/_rels/document.xml.rels'))
        for rel in rels_tree:
            r_id = rel.attrib.get('Id')
            target = rel.attrib.get('Target')
            rels[r_id] = target
    except Exception as e:
        print("Error reading rels:", e)

print(f"Loaded {len(rels)} relationships.")

# 3. Parse document body
with zipfile.ZipFile('экзамен.docx') as z:
    tree = ET.fromstring(z.read('word/document.xml'))
    body = tree.find('w:body', NAMESPACES)

    elements = []
    
    # We walk through children of body in order (p or tbl)
    for child in body:
        tag = child.tag.split('}')[-1]
        if tag == 'p':
            runs = []
            for r in child.findall('.//w:r', NAMESPACES):
                h = r.find('.//w:highlight', NAMESPACES)
                hl_val = h.attrib.get(f"{{{NAMESPACES['w']}}}val") if h is not None else None
                color = r.find('.//w:color', NAMESPACES)
                color_val = color.attrib.get(f"{{{NAMESPACES['w']}}}val") if color is not None else None
                shd = r.find('.//w:shd', NAMESPACES)
                shd_val = shd.attrib.get(f"{{{NAMESPACES['w']}}}fill") if shd is not None else None
                
                text = "".join(r.itertext())
                runs.append({
                    'text': text,
                    'highlight': hl_val,
                    'color': color_val,
                    'shading': shd_val
                })
            
            # Drawings / blip images
            blips = child.findall('.//a:blip', NAMESPACES)
            blip_targets = []
            for blip in blips:
                embed_id = blip.attrib.get(f"{{{NAMESPACES['r']}}}embed")
                if embed_id in rels:
                    blip_targets.append(rels[embed_id])
                else:
                    blip_targets.append(embed_id)

            full_text = "".join(r['text'] for r in runs).strip()
            elements.append({
                'type': 'p',
                'text': full_text,
                'runs': runs,
                'images': blip_targets
            })
            
        elif tag == 'tbl':
            # Extract table cells
            rows_data = []
            for row in child.findall('.//w:tr', NAMESPACES):
                row_cells = []
                for cell in row.findall('.//w:tc', NAMESPACES):
                    cell_runs = []
                    for r in cell.findall('.//w:r', NAMESPACES):
                        h = r.find('.//w:highlight', NAMESPACES)
                        hl_val = h.attrib.get(f"{{{NAMESPACES['w']}}}val") if h is not None else None
                        color = r.find('.//w:color', NAMESPACES)
                        color_val = color.attrib.get(f"{{{NAMESPACES['w']}}}val") if color is not None else None
                        shd = r.find('.//w:shd', NAMESPACES)
                        shd_val = shd.attrib.get(f"{{{NAMESPACES['w']}}}fill") if shd is not None else None
                        text = "".join(r.itertext())
                        cell_runs.append({
                            'text': text,
                            'highlight': hl_val,
                            'color': color_val,
                            'shading': shd_val
                        })
                    blips = cell.findall('.//a:blip', NAMESPACES)
                    blip_targets = [rels.get(b.attrib.get(f"{{{NAMESPACES['r']}}}embed")) for b in blips]
                    cell_text = "".join(r['text'] for r in cell_runs).strip()
                    row_cells.append({
                        'text': cell_text,
                        'runs': cell_runs,
                        'images': blip_targets
                    })
                rows_data.append(row_cells)
            elements.append({
                'type': 'tbl',
                'rows': rows_data
            })

with open('exam_doc_dump.txt', 'w', encoding='utf-8') as f:
    for idx, el in enumerate(elements):
        if el['type'] == 'p':
            hl_list = [f"{r['text']} [hl={r['highlight']}|c={r['color']}|shd={r['shading']}]" for r in el['runs'] if r['highlight'] or r['color'] or r['shading']]
            hl_str = f" | HIGHLIGHTS: {hl_list}" if hl_list else ""
            img_str = f" | IMAGES: {el['images']}" if el['images'] else ""
            f.write(f"P#{idx:04d}: {el['text']}{hl_str}{img_str}\n")
        elif el['type'] == 'tbl':
            f.write(f"TBL#{idx:04d} with {len(el['rows'])} rows:\n")
            for r_idx, row in enumerate(el['rows']):
                row_str = " | ".join(f"[{c['text']} img={c['images']}]" for c in row)
                f.write(f"   Row {r_idx}: {row_str}\n")

print(f"Total elements written to exam_doc_dump.txt: {len(elements)}")
