"""How to say the formulas, numbers and units of a story aloud, in English and Arabic: say(text, 'en' | 'ar').
   "a = 4.0 ÷ 2.0 = 2.0 m/s²" -> "A equals 4.0 divided by 2.0 equals 2.0 metres per second squared"
   Used by tools/story_voices.py. The words on the screen never change. Try one:  python3 tools/say_math.py ar "v = 5 m/s"
   Arabic: numbers are written as words, with the right form of the unit (5 أمتار, 25 مترًا, 100 متر)."""
import re, sys
SUP, SUB = str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹⁻', '0123456789-'), str.maketrans('₀₁₂₃₄₅₆₇₈₉ₑₖₛₚᵢₙₐ', '0123456789ekspina')
NUM = r'\d+(?: \d{3})*(?:\.\d+)?'
P10 = r' × 10([⁻]?[⁰¹²³⁴-⁹]+)'

# ---- English ----
U_EN = {'kg·m²/s': ('kilogram metre', 'squared per second'), 'kg·m/s': ('kilogram metre', 'per second'), 'kg·m²': ('kilogram metre', 'squared'), 'N·m²/kg²': ('newton metre', 'squared per kilogram squared'),
  'm/s²': ('metre', 'per second squared'), 'm/s': ('metre', 'per second'), 'km/s': ('kilometre', 'per second'), 'rev/s': ('revolution', 'per second'), 'rad/s': ('radian', 'per second'), 'N/kg': ('newton', 'per kilogram'), 'N/m': ('newton', 'per metre'),
  'g/cm³': ('gram', 'per cubic centimetre'), 'cm³': ('cubic centimetre', ''), 'cm²': ('square centimetre', ''), 'm²': ('square metre', ''), 'cm': ('centimetre', ''), 'mm': ('millimetre', ''), 'km': ('kilometre', ''), 'nm': ('nanometre', ''), 'm': ('metre', ''), 'kg': ('kilogram', ''), 'g': ('gram', ''),
  'mL': ('millilitre', ''), 'kJ': ('kilojoule', ''), 'J': ('joule', ''), 'N': ('newton', ''), 'V': ('volt', ''), 'A': ('amp', ''), 'µT': ('microtesla', ''), 'T': ('tesla', ''), 'Hz': ('hertz', ''), 's': ('second', ''), 'min': ('minute', ''), 'h': ('hour', ''),
  'M': ('molar', ''), 'C': ('coulomb', ''), '°C': ('degree', 'Celsius'), '°': ('degree', ''), '%': ('percent', ''), 'K': ('kelvin', '')}
FLAT_EN = {'microtesla', 'tesla', 'hertz', 'molar', 'percent', 'kelvin'}
NAMES_EN = {'GPE': 'G P E', 'KE': 'K E', 'PE': 'P E', 'pH': 'P H', 'pOH': 'P O H', 'DNA': 'D N A', 'RNA': 'R N A', 'NaOH': 'sodium hydroxide', 'HCl': 'H C L', 'COOH': 'C O O H', 'NH₂': 'N H 2', 'H₂O': 'H 2 O', 'H₃O⁺': 'hydronium', 'OH⁻': 'hydroxide',
  'H⁺': 'H plus', 'Cl⁻': 'chloride', 'C₆H₁₂O₆': 'C 6, H 12, O 6', 'Gly-Phe': 'glycine phenylalanine', 'Phe-Gly': 'phenylalanine glycine', 'OH': 'O H', 'C=C': 'carbon to carbon', '3D': '3 D', '2D': '2 D', 'Fnet': 'F net', 'max': 'maximum', 'Iₚ': 'I primary', 'Iₛ': 'I secondary', 'Rₑ': 'R E', 'μk': 'mu K', 'μs': 'mu S',
  'θ': 'theta', 'λ': 'lambda', 'ω': 'omega', 'φ': 'phi', 'μ': 'mu', 'π': 'pi', 'vs': 'V S', 'QR': 'Q R'}
