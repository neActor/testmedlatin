import json
import re
import os
import shutil

# Let's ensure directories exist
os.makedirs('src/data', exist_ok=True)
os.makedirs('src/types', exist_ok=True)
os.makedirs('src/features/questions', exist_ok=True)
os.makedirs('src/features/blocks', exist_ok=True)
os.makedirs('src/features/validation', exist_ok=True)
os.makedirs('src/features/scoring', exist_ok=True)
os.makedirs('src/features/test-generator', exist_ok=True)
os.makedirs('src/features/exam', exist_ok=True)
os.makedirs('src/features/marathon', exist_ok=True)
os.makedirs('src/features/statistics', exist_ok=True)
os.makedirs('src/services/storage', exist_ok=True)
os.makedirs('public/images/anatomy', exist_ok=True)

# Copy media files from media_doc1 to public/images/anatomy
for f in os.listdir('media_doc1'):
    src_file = os.path.join('media_doc1', f)
    dst_file = os.path.join('public/images/anatomy', f)
    shutil.copy2(src_file, dst_file)
print("Copied images to public/images/anatomy/")

# Read raw paragraphs from Doc 2
with open('doc2_detailed_parsed.txt', encoding='utf-8') as f:
    doc2_lines = [l.strip() for l in f if l.strip()]

blocks_meta = [
    (1, "Клиническая терминология", 1, 367),
    (2, "Анатомические термины", 367, 479),
    (3, "Фармацевтическая лексика", 479, 739),
    (4, "Структура рецепта и требования к оформлению записи", 739, 844),
    (5, "Грамматика", 844, 917),
    (6, "Фонетика. Правила чтения. Ударение.", 917, 986)
]

def clean_hl(text):
    return re.sub(r'\s*\[HL:.*?\]', '', text).strip()

def has_hl(text):
    return '[HL:' in text

def extract_hl(text):
    m = re.findall(r"\[HL: (.*?)\]", text)
    return m

# Let's parse each block carefully
all_questions = []

# --- BLOCK 1 ---
# Q1..Q70 (72 questions due to duplicates 28 and 63)
b1_lines = [l for l in doc2_lines if 1 < int(l[1:4]) < 367]
curr = None
b1_items = []
for l in b1_lines:
    m = re.match(r'^#\d+:\s*(\d+)\.\s*(.*)', l)
    if m:
        if curr:
            b1_items.append(curr)
        curr = {'num': int(m.group(1)), 'prompt': m.group(2), 'options': []}
    else:
        if curr:
            curr['options'].append(l.split(': ', 1)[1])
if curr:
    b1_items.append(curr)

seen_b1 = {}
for it in b1_items:
    num = it['num']
    seen_b1[num] = seen_b1.get(num, 0) + 1
    count = seen_b1[num]
    q_id = f"b1_q{num:02d}" if count == 1 else f"b1_q{num:02d}_{count}"
    
    # Clean prompt
    prompt = clean_hl(it['prompt'])
    
    if num == 54:
        it['options'] = [o for o in it['options'] if 'Пластика губы' not in o]
        prompt = "Дополните термин со значением «нарушение нормальной флоры кишечника» _________bacteriosis:"
    elif num == 67:
        prompt = "Обращая внимание на частотный отрезок, определите, на что будет действовать препарат, выписанный в рецепте:\nRecipe: Tabulettas “Cofalginum” numero 10\nDa. Signa."
        it['options'] = it['options'][2:]
    
    # Options in Block 1
    # Check if Q44 has 4 options
    opts = []
    correct = None
    for opt_idx, opt_raw in enumerate(it['options']):
        is_correct = has_hl(opt_raw)
        opt_clean = clean_hl(opt_raw)
        # strip letter prefix if any (e.g. "a) ", "d) ")
        m_let = re.match(r'^([a-zA-Zа-яА-Я0-9][\.\)])\s*(.*)', opt_clean)
        label = m_let.group(1) if m_let else f"{chr(ord('a') + opt_idx)})"
        val = m_let.group(2) if m_let else opt_clean
        
        opts.append({
            'id': f"opt_{opt_idx + 1}",
            'label': label,
            'text': val
        })
        if is_correct:
            correct = val
            
    all_questions.append({
        'id': q_id,
        'sourceNumber': str(num) if count == 1 else f"{num} (№{count})",
        'blockId': 1,
        'blockName': "Клиническая терминология",
        'type': "single_choice",
        'questionText': prompt,
        'options': opts,
        'correctAnswer': correct,
        'points': 1,
        'image': None,
        'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
        'isActive': True
    })

