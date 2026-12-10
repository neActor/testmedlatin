import os
from PIL import Image

print("=== IMAGES IN media_exam ===")
for i in range(1, 9):
    ext = 'jpeg' if i == 7 else 'png'
    p = f"media_exam/image{i}.{ext}"
    if os.path.exists(p):
        with Image.open(p) as img:
            print(f"{p}: format={img.format}, size={img.size}, mode={img.mode}, bytes={os.path.getsize(p)}")

print("\n=== IMAGES IN public/images/anatomy ===")
for f in sorted(os.listdir("public/images/anatomy")):
    p = os.path.join("public/images/anatomy", f)
    with Image.open(p) as img:
        print(f"{f}: format={img.format}, size={img.size}, bytes={os.path.getsize(p)}")