# ---- Arabic ----
def noun(one, two, few, acc, fem=0, tail=('', '', '', '')): return dict(one=one, two=two, few=few, acc=acc, fem=fem, tail=tail)
def same(w): return noun(w, None, w, w)
def with_(n, t, few=None, acc=None, two=None): return dict(n, tail=(t, two or t, few or t, acc or t))
MTR, SEC = noun('متر', 'مترين', 'أمتار', 'مترًا'), noun('ثانية', 'ثانيتين', 'ثوانٍ', 'ثانية', 1)
KG, GR, CM = noun('كيلوغرام', 'كيلوغرامين', 'كيلوغرامات', 'كيلوغرامًا'), noun('غرام', 'غرامين', 'غرامات', 'غرامًا'), noun('سنتيمتر', 'سنتيمترين', 'سنتيمترات', 'سنتيمترًا')
KM, DEG, NWT = noun('كيلومتر', 'كيلومترين', 'كيلومترات', 'كيلومترًا'), noun('درجة', 'درجتين', 'درجات', 'درجة', 1), same('نيوتن')
KGM = same('كيلوغرام متر')
U_AR = {'kg·m²/s': with_(KGM, 'مربع في الثانية'), 'kg·m/s': with_(KGM, 'في الثانية'), 'kg·m²': with_(KGM, 'مربع'), 'N·m²/kg²': with_(NWT, 'متر مربع لكل كيلوغرام تربيع'), 'm/s²': with_(MTR, 'لكل ثانية تربيع'), 'm/s': with_(MTR, 'في الثانية'), 'km/s': with_(KM, 'في الثانية'),
  'rev/s': with_(noun('دورة', 'دورتين', 'دورات', 'دورة', 1), 'في الثانية'), 'rad/s': with_(same('راديان'), 'في الثانية'), 'N/kg': with_(NWT, 'لكل كيلوغرام'), 'N/m': with_(NWT, 'لكل متر'), 'g/cm³': with_(GR, 'لكل سنتيمتر مكعب'), 'cm³': with_(CM, 'مكعب', 'مكعبة', 'مكعبًا', 'مكعبين'), 'cm²': with_(CM, 'مربع', 'مربعة', 'مربعًا', 'مربعين'), 'm²': with_(MTR, 'مربع', 'مربعة', 'مربعًا', 'مربعين'),
  'cm': CM, 'mm': noun('مليمتر', 'مليمترين', 'مليمترات', 'مليمترًا'), 'km': KM, 'm': MTR, 'kg': KG, 'g': GR, 'mL': noun('مليلتر', 'مليلترين', 'مليلترات', 'مليلترًا'), 'kJ': same('كيلوجول'), 'J': same('جول'), 'N': NWT, 'V': same('فولت'), 'A': same('أمبير'), 'µT': same('ميكروتسلا'), 'T': same('تسلا'), 'Hz': same('هرتز'), 's': SEC,
  'min': noun('دقيقة', 'دقيقتين', 'دقائق', 'دقيقة', 1), 'h': noun('ساعة', 'ساعتين', 'ساعات', 'ساعة', 1), 'd': noun('يوم', 'يومين', 'أيام', 'يومًا'), 'M': same('مولار'), 'C': same('كولوم'), '°C': with_(DEG, 'مئوية', two='مئويتين'), '°': DEG, '%': same('بالمئة'), 'K': same('كلفن')}
NAMES_AR = {'GPE': 'طاقة الوضع', 'KE': 'الطاقة الحركية', 'PE': 'طاقة الوضع', 'pH': 'الرقم الهيدروجيني', 'pOH': 'بي أو إتش', 'DNA': 'دي إن إيه', 'RNA': 'آر إن إيه', 'NaOH': 'هيدروكسيد الصوديوم', 'HCl': 'إتش سي إل', 'COOH': 'سي أو أو إتش', 'NH₂': 'إن إتش اثنين', 'H₂O': 'إتش اثنين أو', 'H₃O⁺': 'الهيدرونيوم', 'OH⁻': 'الهيدروكسيد', 'H⁺': 'الهيدروجين الموجب',
  'Cl⁻': 'الكلوريد', 'C₆H₁₂O₆': 'سي ستة، إتش اثني عشر، أو ستة', 'Gly-Phe': 'غلايسين فينيل ألانين', 'Phe-Gly': 'فينيل ألانين غلايسين', 'OH': 'أو إتش', '3D': 'العرض ثلاثي الأبعاد', '2D': 'العرض ثنائي الأبعاد', 'Fnet': 'القوة المحصلة', 'max': 'القيمة العظمى', 'Rₑ': 'نصف قطر الأرض', 'C=C': 'بين ذرتي كربون', 'mg': 'إم جي',
  'θ': 'ثيتا', 'λ': 'لامدا', 'ω': 'أوميغا', 'φ': 'فاي', 'μ': 'ميو', 'π': 'باي'}