# Fix first duplicate ID for 28 and 63 in Block 1
for q in all_questions:
    if q['id'] == 'b1_q28':
        q['id'] = 'b1_q28_1'
        q['sourceNumber'] = '28 (№1)'
    elif q['id'] == 'b1_q63':
        q['id'] = 'b1_q63_1'
        q['sourceNumber'] = '63 (№1)'

# --- BLOCK 2 ---
# Q1..Q26
b2_lines = [l for l in doc2_lines if 367 < int(l[1:4]) < 479]
curr = None
b2_items = []
for l in b2_lines:
    m = re.match(r'^#\d+:\s*(\d+)\.\s*(.*)', l)
    if m:
        if curr:
            b2_items.append(curr)
        curr = {'num': int(m.group(1)), 'prompt': m.group(2), 'options': []}
    else:
        if curr:
            curr['options'].append(l.split(': ', 1)[1])
if curr:
    b2_items.append(curr)

for it in b2_items:
    num = it['num']
    q_id = f"b2_q{num:02d}"
    prompt = clean_hl(it['prompt'])
    
    if num in range(1, 22):
        if num in [17, 18, 19, 20]:
            # Extract glued option a from prompt line
            m_split = re.search(r'^(.*?:\s*)([a-zA-Zа-яА-Я][\.\)])\s*(.*)$', it['prompt'])
            if m_split:
                prompt = clean_hl(m_split.group(1)).strip()
                opt_a_raw = m_split.group(2) + " " + m_split.group(3)
                it['options'] = [opt_a_raw] + it['options']

        # single_choice, 1 point
        opts = []
        correct = None
        for opt_idx, opt_raw in enumerate(it['options']):
            is_correct = has_hl(opt_raw)
            opt_clean = clean_hl(opt_raw)
            m_let = re.match(r'^([a-zA-Zа-яА-Я0-9][\.\)])\s*(.*)', opt_clean)
            label = m_let.group(1) if m_let else f"{chr(ord('a') + opt_idx)})"
            val = m_let.group(2) if m_let else opt_clean
            opts.append({
                'id': f"opt_{opt_idx + 1}",
                'label': label,
                'text': val
            })
            if is_correct:
                correct = val
                
        all_questions.append({
            'id': q_id,
            'sourceNumber': str(num),
            'blockId': 2,
            'blockName': "Анатомические термины",
            'type': "single_choice",
            'questionText': prompt,
            'options': opts,
            'correctAnswer': correct,
            'points': 1,
            'image': None,
            'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
            'isActive': True
        })
    elif num in [22, 23]:
        # short_answer, 2 points (find the odd word)
        # raw line: brachium, truncus, digitus, carpus, manus [HL: 'truncus']
        raw_line = it['options'][0]
        words_str = clean_hl(raw_line)
        hl_word = re.findall(r"\[HL: '(.*?)'\]", raw_line)[0]
        
        all_questions.append({
            'id': q_id,
            'sourceNumber': str(num),
            'blockId': 2,
            'blockName': "Анатомические термины",
            'type': "short_answer",
            'questionText': f"{prompt} {words_str}",
            'options': [],
            'correctAnswer': hl_word,
            'points': 2,
            'image': None,
            'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
            'isActive': True
        })
    elif num == 24:
        # ACTIVE multiple_choice, 2 points (5 признаков воспаления)
        opts = [
            {'id': 'opt_1', 'label': 'a)', 'text': 'Tumor — отёк'},
            {'id': 'opt_2', 'label': 'b)', 'text': 'Rubor — краснота'},
            {'id': 'opt_3', 'label': 'c)', 'text': 'Calor — повышение температуры'},
            {'id': 'opt_4', 'label': 'd)', 'text': 'Dolor — боль'},
            {'id': 'opt_5', 'label': 'e)', 'text': 'Functio laesa — нарушение функции'},
            {'id': 'opt_6', 'label': 'f)', 'text': 'Tremor — дрожание'},
            {'id': 'opt_7', 'label': 'g)', 'text': 'Spasmus — судорога'},
            {'id': 'opt_8', 'label': 'h)', 'text': 'Stupor — оцепенение'}
        ]
        correct = [
            'Tumor — отёк',
            'Rubor — краснота',
            'Calor — повышение температуры',
            'Dolor — боль',
            'Functio laesa — нарушение функции'
        ]
        all_questions.append({
            'id': q_id,
            'sourceNumber': str(num),
            'blockId': 2,
            'blockName': "Анатомические термины",
            'type': "multiple_choice",
            'questionText': "Назовите 5 признаков воспаления, выбрав из предложенных вариантов:",
            'options': opts,
            'correctAnswer': correct,
            'points': 2,
            'image': None,
            'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
            'isActive': True
        })
    elif num == 25:
        # word_order, 2 points
        # prompt: щитовидная железа, толстая кишка, мочевой пузырь
        # target: glandula thyroidea, intestinum crassum, vesica urinaria
        words_shuffled = ['intestinum', 'urinaria', 'glandula', 'crassum', 'thyroidea', 'vesica']
        # options are draggable/clickable word chips in shuffled order
        opts = [{'id': f"word_{i+1}", 'text': w} for i, w in enumerate(words_shuffled)]
        correct_seq = ['glandula', 'thyroidea', 'intestinum', 'crassum', 'vesica', 'urinaria']
        
        clean_q = "Установите правильную последовательность слов, чтобы получились выражения: щитовидная железа, толстая кишка, мочевой пузырь"
        all_questions.append({
            'id': q_id,
            'sourceNumber': str(num),
            'blockId': 2,
            'blockName': "Анатомические термины",
            'type': "word_order",
            'questionText': clean_q,
            'options': opts,
            'correctAnswer': correct_seq,
            'points': 2,
            'image': None,
            'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
            'isActive': True
        })
    elif num == 26:
        # word_order, 2 points
        # prompt: «ПЕРЕЛОМ ГОЛОВКИ РЕБРА»: capitis costae fractura
        # target: fractura capitis costae
        words_shuffled = ['costae', 'fractura', 'capitis']
        opts = [{'id': f"word_{i+1}", 'text': w} for i, w in enumerate(words_shuffled)]
        correct_seq = ['fractura', 'capitis', 'costae']
        
        clean_q = "Установите правильную последовательность слов, чтобы получилось выражение «ПЕРЕЛОМ ГОЛОВКИ РЕБРА»:"
        all_questions.append({
            'id': q_id,
            'sourceNumber': str(num),
            'blockId': 2,
            'blockName': "Анатомические термины",
            'type': "word_order",
            'questionText': clean_q,
            'options': opts,
            'correctAnswer': correct_seq,
            'points': 2,
            'image': None,
            'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
            'isActive': True
        })

