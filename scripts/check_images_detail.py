import os
from PIL import Image

def analyze_image_files():
    print("Doc1 media files:")
    for f in sorted(os.listdir('media_doc1')):
        p = os.path.join('media_doc1', f)
        im = Image.open(p)
        print(f"  {f}: format={im.format}, size={im.size}, mode={im.mode}")

    print("\nDoc2 media files:")
    for f in sorted(os.listdir('media_doc2')):
        p = os.path.join('media_doc2', f)
        im = Image.open(p)
        print(f"  {f}: format={im.format}, size={im.size}, mode={im.mode}")

analyze_image_files()
