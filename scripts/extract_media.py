import zipfile
import os

def extract_media(docx_path, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    with zipfile.ZipFile(docx_path) as z:
        for name in z.namelist():
            if name.startswith('word/media/'):
                base = os.path.basename(name)
                out_path = os.path.join(out_dir, base)
                with open(out_path, 'wb') as f:
                    f.write(z.read(name))
                print(f"Extracted {name} to {out_path} ({os.path.getsize(out_path)} bytes)")

print("=== Doc 1 media ===")
extract_media('Сборник для студентов специальности СД.docx', 'media_doc1')

print("=== Doc 2 media ===")
extract_media('Артем -исправлены  Экзаменационные задания по латинскому языку.docx', 'media_doc2')