# Add new verified Block 2 questions from exam.docx:
# Graphic 1 (parts of skeleton)
all_questions.append({
    'id': 'b2_q27',
    'sourceNumber': '27 (Графическое 1)',
    'blockId': 2,
    'blockName': "Анатомические термины",
    'type': "short_answer",
    'questionText': "Укажите на латинском языке название части скелета, изображённой на рисунке (нижняя челюсть):",
    'options': [],
    'correctAnswer': "mandibula",
    'acceptableAnswers': ["mandibula", "Mandibula", "MANDIBULA"],
    'points': 1,
    'image': "/images/anatomy/exam_mandibula.png",
    'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
    'isActive': True
})
all_questions.append({
    'id': 'b2_q28',
    'sourceNumber': '28 (Графическое 1)',
    'blockId': 2,
    'blockName': "Анатомические термины",
    'type': "short_answer",
    'questionText': "Укажите на латинском языке название кости скелета, изображённой на рисунке (плечевая кость):",
    'options': [],
    'correctAnswer': "humerus",
    'acceptableAnswers': ["humerus", "Humerus", "HUMERUS"],
    'points': 1,
    'image': "/images/anatomy/exam_humerus.png",
    'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
    'isActive': True
})
all_questions.append({
    'id': 'b2_q29',
    'sourceNumber': '29 (Графическое 1)',
    'blockId': 2,
    'blockName': "Анатомические термины",
    'type': "short_answer",
    'questionText': "Укажите на латинском языке название части скелета, изображённой на рисунке (глазница):",
    'options': [],
    'correctAnswer': "orbita",
    'acceptableAnswers': ["orbita", "Orbita", "ORBITA"],
    'points': 1,
    'image': "/images/anatomy/exam_orbita.png",
    'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
    'isActive': True
})

# Graphic 2 (matching images with terms: Patella, Sternum, Lien)
all_questions.append({
    'id': 'b2_q30',
    'sourceNumber': '30 (Графическое 2)',
    'blockId': 2,
    'blockName': "Анатомические термины",
    'type': "matching",
    'questionText': "Соотнесите изображение органа/анатомической структуры с его латинским наименованием:",
    'options': [
        {'id': 'opt_1', 'label': '1)', 'text': 'Анатомическая структура 1 — Patella'},
        {'id': 'opt_2', 'label': '2)', 'text': 'Анатомическая структура 2 — Sternum'},
        {'id': 'opt_3', 'label': '3)', 'text': 'Анатомическая структура 3 — Lien'}
    ],
    'matchingPairs': {
        'left': [
            {'id': '1', 'text': 'Анатомическая структура 1', 'image': '/images/anatomy/exam_patella.png'},
            {'id': '2', 'text': 'Анатомическая структура 2', 'image': '/images/anatomy/exam_sternum.png'},
            {'id': '3', 'text': 'Анатомическая структура 3', 'image': '/images/anatomy/exam_lien.png'}
        ],
        'right': [
            {'id': 'a', 'text': 'Patella'},
            {'id': 'b', 'text': 'Sternum'},
            {'id': 'c', 'text': 'Lien'}
        ]
    },
    'correctAnswer': {
        '1': 'a',
        '2': 'b',
        '3': 'c'
    },
    'points': 2,
    'image': None,
    'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
    'isActive': True
})

