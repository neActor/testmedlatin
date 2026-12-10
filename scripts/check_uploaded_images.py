from PIL import Image

img1_path = 'C:/Users/RomanTk/.gemini/antigravity/brain/7809de20-5550-4702-bf9f-aa31fa79f8c7/.user_uploaded/media_1795349046855_f60c6de1.jpg'
img2_path = 'C:/Users/RomanTk/.gemini/antigravity/brain/7809de20-5550-4702-bf9f-aa31fa79f8c7/.user_uploaded/media_1795349046857_d08be856.png'

im1 = Image.open(img1_path)
im2 = Image.open(img2_path)

print(f"Image 1: format={im1.format}, size={im1.size}, mode={im1.mode}")
print(f"Image 2: format={im2.format}, size={im2.size}, mode={im2.mode}")
