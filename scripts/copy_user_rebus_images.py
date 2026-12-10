import shutil
import os

src_jpg = 'C:/Users/RomanTk/.gemini/antigravity/brain/7809de20-5550-4702-bf9f-aa31fa79f8c7/.user_uploaded/media_1795349046855_f60c6de1.jpg'
src_png = 'C:/Users/RomanTk/.gemini/antigravity/brain/7809de20-5550-4702-bf9f-aa31fa79f8c7/.user_uploaded/media_1795349046857_d08be856.png'

dst_jpg1 = 'public/images/anatomy/rebus_cavitas.jpg'
dst_jpg2 = 'public/images/anatomy/rebus_cavitas.jpeg'
dst_png = 'public/images/anatomy/rebus_duodenum.png'

shutil.copy2(src_jpg, dst_jpg1)
shutil.copy2(src_jpg, dst_jpg2)
shutil.copy2(src_png, dst_png)

print(f"Copied {src_jpg} -> {dst_jpg1} ({os.path.getsize(dst_jpg1)} bytes)")
print(f"Copied {src_png} -> {dst_png} ({os.path.getsize(dst_png)} bytes)")