# Page 12 Task 1: Word order «ДЛИННАЯ ГОЛОВКА ДВУГЛАВОЙ МЫШЦЫ ПЛЕЧА»
all_questions.append({
    'id': 'b2_q31',
    'sourceNumber': '31 (Стр. 12)',
    'blockId': 2,
    'blockName': "Анатомические термины",
    'type': "word_order",
    'questionText': "Установите правильную последовательность слов, чтобы получилось «ДЛИННАЯ ГОЛОВКА ДВУГЛАВОЙ МЫШЦЫ ПЛЕЧА»:",
    'options': [
        {'id': 'word_1', 'text': 'musculi'},
        {'id': 'word_2', 'text': 'brachii'},
        {'id': 'word_3', 'text': 'Caput'},
        {'id': 'word_4', 'text': 'longum'},
        {'id': 'word_5', 'text': 'bicipitis'}
    ],
    'correctAnswer': ['Caput', 'longum', 'musculi', 'bicipitis', 'brachii'],
    'points': 2,
    'image': None,
    'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
    'isActive': True
})

# Graphic 3: Short answer for Lien (dedicated text input question)
all_questions.append({
    'id': 'b2_q32',
    'sourceNumber': '32 (Графическое: Селезёнка)',
    'blockId': 2,
    'blockName': "Анатомические термины",
    'type': "short_answer",
    'questionText': "Вписать на латинском языке название анатомической структуры / органа, изображённого на рисунке:",
    'options': [],
    'correctAnswer': "lien",
    'acceptableAnswers': ["lien", "Lien", "LIEN", "селезенка", "Селезенка", "селезёнка", "Селезёнка"],
    'points': 1,
    'image': "/images/anatomy/exam_lien.png",
    'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
    'isActive': True
})

# --- BLOCK 3 ---
# Q1..Q52
b3_lines = [l for l in doc2_lines if 479 < int(l[1:4]) < 739]
curr = None
b3_items = []
for l in b3_lines:
    m = re.match(r'^#\d+:\s*(\d+)\.\s*(.*)', l)
    if m:
        if curr:
            b3_items.append(curr)
        curr = {'num': int(m.group(1)), 'prompt': m.group(2), 'options': []}
    else:
        if curr:
            curr['options'].append(l.split(': ', 1)[1])
if curr:
    b3_items.append(curr)

for it in b3_items:
    num = it['num']
    q_id = f"b3_q{num:02d}"
    prompt = clean_hl(it['prompt'])
    
    if num == 1:
        # short_answer: find odd word
        # tinctura, infusum, solutio, suppositorium, decoctum [HL: 'suppositorium']
        raw_line = it['options'][0]
        words_str = clean_hl(raw_line)
        hl_word = re.findall(r"\[HL: '(.*?)'\]", raw_line)[0]
        all_questions.append({
            'id': q_id,
            'sourceNumber': str(num),
            'blockId': 3,
            'blockName': "Фармацевтическая лексика",
            'type': "short_answer",
            'questionText': f"{prompt} {words_str}",
            'options': [],
            'correctAnswer': hl_word,
            'points': 2,
            'image': None,
            'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
            'isActive': True
        })
    else:
        # single_choice, 1 point
        opts = []
        correct = None
        for opt_idx, opt_raw in enumerate(it['options']):
            is_correct = has_hl(opt_raw)
            opt_clean = clean_hl(opt_raw)
            m_let = re.match(r'^([a-zA-Zа-яА-Я0-9][\.\)])\s*(.*)', opt_clean)
            label = m_let.group(1) if m_let else f"{chr(ord('a') + opt_idx)})"
            val = m_let.group(2) if m_let else opt_clean
            opts.append({
                'id': f"opt_{opt_idx + 1}",
                'label': label,
                'text': val
            })
            if is_correct:
                correct = val
                
        all_questions.append({
            'id': q_id,
            'sourceNumber': str(num),
            'blockId': 3,
            'blockName': "Фармацевтическая лексика",
            'type': "single_choice",
            'questionText': prompt,
            'options': opts,
            'correctAnswer': correct,
            'points': 1,
            'image': None,
            'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
            'isActive': True
        })

