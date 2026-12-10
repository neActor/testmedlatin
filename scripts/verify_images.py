import os
import hashlib

def get_hash(path):
    with open(path, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()

images_to_check = [
    ('b2_q27', 'exam_mandibula.png', 'media_exam/image1.png', 'Mandibula'),
    ('b2_q28', 'exam_humerus.png', 'media_exam/image2.png', 'Humerus'),
    ('b2_q29', 'exam_orbita.png', 'media_exam/image3.png', 'Orbita'),
    ('b2_q30_1', 'exam_patella.png', 'media_exam/image4.png', 'Patella'),
    ('b2_q30_2', 'exam_sternum.png', 'media_exam/image5.png', 'Sternum'),
    ('b2_q30_3', 'exam_lien.png', 'media_exam/image6.png', 'Lien'),
    ('b6_q10', 'rebus_cavitas.jpeg', 'media_exam/image7.jpeg', 'cavitas'),
    ('b6_q11', 'rebus_duodenum.png', 'media_exam/image8.png', 'duodenum'),
]

print("=== CHECKING GRAPHIC ASSETS INTEGRITY ===")
for qid, filename, media_orig, expected_term in images_to_check:
    pub_path = os.path.join('public', 'images', 'anatomy', filename)
    dist_path = os.path.join('dist', 'images', 'anatomy', filename)
    
    pub_exists = os.path.exists(pub_path)
    dist_exists = os.path.exists(dist_path)
    media_exists = os.path.exists(media_orig)
    
    pub_size = os.path.getsize(pub_path) if pub_exists else 0
    dist_size = os.path.getsize(dist_path) if dist_exists else 0
    media_size = os.path.getsize(media_orig) if media_exists else 0
    
    # Hash check between public and original docx media
    hash_match = False
    if pub_exists and media_exists:
        hash_match = (get_hash(pub_path) == get_hash(media_orig))
        
    dist_hash_match = False
    if pub_exists and dist_exists:
        dist_hash_match = (get_hash(pub_path) == get_hash(dist_path))
        
    print(f"[{qid}] {filename} -> Term: {expected_term}")
    print(f"  Public: exists={pub_exists}, size={pub_size}")
    print(f"  Dist:   exists={dist_exists}, size={dist_size}")
    print(f"  Original hash match: {hash_match} (original size: {media_size})")
    print(f"  Dist hash match:     {dist_hash_match}")