LET = dict(zip('abcdefghijklmnopqrstuvwxyz', 'إيه بي سي دي إي إف جي إتش آي جيه كي إل إم إن أو بي كيو آر إس تي يو في دبليو إكس واي زد'.split()))
ONES = [('صفر', 'صفر'), ('واحد', 'واحدة'), ('اثنين', 'اثنتين')] + [(m, m[:-1]) for m in ('ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة')] + [('ثمانية', 'ثماني'), ('تسعة', 'تسع'), ('عشرة', 'عشر')]
TENS = ['', '', 'عشرين', 'ثلاثين', 'أربعين', 'خمسين', 'ستين', 'سبعين', 'ثمانين', 'تسعين']
HUND = ['', 'مئة', 'مئتين', 'ثلاثمئة', 'أربعمئة', 'خمسمئة', 'ستمئة', 'سبعمئة', 'ثمانمئة', 'تسعمئة']
ORD = {1: 'الأول', 2: 'الثاني', 3: 'الثالث', 4: 'الرابع', 5: 'الخامس'}
def words(n, fem=0, noun_after=False):
    out = []
    if n >= 1000:
        k = n // 1000; n %= 1000; out.append('ألف' if k == 1 else ('ألفي' if noun_after and not n else 'ألفين') if k == 2 else words(k) + (' آلاف' if k <= 10 else ' ألفًا' if k % 100 else ' ألف'))
    if n >= 100: h = n // 100; n %= 100; out.append('مئتي' if h == 2 and noun_after and not n else HUND[h])
    if n > 19: out += ([('إحدى' if fem else 'واحد') if n % 10 == 1 else ONES[n % 10][fem]] if n % 10 else []) + [TENS[n // 10]]
    elif n > 10: out.append({11: ('أحد عشر', 'إحدى عشرة'), 12: ('اثني عشر', 'اثنتي عشرة')}.get(n, (ONES[n - 10][0] + ' عشر', ONES[n - 10][1] + ' عشرة'))[fem])
    elif n or not out: out.append(ONES[n][fem])
    return ' و'.join(out)
def number_ar(s, u=None):
    s = s.replace(' ', ''); i, _, f = s.partition('.'); f = f.rstrip('0'); n = int(i); t = u['tail'] if u else ('',) * 4
    if f:
        z = words(n) + ' فاصلة ' + ' '.join(ONES[int(d)][0] for d in f); return z + (' ' + u['one'] + ' ' + t[0] if u else '')
    if not u: return words(n)
    if n == 1 and t[0] in ('مكعب', 'مربع'): return u['one'] + ' ' + t[0] + ' واحد'
    if n == 1 and u['two']: return u['one'] + ' ' + ONES[1][u['fem']] + ' ' + t[0]
    if n == 2 and u['two']: return u['two'] + ' ' + t[1]
    r = n % 100; k = 'few' if 3 <= r <= 10 else 'acc' if r > 10 else 'one'; return words(n, u['fem'], True) + ' ' + u[k] + ' ' + t[{'one': 0, 'few': 2, 'acc': 3}[k]]

ONE_EN = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TEN_EN = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()
def words_en(n):
    if n < 20: return ONE_EN[n]
    if n < 100: return TEN_EN[n // 10] + ('-' + ONE_EN[n % 10] if n % 10 else '')
    a, b, w = (n // 100, n % 100, ' hundred') if n < 1000 else (n // 1000, n % 1000, ' thousand')
    return words_en(a) + w + ((' and ' if b < 100 else ' ') + words_en(b) if b else '')
def number_en(s):   # the voice says "7.00" badly: 7.00 -> seven, 0.10 -> zero point one
    i, _, f = s.replace(' ', '').partition('.'); f = f.rstrip('0'); return words_en(int(i)) + (' point ' + ' '.join(ONE_EN[int(d)] for d in f) if f else '')

UNIT = '|'.join(re.escape(u) for u in sorted(set(U_EN) | set(U_AR), key=len, reverse=True))
QTY = re.compile(r'(?P<sign>(?<![A-Za-z0-9)²°½] )(?<![A-Za-z0-9)²°½])[−+] ?)?(?P<n>' + NUM + r')(?P<p>' + P10 + r')?(?:(?P<sp> ?)(?P<u>' + UNIT + r')(?![A-Za-z·/²³₀-₉]))?')
def root(s, f):   # √( … ) with its own brackets
    while '√(' in s:
        i = s.index('√('); d = 0
        for j in range(i + 1, len(s)):
            d += (s[j] == '(') - (s[j] == ')')
            if not d: break
        s = s[:i] + f(s[i + 2:j]) + s[j + 1:]
    return s

NOM = [('ألفين ', 'ألفان '), ('ألفي ', 'ألفا '), ('مئتين', 'مئتان'), ('مئتي ', 'مئتا '), ('اثنين', 'اثنان'), ('اثنتين', 'اثنتان'), ('اثنتي عشرة', 'اثنتا عشرة'), ('اثني عشر', 'اثنا عشر'), ('مترين', 'متران'), ('غرامين', 'غرامان'), ('درجتين', 'درجتان'), ('ثانيتين', 'ثانيتان')] + [(t, t[:-2] + 'ون') for t in TENS if t]
IS = re.compile(r'(?:كتلته|كتلتها|طوله|طولها|وزنه|وزنها|عرضه|ارتفاعه|البؤري|مساحته|زاويته|تركيزه|ثابته|تردده|هي|هو|المركزي|الكامل|الأولى|الجدار|التكور|الهواء|الشق|ميله|الشمعة|وبعدها|ومحصلتهما|الزخم|الزخم الكلي|الاحتكاك|الفجوة|وتُفقد|كتلتاهما) (?:سالب )?$')
def say(t, lang):
    en = lang == 'en'; W = (lambda a, b: a) if en else (lambda a, b: b); NAMES = NAMES_EN if en else NAMES_AR
    t = re.sub(r'[\u200e\u200f\u2066-\u2069]', '', t).replace('\u00a0', ' ')
    for a, b in (EXACT_EN if en else EXACT_AR): t = t.replace(a, b)
    t = re.sub(r' ?\([⊗⊙]\)|[⊗⊙↑↓] ?|(?<=\()[⊗⊙] ', '', t); t = re.sub(r' (?=[.,،!])', '', t)
    if en: t = re.sub(r'\b(at|A|a)?t (\d+)×', r'\g<0>', t)
    t = re.sub(r'\|([^|]+)\|', r'\1', t)
    t = re.sub(r'(?:التركيز )?\[([^\]]+)\]', lambda m: W('the concentration of ', 'تركيز ') + m[1], t)
    t = re.sub(r'(?<![A-Za-z0-9])[−-](?=NH₂|COOH)', '', t)
    if not en: t = re.sub(r'(المثال|الجدول) (\d)', lambda m: m[1] + ' ' + ORD[int(m[2])], t)
    t = re.sub(r'(?<=[A-Za-z0-9°)₀-₉])(?<!sin)(?<!cos)(?<!tan)(?<!log)\(', ' × (', t)   # m(g + a)
    # times a number: ×10, 4×, ×¼
    t = re.sub(r'\(×(\d+)\)', lambda m: '', t); t = t.replace('(×¼)', '').replace('(×¼, ', '(')
    t = re.sub(r'(?<![\d)₀-₉] )×(\d[\d.]*)', lambda m: W('times ' + number_en(m[1]), 'ضرب ' + number_ar(m[1])), t)
    t = re.sub(r'(\d[\d.]*)× ', lambda m: W(number_en(m[1]) + ' times ', number_ar(m[1]) + ' أضعاف '), t)
    t = root(t, lambda x: W(' the square root of ' + x + ', ', ' الجذر التربيعي للمقدار ' + x + '، '))
    t = re.sub(r'(sin|cos|tan)⁻¹\(', lambda m: W('the inverse ' + {'sin': 'sine', 'cos': 'cosine', 'tan': 'tangent'}[m[1]] + ' of (', 'الدالة العكسية للظل ('), t)
    t = re.sub(r'\b(sin|cos|tan|log)\b ?', lambda m: ' ' + W({'sin': 'sine', 'cos': 'cosine', 'tan': 'tangent', 'log': 'log'}[m[1]] + ' ', {'sin': 'جيب', 'cos': 'جيب تمام', 'tan': 'ظل', 'log': 'لوغاريتم'}[m[1]] + ' '), t)
    # a number with its power of ten and its unit
    def qty(m):
        u, sg = m['u'], (m['sign'] or '').strip(); pw = m['p'] and re.search('10(.+)', m['p'])[1].translate(SUP)
        if u and len(u) < 3 and not m['sp'] and u not in ('°', '°C', '%'): return m[0]      # 10T is ten times T
        s = W({'−': 'minus ', '+': 'plus '}, {'−': 'سالب ', '+': 'موجب '}).get(sg, '')
        if en:
            s += number_en(m['n'])
            if pw: s += ' times ten to the ' + ('minus ' if pw[0] == '-' else '') + words_en(int(pw.lstrip('-')))
            if u:
                a, b = U_EN.get(u, (u, '')); one = m['n'] == '1' and not pw or a in FLAT_EN or re.search(r'(?:\b(?:a|an|the|two|three|both|identical|this)(?: (?:light|closed|open|stationary|vibrating|positive|soft|pure|free))?) $', t[:m.start()], re.I); s += ' ' + a + ('' if one else 's') + (' ' + b if b else '')
            return s
        U = U_AR.get(u) if u else None; nx = re.match(r' ([\u0600-\u06ff]+)', t[m.end():])
        if pw: return s + number_ar(m['n']) + ' ضرب عشرة أس ' + ('سالب ' if pw[0] == '-' else '') + words(int(pw.lstrip('-'))) + (' ' + U['one'] + ' ' + U['tail'][0] if U else '')
        if not U and nx and '.' not in m['n']: n = int(m['n'].replace(' ', '')); return s + words(n, int(nx[1] in ('مرات', 'مرة', 'دورة', 'دورات', 'لفة', 'لفات', 'اهتزازات')), nx[1] in ('لفة', 'مرة'))
        return s + number_ar(m['n'], U)
    def nom(m):   # كتلته خمسة وعشرون: the number is the news of the sentence
        s = qty(m)
        if not en and IS.search(t[:m.start()]):
            for a, b in NOM: s = (s + ' ').replace(a, b).rstrip()
        return s
    t = QTY.sub(nom, t); t = re.sub(r'(?<=[\d½¼²³])(?=[A-Za-zλπθ])', ' ', t); t = re.sub(r' → (?=\S+ [=≈])', W(', so ', '، إذن '), t); t = re.sub(r'([.!?؟]) \(([^()]+)\)$', r'\1 \2', t)
    # names of things, then the letters of the formulas
    for k in sorted(NAMES, key=len, reverse=True):
        t = re.sub(r'(?<![A-Za-z])' + re.escape(k) + r"(?![A-Za-z₀-₉⁺⁻'’])" if k not in 'θλωφμπ' else re.escape(k), ' ' + NAMES[k].replace(' ', '\u0001') + ' ' if k in 'θλωφμπ' else NAMES[k].replace(' ', '\u0001'), t)
    t = t.replace('Δ', W(' delta ', ' دلتا '))
    def var(m):   # Gm₁m₂, v₁′, ILB, Fg, mgh …
        s = m[0]
        if en and (s in ('A', 'a', 'I') and not FORM.search(t[m.end():m.end() + 3] + '|' + t[max(0, m.start() - 3):m.start()])): return s
        if en and re.fullmatch(r"[A-Za-z]{2,}", s) and s not in VARS: return s
        out = []
        for c in s:
            if c.isalpha() and c.isascii(): out.append(c.upper() if en else LET[c.lower()])
            elif c in '²': out.append(W('squared', 'تربيع'))
            elif c in '³': out.append(W('cubed', 'تكعيب'))
            elif c in '′': out.append(W('prime', 'شرطة'))
            elif c in '₀₁₂₃₄₅₆₇₈₉ₑₖₛₚᵢₙₐ': d = c.translate(SUB); out.append(d.upper() if en else words(int(d)) if d.isdigit() else LET[d])
        return ' ' + ' '.join(out) + ' '
    t = re.sub(r"(?<![\w'’\u0001-])[A-Za-z][A-Za-z₀-₉ₑₖₛₚᵢₙₐ′²³_]*(?![\w\u0001-]*['’]\w)", var, t) if en else re.sub(r'[A-Za-z][A-Za-z₀-₉ₑₖₛₚᵢₙₐ′²³_]*', var, t)
    t = t.replace('²', W(' squared ', ' تربيع ')).replace('³', W(' cubed ', ' تكعيب '))
    t = re.sub(r'½ ?', W(' half ', ' نصف '), t); t = t.replace('¼', W(' a quarter ', ' ربع ')).replace('⅓', W(' a third ', ' ثلث ')).replace('¾', W(' three quarters ', ' ثلاثة أرباع '))
    t = re.sub(r'(?<=[=:(×÷→≈]) ?[−-] ?', W(' minus ', ' سالب '), t); t = re.sub(r'^−', W('minus ', 'سالب '), t)
    for a, b, c in (('=', 'equals', 'يساوي'), ('≈', 'is about', 'يساوي تقريبًا'), ('×', 'times', 'ضرب'), ('÷', 'divided by', 'على'), ('·', '', ''), ('+', 'plus', 'زائد'), ('−', 'minus', 'ناقص'), ('⇌', 'in balance with', 'في توازن مع'), ('→', 'gives' if CHEM.search(t) else 'to', 'يعطي' if CHEM.search(t) else 'إلى'), ('/', 'over', 'على'), ('~', 'about', 'نحو'), ('←', 'gives', 'يعطي'), ('±', 'plus or minus', 'موجب أو سالب'), ('_', '', '')): t = t.replace(a, ' ' + W(b, c) + ' ')
    t = t.replace('\u0001', ' ')
    if not en: t = re.sub(r'(?<![\u0600-\u06ff])و (?=[\u0600-\u06ff])', 'و', t); t = re.sub(r'\d+(?:\.\d+)?', lambda m: number_ar(m[0]), t); t = re.sub(r'–', ' ', t)
    else: t = re.sub(r'–', ' ', t); t = re.sub(r'\b\d+(?:\.\d+)?\b', lambda m: number_en(m[0]), t)
    t = re.sub(r'\(\s*\)', '', t); t = re.sub(r'\s*\(\s*', W(', ', '، '), t); t = re.sub(r'\s*\)\s*(?=[.,،:;!؟?])', '', t); t = re.sub(r'\s*\)\s*', W(', ', '، '), t); t = re.sub(r'[«»"“”]', '', t)
    if not en:
        t = re.sub(r'\s+', ' ', t); t = re.sub(r'(?<!\S)و (?=\S)', 'و', t).replace('لـ ', 'ل'); t = re.sub(r'(القوة المحصلة|طاقة الوضع|المختزنة|الطاقة الحركية|نسبة الخطأ|السرعة) يساوي', r'\1 تساوي', t)
        t = re.sub(r'(يساوي|تساوي|تسقط) (متر|كيلوغرام|مليلتر|سنتيمتر) واحد\b', r'\1 \2ًا واحدًا', t); t = re.sub(r'([يت]ساوي) صفر(?= *(?:[.,،:;!]|[وثبقشإ]\w|$))(?! فاصلة)', r'\1 صفرًا', t)
    t = t.replace('؛', '،')   # the voice does not know this sign
    t = re.sub(r'\s+([.,،:;!؟?])', r'\1', re.sub(r'\s+', ' ', t)); t = re.sub(r'([,،:])(?:\s*[,،])+', r'\1', t); return re.sub(r'^[,،\s]+|[,،\s]+$', '', t)
CHEM = re.compile('water|sucrose|hydronium|سكروز|الهيدرونيوم')
FORM = re.compile(r'[=≈×÷/−+]')
VARS = {'Fg', 'FN', 'vf', 'vi', 'vx', 'vy', 'ac', 'Fc', 'mgh', 'gh', 'mv', 'ILB', 'IL', 'IB', 'qvB', 'kx', 'GmE', 'GmEm', 'mE', 'gR', 'mg', 'Rx', 'Ry', 'fd', 'vd', 'at', 'NN'} - {'at'}
EXACT_EN = [('50 H₃O⁺ and 50 Cl⁻', '50 hydronium ions and 50 chloride ions'), ('5 H₃O⁺ in', '5 hydronium ions in'), ('to ×0.05 (or down to ×0.02!)', 'to 0.05 of real speed, or even 0.02,'), ('is ×10 in [', 'means ten times ['),('(1) +max → 0, (2) 0 → −max, (3) −max → 0, and (4) 0 → +max', 'one, plus maximum to zero; two, zero to minus maximum; three, minus maximum to zero; and four, zero to plus maximum'), ('vi + at,', 'vi + A T,'), ('v and a point', 'v and A point'), ('Play/Pause', 'Play or Pause'), ('30° and 60° balls', '30 and 60 degree balls'), ('any ?', 'any question mark'), (' → force', ', force'), ('Ørsted', 'Oersted'), ('In 1820', 'In eighteen twenty'), ('+max', 'plus maximum'), ('−max', 'minus maximum'), ('Unsaturated = liquid oils; saturated = solid fats', 'Unsaturated means liquid oils; saturated means solid fats')]
EXACT_AR = [('في 2D', 'في العرض ثنائي الأبعاد'), ('المختزنة PE =', 'المختزنة ='), ('وتزداد الطاقة PE = ½kx² أربع', 'وتزداد الطاقة، ½kx²، أربع'), ('إيقاف/تشغيل', 'إيقاف أو تشغيل'), ('كل الـ 98 kJ طاقة', 'كل الطاقة، 98 kJ، طاقة'),
  ('r = 2.00 Rₑ من مركز الأرض (أي ارتفاع 1 Rₑ فوق السطح)', 'مسافة ضعفي نصف قطر الأرض من مركزها، أي على ارتفاع نصف قطر واحد فوق السطح'), ('r = 3.00 Rₑ', 'r = ثلاثة أمثال نصف قطر الأرض'), ('r = 1.50 Rₑ', 'r = 1.50 ضرب نصف قطر الأرض'), ('gRₑ²/G', 'g × Rₑ²/G'), ('إلى ×0.05 (أو حتى ×0.02)', 'إلى 0.05 من سرعته (أو حتى 0.02)'), ('كل وحدة pH تعني ×10 في [H₃O⁺]', 'كل وحدة في الرقم الهيدروجيني تعني عشرة أضعاف في تركيز الهيدرونيوم'), ('أيونات H₃O⁺', 'أيونات هيدرونيوم'), ('أي ? في', 'أي علامة استفهام في'), ('(1) +max → 0، (2) 0 → −max، (3) −max → 0، و(4) 0 → +max', 'الأول من القيمة العظمى الموجبة إلى الصفر، والثاني من الصفر إلى القيمة العظمى السالبة، والثالث من القيمة العظمى السالبة إلى الصفر، والرابع من الصفر إلى القيمة العظمى الموجبة')]
if __name__ == '__main__': print(say(sys.argv[2], sys.argv[1]))