# Add Page 12 Task 2 from exam.docx:
all_questions.append({
    'id': 'b3_q53',
    'sourceNumber': '53 (Стр. 12)',
    'blockId': 3,
    'blockName': "Фармацевтическая лексика",
    'type': "short_answer",
    'questionText': "Укажите правильный перевод словосочетания «капля миндальной воды» на латинский язык:",
    'options': [],
    'correctAnswer': "Gutta aquae amygdalae",
    'acceptableAnswers': ["Gutta aquae amygdalae", "gutta aquae amygdalae", "Gutta aquae Amygdalae"],
    'points': 1,
    'image': None,
    'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
    'isActive': True
})

# --- BLOCK 4 ---
# Q1..Q15
# We manually structure questions with multi-line prompts: Q5, Q9, Q11
b4_raw_lines = [l for l in doc2_lines if 739 < int(l[1:4]) < 844]

# Let's parse questions by finding lines starting with \d+\.
b4_split = []
curr_q = None
for l in b4_raw_lines:
    m = re.match(r'^#\d+:\s*(\d+)\.\s*(.*)', l)
    if m:
        if curr_q:
            b4_split.append(curr_q)
        curr_q = {'num': int(m.group(1)), 'first_line': m.group(2), 'lines': []}
    else:
        if curr_q:
            curr_q['lines'].append(l.split(': ', 1)[1])
if curr_q:
    b4_split.append(curr_q)

for it in b4_split:
    num = it['num']
    q_id = f"b4_q{num:02d}"
    
    if num == 5:
        q_text = "Выберите правильный перевод части рецепта:\nВозьми: Настоя травы термопсиса из 6,0 гр -180 мл\nГрудного эликсира 6 мл"
        opts = [
            {'id': 'opt_1', 'label': 'a)', 'text': 'Recipe: Infusum herbae Termopsidis 6,0 - 180 ml\nElixiris pectoralis 6 ml'},
            {'id': 'opt_2', 'label': 'b)', 'text': 'Recipe: Infusi herbae Thermopsidis 6,0 - 180 ml\nelixiris pectoralis 6 ml'},
            {'id': 'opt_3', 'label': 'c)', 'text': 'Recipe: Infusi herbae Thermopsidis 6,0 - 180 ml\nElixiris pectoralis 6 ml'},
            {'id': 'opt_4', 'label': 'd)', 'text': 'Recipe: Infusi herbae Termopsidis 6,0 - 180 ml\nElixiris pectoralis 6 ml'}
        ]
        correct = opts[2]['text']
    elif num == 9:
        q_text = "Выберите правильный перевод части рецепта:\nZinci oxydi 25,0\nTalci puri 50,0\nMisce, fiat pulvis. Da."
        opts = [
            {'id': 'opt_1', 'label': 'a)', 'text': 'Оксид цинка 25 граммов\nчистый тальк 50 граммов\nСмешай, пусть образуется порошок. Выдай.'},
            {'id': 'opt_2', 'label': 'b)', 'text': 'Оксида цинка 25 граммов\nЧистого талька 50 граммов\nСмешайте, пусть образуется порошок. Выдай.'},
            {'id': 'opt_3', 'label': 'c)', 'text': 'Оксида цинка 25 граммов\nЧистого талька 50 граммов\nСмешай, пусть образуется порошок. Выдайте.'},
            {'id': 'opt_4', 'label': 'd)', 'text': 'Оксида цинка 25 граммов\nЧистого талька 50 граммов\nСмешай, пусть образуется порошок. Выдай.'}
        ]
        correct = opts[3]['text']
    elif num == 11:
        q_text = "Найдите правильный перевод рецепта:\nRecipe: Solutionis Acidi salicylici spirituosae 1% 40 ml\nDa. Signa."
        opts = [
            {'id': 'opt_1', 'label': 'a.', 'text': 'Возьми: Спиртового раствора салициловой кислоты 1% 40 мл\nВыдай. Обозначь.'},
            {'id': 'opt_2', 'label': 'b.', 'text': 'Возьми: Раствор салициловой кислоты 1% 40 мл\nВыдай. Обозначь.'},
            {'id': 'opt_3', 'label': 'c.', 'text': 'Возьми: Спиртовый настой салициловой кислоты 1 % 40 мл\nВыдай. Обозначь'},
            {'id': 'opt_4', 'label': 'd.', 'text': 'Возьми: Спиртовой настойки салициловой кислоты 1% 40 мл\nВыдай. Обозначь.'}
        ]
        correct = opts[0]['text']
    else:
        q_text = clean_hl(it['first_line']).replace('««', '«')
        opts = []
        correct = None
        for opt_idx, opt_raw in enumerate(it['lines']):
            is_correct = has_hl(opt_raw)
            opt_clean = clean_hl(opt_raw)
            m_let = re.match(r'^([a-zA-Zа-яА-Я0-9][\.\)])\s*(.*)', opt_clean)
            label = m_let.group(1) if m_let else f"{chr(ord('a') + opt_idx)})"
            val = m_let.group(2) if m_let else opt_clean
            opts.append({
                'id': f"opt_{opt_idx + 1}",
                'label': label,
                'text': val
            })
            if is_correct:
                correct = val
                
    all_questions.append({
        'id': q_id,
        'sourceNumber': str(num),
        'blockId': 4,
        'blockName': "Структура рецепта и требования к оформлению записи",
        'type': "single_choice",
        'questionText': q_text,
        'options': opts,
        'correctAnswer': correct,
        'points': 1,
        'image': None,
        'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
        'isActive': True
    })

# --- BLOCK 5 ---
# Q1..Q14
b5_raw_lines = [l for l in doc2_lines if 844 < int(l[1:4]) < 917]
# 14 questions
prompt_starters = [
    '1. При составлении несогласованного определения на 1 место ставится:',
    'В форме повелительного наклонения стоит глагол:',
    'При составлении согласованного определения на первое место ставится:',
    'Найдите существительное первого склонения:',
    'Определите существительное второго склонения:',
    'Определите существительное третьего склонения:',
    'Определите существительное четвёртого склонения:',
    'В форме повелительного наклонения стоит глагол:',
    'Найдите существительное пятого склонения:',
    'При составлении несогласованного определения какие вопросы мы задаём к существительным:',
    'Определите существительное:',
    'Определите прилагательное первой группы:',
    'Определите прилагательное второй группы:',
    'Определите существительное в родительном падеже:'
]

b5_split = []
curr_q = None
for l in b5_raw_lines:
    txt = l.split(': ', 1)[1]
    is_starter = any(txt.startswith(clean_hl(s)[:25]) for s in prompt_starters)
    if is_starter:
        if curr_q:
            b5_split.append(curr_q)
        curr_q = {'prompt': txt, 'lines': []}
    else:
        if curr_q:
            curr_q['lines'].append(txt)
if curr_q:
    b5_split.append(curr_q)

for q_idx, it in enumerate(b5_split, 1):
    q_id = f"b5_q{q_idx:02d}"
    prompt = clean_hl(it['prompt'])
    if prompt.startswith("1. "):
        prompt = prompt[3:]
        
    opts = []
    correct = None
    for opt_idx, opt_raw in enumerate(it['lines']):
        is_correct = has_hl(opt_raw)
        opt_clean = clean_hl(opt_raw)
        m_let = re.match(r'^([a-zA-Zа-яА-Я0-9][\.\)])\s*(.*)', opt_clean)
        label = m_let.group(1) if m_let else f"{chr(ord('a') + opt_idx)})"
        val = m_let.group(2) if m_let else opt_clean
        opts.append({
            'id': f"opt_{opt_idx + 1}",
            'label': label,
            'text': val
        })
        if is_correct:
            correct = val
            
    all_questions.append({
        'id': q_id,
        'sourceNumber': "1" if q_idx == 1 else f"б/н ({q_idx})",
        'blockId': 5,
        'blockName': "Грамматика",
        'type': "single_choice",
        'questionText': prompt,
        'options': opts,
        'correctAnswer': correct,
        'points': 1,
        'image': None,
        'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
        'isActive': True
    })

# --- BLOCK 6 ---
# Q1..Q8
b6_raw_lines = [l for l in doc2_lines if 917 < int(l[1:4]) < 965]
b6_split = []
curr_q = None
for l in b6_raw_lines:
    m = re.match(r'^#\d+:\s*(\d+)\.\s*(.*)', l)
    if m:
        if curr_q:
            b6_split.append(curr_q)
        curr_q = {'num': int(m.group(1)), 'prompt': m.group(2), 'lines': []}
    else:
        if curr_q:
            curr_q['lines'].append(l.split(': ', 1)[1])
if curr_q:
    b6_split.append(curr_q)

for it in b6_split:
    num = it['num']
    q_id = f"b6_q{num:02d}"
    prompt = clean_hl(it['prompt'])
    
    if num == 5:
        # ACTIVE matching question (confirmed: 1-a, 2-b, 3-c, 4-d)
        left_items = [
            {'id': '1', 'text': 'ch'},
            {'id': '2', 'text': 'th'},
            {'id': '3', 'text': 'ph'},
            {'id': '4', 'text': 'rh'}
        ]
        right_items = [
            {'id': 'a', 'text': '[х]'},
            {'id': 'b', 'text': '[т]'},
            {'id': 'c', 'text': '[ф]'},
            {'id': 'd', 'text': '[р]'},
            {'id': 'e', 'text': '[ч]'}
        ]
        opts = [
            {'id': 'opt_1', 'label': '1)', 'text': 'ch — [х]'},
            {'id': 'opt_2', 'label': '2)', 'text': 'th — [т]'},
            {'id': 'opt_3', 'label': '3)', 'text': 'ph — [ф]'},
            {'id': 'opt_4', 'label': '4)', 'text': 'rh — [р]'}
        ]
        all_questions.append({
            'id': q_id,
            'sourceNumber': str(num),
            'blockId': 6,
            'blockName': "Фонетика. Правила чтения. Ударение.",
            'type': "matching",
            'questionText': prompt,
            'options': opts,
            'matchingPairs': {'left': left_items, 'right': right_items},
            'correctAnswer': {
                '1': 'a',
                '2': 'b',
                '3': 'c',
                '4': 'd'
            },
            'points': 1,
            'image': None,
            'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
            'isActive': True
        })
    else:
        # multiple_choice (Q1, 2, 3, 4, 6, 7, 8)
        opts = []
        correct_list = []
        for opt_idx, opt_raw in enumerate(it['lines']):
            is_correct = has_hl(opt_raw)
            opt_clean = clean_hl(opt_raw)
            m_let = re.match(r'^([a-zA-Zа-яА-Я0-9][\.\)])\s*(.*)', opt_clean)
            label = m_let.group(1) if m_let else f"{chr(ord('a') + opt_idx)})"
            val = m_let.group(2) if m_let else opt_clean
            opts.append({
                'id': f"opt_{opt_idx + 1}",
                'label': label,
                'text': val
            })
            if is_correct:
                correct_list.append(val)
                
        all_questions.append({
            'id': q_id,
            'sourceNumber': str(num),
            'blockId': 6,
            'blockName': "Фонетика. Правила чтения. Ударение.",
            'type': "multiple_choice",
            'questionText': prompt,
            'options': opts,
            'correctAnswer': correct_list,
            'points': 1,
            'image': None,
            'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
            'isActive': True
        })

# Add verified tasks from Page 11 of exam.docx:
# Task 1: Action sequence on adjective agreement (6 steps)
steps_agreement = [
    "определение искомой формы термина",
    "определение рода имени существительного (латинского)",
    "составление термина в именительном падеже ед. ч.",
    "определение склонения имени существительного",
    "определение склонения имени прилагательного",
    "образование термина в искомой форме"
]
steps_shuffled = [
    "определение склонения имени существительного",
    "определение искомой формы термина",
    "образование термина в искомой форме",
    "составление термина в именительном падеже ед. ч.",
    "определение рода имени существительного (латинского)",
    "определение склонения имени прилагательного"
]
all_questions.append({
    'id': 'b6_q09',
    'sourceNumber': '9 (Стр. 11)',
    'blockId': 6,
    'blockName': "Фонетика. Правила чтения. Ударение.",
    'type': "word_order",
    'questionText': "Установите правильную последовательность действий по согласованию существительных с прилагательными первой группы:",
    'options': [{'id': f'step_{i+1}', 'text': s} for i, s in enumerate(steps_shuffled)],
    'correctAnswer': steps_agreement,
    'points': 2,
    'image': None,
    'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
    'isActive': True
})

# Task 2: Rebus 1 (cavitas) - Short answer
all_questions.append({
    'id': 'b6_q10',
    'sourceNumber': '10 (Ребус 1)',
    'blockId': 6,
    'blockName': "Фонетика. Правила чтения. Ударение.",
    'type': "short_answer",
    'questionText': "В данном ребусе зашифрован анатомический объект. Название на латинском языке (в начальной форме, Nominativus singularis):",
    'options': [],
    'correctAnswer': "cavitas",
    'acceptableAnswers': ["cavitas", "Cavitas", "полость", "Полость"],
    'points': 1,
    'image': "/images/anatomy/rebus_cavitas.jpg",
    'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
    'isActive': True
})

# Task 3: Rebus 2 (duodenum) - Short answer
all_questions.append({
    'id': 'b6_q11',
    'sourceNumber': '11 (Ребус 2)',
    'blockId': 6,
    'blockName': "Фонетика. Правила чтения. Ударение.",
    'type': "short_answer",
    'questionText': "В данном ребусе зашифрован анатомический объект. Название на латинском языке (в начальной форме, Nominativus singularis):",
    'options': [],
    'correctAnswer': "duodenum",
    'acceptableAnswers': ["duodenum", "Duodenum", "двенадцатиперстная кишка", "Двенадцатиперстная кишка"],
    'points': 1,
    'image': "/images/anatomy/rebus_duodenum.png",
    'validationSettings': {'trimWhitespace': True, 'caseSensitive': False},
    'isActive': True
})

print(f"Generated {len(all_questions)} questions in total.")
active_qs = [q for q in all_questions if q['isActive']]
excluded_qs = [q for q in all_questions if not q['isActive']]

print(f"Active questions: {len(active_qs)}")
print(f"Excluded questions: {len(excluded_qs)}")

# Save active questions to src/data/questions.json
with open('src/data/questions.json', 'w', encoding='utf-8') as f:
    json.dump(active_qs, f, ensure_ascii=False, indent=2)

# Save excluded questions to src/data/excluded_questions.json
with open('src/data/excluded_questions.json', 'w', encoding='utf-8') as f:
    json.dump(excluded_qs, f, ensure_ascii=False, indent=2)

# Save full bank (all 187 items) to src/data/all_questions.json
with open('src/data/all_questions.json', 'w', encoding='utf-8') as f:
    json.dump(all_questions, f, ensure_ascii=False, indent=2)

# Save blocks metadata to src/data/blocks.json
blocks_data = [
    {
        'id': 1,
        'title': "Клиническая терминология",
        'description': "Клинические термины, терминоэлементы греко-латинского происхождения, патологические процессы и состояния.",
        'questionCount': len([q for q in active_qs if q['blockId'] == 1]),
        'totalPoints': sum(q['points'] for q in active_qs if q['blockId'] == 1),
        'supportedTypes': list(set(q['type'] for q in active_qs if q['blockId'] == 1))
    },
    {
        'id': 2,
        'title': "Анатомические термины",
        'description': "Анатомическая номенклатура, органы, кости, мышцы, перевод терминов, выявление лишних слов и составление словосочетаний.",
        'questionCount': len([q for q in active_qs if q['blockId'] == 2]),
        'totalPoints': sum(q['points'] for q in active_qs if q['blockId'] == 2),
        'supportedTypes': list(set(q['type'] for q in active_qs if q['blockId'] == 2))
    },
    {
        'id': 3,
        'title': "Фармацевтическая лексика",
        'description': "Лекарственные формы, лекарственные растения, частотные отрезки, тривиальные наименования препаратов и формулировки.",
        'questionCount': len([q for q in active_qs if q['blockId'] == 3]),
        'totalPoints': sum(q['points'] for q in active_qs if q['blockId'] == 3),
        'supportedTypes': list(set(q['type'] for q in active_qs if q['blockId'] == 3))
    },
    {
        'id': 4,
        'title': "Структура рецепта и требования к оформлению записи",
        'description': "Латинская часть рецепта, падежное управление, грамматика выписывания доз и лекарственных форм.",
        'questionCount': len([q for q in active_qs if q['blockId'] == 4]),
        'totalPoints': sum(q['points'] for q in active_qs if q['blockId'] == 4),
        'supportedTypes': list(set(q['type'] for q in active_qs if q['blockId'] == 4))
    },
    {
        'id': 5,
        'title': "Грамматика",
        'description': "Склонения существительных и прилагательных, согласованное и несогласованное определение, глагольные формы рецепта.",
        'questionCount': len([q for q in active_qs if q['blockId'] == 5]),
        'totalPoints': sum(q['points'] for q in active_qs if q['blockId'] == 5),
        'supportedTypes': list(set(q['type'] for q in active_qs if q['blockId'] == 5))
    },
    {
        'id': 6,
        'title': "Фонетика. Правила чтения. Ударение.",
        'description': "Чтение гласных, согласных и дифтонгов, правила долготы и краткости слогов, постановка ударения.",
        'questionCount': len([q for q in active_qs if q['blockId'] == 6]),
        'totalPoints': sum(q['points'] for q in active_qs if q['blockId'] == 6),
        'supportedTypes': list(set(q['type'] for q in active_qs if q['blockId'] == 6))
    }
]

with open('src/data/blocks.json', 'w', encoding='utf-8') as f:
    json.dump(blocks_data, f, ensure_ascii=False, indent=2)

print("Saved src/data/questions.json, src/data/excluded_questions.json, src/data/all_questions.json, src/data/blocks.json")
