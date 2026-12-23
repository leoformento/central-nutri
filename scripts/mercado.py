"""Mercado Saudável: baixa produtos do Open Food Facts (Brasil) e monta src/data/mercado.json.

Uso (mercado atual, com os produtos do guia "Seu Mercado"):
  python3 -I scripts/mercado.py guia CACHE_DIR PASTA_PDF   # PASTA_PDF tem guia.pdf e img/ (pdfimages)

Seleção automática antiga (não usada hoje):
  python3 -I scripts/mercado.py baixar CACHE_DIR      # busca cada categoria (respeita o limite da API)
  python3 -I scripts/mercado.py montar CACHE_DIR      # filtra, ordena, baixa fotos e grava o JSON

Fonte: Open Food Facts (https://br.openfoodfacts.org). Dados sob licença ODbL,
fotos sob CC BY-SA. Os dados são colaborativos: podem estar desatualizados.

Só entram industrializados saudáveis: sem nenhum alerta "Alto em" da lupa, Nutri-Score até C,
sem gordura hidrogenada, sem açúcar como primeiro ingrediente e fora de grupos tipicamente
ultraprocessados (recheados, salgadinhos, embutidos, achocolatados...). Cada produto recebe selos:
composição simples, fonte de proteínas (>= 5 g na porção), fonte de fibras (>= 2,5 g na porção)
e "com edulcorante".

Critério de ordem (transparente e explicado na tela):
  1. Alertas da rotulagem frontal da ANVISA (RDC 429/2020, IN 75/2020), por 100 g ou 100 ml:
     sólidos: açúcares adicionados >= 15 g, gordura saturada >= 6 g, sódio >= 600 mg;
     líquidos: açúcares adicionados >= 7,5 g, gordura saturada >= 3 g, sódio >= 300 mg.
     Quando o açúcar adicionado não está informado, usa os açúcares totais, exceto em
     categorias com açúcar natural do alimento (leites, iogurtes, sucos, água de coco...).
  2. Nutri-Score e grupo NOVA, quando informados.
  3. Número de aditivos.
Ordena do melhor para o pior e guarda os melhores de cada categoria.
"""
import json, os, re, subprocess, sys, time, unicodedata
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
UA = 'CentralNutri/1.0 (app educativo)'
CAMPOS = ('code,product_name,product_name_pt,brands,categories_tags,image_front_small_url,image_front_url,'
          'nutriments,nutriscore_grade,nova_group,quantity,serving_size,ingredients_text_pt,ingredients_text,'
          'last_modified_t,additives_n,labels_tags')
POR_CATEGORIA = 16

# Regras de cada categoria:
#   tags: categorias do Open Food Facts; buscas: buscas por texto (para categorias pouco marcadas);
#   incluir/excluir: filtros no nome + marca; kcal: faixa plausível por 100 g/ml (fora dela = erro de cadastro);
#   sodioMin: sódio mínimo plausível (mg); liquido: usa os limites para líquidos;
#   acucarNatural: não usa açúcar total como alerta; gorduraNatural: não usa gordura saturada como alerta.
def C(id, nome, tags=(), buscas=(), incluir='', excluir='', kcal=(0, 950), sodioMin=0, liquido=False, acucarNatural=False, gorduraNatural=False):
    return dict(id=id, nome=nome, tags=list(tags), buscas=list(buscas), incluir=incluir, excluir=excluir, kcal=kcal,
                sodioMin=sodioMin, liquido=liquido, acucarNatural=acucarNatural, gorduraNatural=gorduraNatural)

CATEGORIAS = [
    C('iogurtes', 'Iogurtes', ['yogurts', 'greek-style-yogurts'], ['iogurte natural'], '', r'bebida|whey', (25, 200), acucarNatural=True),
    C('bebidas-lacteas', 'Bebidas lácteas e kefir', ['dairy-drinks', 'fermented-milk-drinks', 'kefirs'], ['kefir'], '', r'caf[eé]|nescaf|chocolate', (20, 150), liquido=True, acucarNatural=True),
    C('queijos', 'Queijos', ['cheeses', 'cottage-cheeses', 'ricotta'], ['queijo cottage', 'ricota'], '', r'requeij|cream cheese|creme de|moelleux|quark|veg', (70, 500), acucarNatural=True),
    C('requeijao', 'Requeijão e cream cheese', ['cream-cheeses', 'pt:requeijao-cremoso'], ['requeijao light'], '', '', (120, 350), acucarNatural=True),
    C('leites', 'Leites', ['milks'], [], '', r'condensad|chocolate|achocolatad|bebida|p[oó]\b|em p[oó]|fermentad', (25, 80), liquido=True, acucarNatural=True),
    C('bebidas-vegetais', 'Bebidas vegetais', ['plant-based-beverages', 'almond-milks'], ['bebida de aveia', 'bebida de amendoa', 'bebida vegetal'],
      r'bebida|leite d[ea] (aveia|am[eê]ndoa|castanha|soja|arroz)|drink|vegetal|am[eê]ndoa|aveia|soja|castanha|caju|barista',
      r'[aá]gua de coco|suco|n[eé]ctar|refri|fermentad|leite de coco|ch[aá]\b|activia|flocos|kibe', (10, 100), liquido=True),
    C('sucos', 'Sucos', ['fruit-juices', 'orange-juices', 'grape-juices'], ['suco integral'], '', r'n[eé]ctar|refresco|bebida|p[oó] para|concentrad|\bjuice\b', (20, 95), liquido=True, acucarNatural=True),
    C('agua-de-coco', 'Água de coco', ['coconut-waters'], [], '', r'mango|manga|sabor', (10, 45), liquido=True, acucarNatural=True),
    C('molho-tomate', 'Molho de tomate', ['tomato-sauces'], ['passata'], '', r'ketchup|catchup|bolonhes|bolognese', (10, 120)),
    C('barras-proteina', 'Barras de proteína', ['protein-bars'], ['barra de proteina'], '', '', (250, 520)),
    C('barras-cereal', 'Barras de cereal e nuts', ['cereal-bars'], ['barra de nuts', 'barra de cereal'], '', r'protein', (280, 520)),
    C('batatas', 'Batatas pré-fritas e congeladas', ['frozen-fried-potatoes', 'frozen-potato-fries', 'potatoes-and-their-products'], ['batata pre frita', 'batata congelada'],
      r'pr[eé].?frit|congelad|airfryer|smile|carinha|canoa|palito|r[uú]stica|mccain|bem brasil', r'chips|palha|ondulad|lay|pringles|crisp|elma', (60, 320)),
    C('snacks', 'Chips, snacks e pipoca', ['crisps', 'corn-chips', 'salty-snacks-made-from-potato', 'popcorn'], ['chips de mandioca', 'chips de batata doce'], '',
      r'milho (para|de) pipoca|milho pipoca|pipoca (premium|tipo)|tipo 1|pr[eé].?frit|congelad', (300, 620)),
    C('paes', 'Pães e wraps', ['breads', 'sliced-breads', 'wholemeal-breads', 'tortillas'], ['pao integral', 'wrap integral'], '', r'bolo|panetone|torrada|toast|bisnaguinha|croissant|tortilla a la|pao de leite|hot ?dog|hamburguer|brioche|doce', (180, 400)),
    C('biscoitos', 'Biscoitos e torradas', ['biscuits', 'crackers'], ['torrada integral', 'biscoito de arroz'], '', r'pocky|recheado|bisc rech|wafer|cacau|chocolate|gotas|\bmel\b|belvita|cream cracker|amanteigad', (300, 560)),
    C('cereais', 'Cereais matinais e granola', ['breakfast-cereals', 'granolas'], ['granola'], '', r'^aveia|\baveia (em )?flocos|canjiquinha|farinha|mucilon|neston', (300, 520)),
    C('aveia', 'Aveia', ['rolled-oats', 'oat-flakes'], ['aveia em flocos'], r'aveia|oat', '', (300, 420), acucarNatural=True),
    C('pasta-amendoim', 'Pasta de amendoim', ['peanut-butters'], ['pasta de amendoim'], r'pasta|amendo|maní|mani\b|butter|creme', r'p[oó]\b|em p[oó]|pa[cç]oca', (480, 700), gorduraNatural=True),
    C('castanhas', 'Castanhas e oleaginosas', ['nuts'], ['castanha de caju', 'mix de castanhas', 'amendoim torrado'],
      r'castanha|am[eê]ndoa|\bnoz|nozes|amendoim|mix|pistache|macad[aâ]mia|avel[aã]', r'japon|crok|ovinho|pa[cç]o|pasta|crocante|cobert|doce|pimenta|sabor|chocolate|caramel|granola|pralin', (450, 750), acucarNatural=True, gorduraNatural=True),
    C('massas', 'Massas', ['pastas'], ['macarrao integral'], '', r'instant[aâ]ne|l[aá]men|miojo|\bcup\b', (300, 400)),
    C('peixes', 'Atum e sardinha', ['canned-tunas', 'sardines'], [], '', '', (80, 350), 50),
    C('azeites', 'Azeites', ['olive-oils'], [], r'azeite|olive|oliva', r'misto|soja', (780, 920), gorduraNatural=True),
    C('congelados', 'Vegetais e frutas congelados', ['frozen-vegetables', 'frozen-fruits', 'fruit-pulps'],
      ['brocolis congelado', 'ervilha congelada', 'espinafre congelado', 'seleta de legumes', 'polpa de fruta', 'mirtilo congelado', 'legumes congelados'],
      r'congelad|polpa|br[oó]colis|ervilha|espinafre|seleta|legumes|couve|vagem|milho|cenoura|mirtilo|morango|acerola|maracuj|abacaxi|manga|frutas|caju|goiaba|mix',
      r'batata|frit|empanad|lasanha|pizza|torta|sorvete|a[cç]a[ií]|xarope|n[eé]ctar|suco pronto', (5, 150), acucarNatural=True),
    C('leguminosas', 'Feijão, grão-de-bico e leguminosas prontos', ['canned-chickpeas', 'canned-beans', 'canned-peas', 'canned-lentils', 'canned-corn'],
      ['grao de bico cozido', 'feijao cozido', 'lentilha cozida', 'ervilha em conserva', 'milho verde em conserva', 'feijao carioca cozido'],
      r'gr[aã]o|feij[aã]o|lentilha|ervilha|milho|seleta', r'feijoada|tropeiro|caldo|tempero|sopa|crocante|farinha|pipoca|cr[eé]me', (30, 220), acucarNatural=True),
    C('proteinas', 'Frango, peixe e carnes congelados', ['frozen-chicken-breasts', 'chicken-breasts', 'frozen-fish-fillets', 'fish-fillets', 'hamburgers'],
      ['file de peito de frango', 'file de tilapia', 'frango desfiado', 'hamburguer bovino', 'file de merluza', 'peito de frango congelado', 'sassami'],
      r'fil[eé]|frango|til[aá]pia|merluza|salm[aã]o|peixe|hamb[uú]rguer|sassami|desfiado|peito|coxa|cubos|tirinhas',
      r'empanad|nugget|crispy|steak de frango|lingui|salsich|presunto|defumad|peru|empan|chicken pop|parmegian|recheado|cordon|almondeg', (60, 260)),
    C('homus', 'Homus, tahine e pastas salgadas', ['hummus', 'tahini'], ['homus', 'hummus', 'tahine', 'pasta de grao de bico'],
      r'hom[uo]s|hummus|tahin|gr[aã]o|pasta|pat[eê] de', r'amendoim|avel[aã]|chocolate|cacau|doce', (60, 700), gorduraNatural=True),
    C('tapioca', 'Tapioca, cuscuz e farinhas integrais', ['tapioca', 'corn-flour', 'couscous'], ['goma de tapioca', 'flocao de milho', 'farinha de aveia', 'cuscuz de milho', 'farinha de mandioca'],
      r'tapioca|goma|floc[aã]o|cuscuz|farinha|fub[aá]', r'bolo|mistura|doce|recheio|sabor|biscoito|massa para|trigo(?! integral)', (300, 420), acucarNatural=True),
    C('geleias', 'Geleias', ['jams'], ['geleia sem acucar'], r'gel[eé]i|fruta|doce de', r'bala|trident|pat[eê]|pa[cç]oca|pimenta|vinho|bacon|mocot', (30, 320)),
]

# Produtos com nome em outro idioma ou de outros países que aparecem marcados como "Brasil".
ESTRANGEIRO = (r'\b(jugo|manzana|naranja|pur jus|moelleux|salud|ar[aá]ndanos|avena|pasas|turr[oó]n|mermelada|durazno|lomitos|at[uú]n|'
               r'leche|papas|surtidas|soprole|quillayes|balkis|san benito|granix|pingo doce|en l[ií]nea|ethiquable|guallarauco|afe|ama time|fynbo|enlinea|colaci[oó]n|cubierta|relleno|sin az[uú]car|nuez|aceite|virgen|nudeln|p[aâ]tes|espa[nñ]ola|palomitas|ma[ií]z|semillas|fideo|pollo|filetitos)\b')
MAX_POR_MARCA = 3
MIN_POR_CATEGORIA = 4  # categoria com menos produtos saudáveis que isso não aparece

# Só entram industrializados saudáveis: nada de produtos tipicamente ultraprocessados e pouco nutritivos.
NAO_SAUDAVEL = (r'recheado|wafer|cookie|\bbala\b|pirulito|refrigerante|refresco|achocolatad|nescau|toddy|cobertura|ao leite|'
                r'cheetos|pringles|doritos|ruffles|fandangos|cebolitos|torcida|elma chips|lay.?s|nacho|tortilla chips|salgadinho|'
                r'bacon|cheddar|calabresa|salsich|lingui[cç]|mortadela|salame|presunto|nugget|empanad|instant[aâ]ne|miojo|'
                r'manteiga de cinema|creme de avel|nutella|doce de leite|leite condensado|chantilly|sorvete|panetone|bolo')
EDULCORANTE = r'sucralose|estevi|stevi|esteviol|acesulfam|aspartam|sacarina|ciclamato|eritritol|xilitol|maltitol|sorbitol|taumatina|monk ?fruit|edulcorante'


def curl(url, saida=None):
    args = ['curl', '-sS', '--fail', '--max-time', '90', '-A', UA, url]
    if saida: args += ['-o', str(saida)]
    return subprocess.run(args, capture_output=True)


def _busca_json(url, arq):
    for _ in range(6):
        r = curl(url)
        try:
            d = json.loads(r.stdout); arq.write_text(json.dumps(d)); return d.get('count')
        except Exception:
            time.sleep(15)
    return 'FALHOU'


def slug(t):
    return re.sub(r'[^a-z0-9:]+', '-', norm(t)).strip('-')


def baixar(cache):
    """Baixa cada categoria e cada busca por texto (a API aceita cerca de 10 pedidos por minuto)."""
    cache.mkdir(parents=True, exist_ok=True)
    for t in sorted({t for c in CATEGORIAS for t in c['tags']}):
        arq = cache / f'cat-{t}.json'
        if arq.exists(): continue
        print(t, _busca_json(f'https://br.openfoodfacts.org/api/v2/search?countries_tags_en=brazil&categories_tags_en={t}&fields={CAMPOS}&page_size=100&sort_by=unique_scans_n', arq), flush=True)
        time.sleep(7)
    for q in sorted({q for c in CATEGORIAS for q in c['buscas']}):
        arq = cache / f'busca-{slug(q)}.json'
        if arq.exists(): continue
        url = ('https://br.openfoodfacts.org/cgi/search.pl?action=process&json=1&search_simple=1&page_size=100'
               '&tagtype_0=countries&tag_contains_0=contains&tag_0=brazil&search_terms=' + q.replace(' ', '%20') + '&fields=' + CAMPOS)
        print(q, _busca_json(url, arq), flush=True)
        time.sleep(7)


def norm(s):
    return unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower()


def num(n, k):
    v = n.get(k)
    try:
        return round(float(v), 3) if v not in (None, '') else None
    except (TypeError, ValueError):
        return None


def tabela(n, sufixo):
    t = {
        'kcal': num(n, 'energy-kcal' + sufixo),
        'carboidratos': num(n, 'carbohydrates' + sufixo),
        'acucares': num(n, 'sugars' + sufixo),
        'acucaresAdicionados': num(n, 'added-sugars' + sufixo),
        'proteinas': num(n, 'proteins' + sufixo),
        'gorduras': num(n, 'fat' + sufixo),
        'saturadas': num(n, 'saturated-fat' + sufixo),
        'trans': num(n, 'trans-fat' + sufixo),
        'fibras': num(n, 'fiber' + sufixo),
        'sodioMg': None,
    }
    s = num(n, 'sodium' + sufixo)
    if s is None and num(n, 'salt' + sufixo) is not None:
        s = num(n, 'salt' + sufixo) / 2.5
    if s is not None:
        t['sodioMg'] = round(s * 1000)
    return t


def alertas(t, liquido, acucarNatural):
    lim = (7.5, 3, 300) if liquido else (15, 6, 600)
    a = []
    ac = t['acucaresAdicionados']
    if ac is None and not acucarNatural:
        ac = t['acucares']
    if ac is not None and ac >= lim[0]: a.append('acucar')
    if t['saturadas'] is not None and t['saturadas'] >= lim[1]: a.append('gordura-saturada')
    if t['sodioMg'] is not None and t['sodioMg'] >= lim[2]: a.append('sodio')
    return a


def porcao_txt(t):
    """'1 portion (250 g)' -> '250 g'; '30g' -> '30 g'."""
    t = t.strip()
    m = re.search(r'\(([^()]*\d[^()]*)\)', t)
    if m and re.search(r'portion|serving|por[cç][aã]o|unidade|fatia|colher|copo|x[ií]cara|pote|unit|glass|slice|taza|cup|biscoit|lata|piece|pacote', t, re.I):
        t = m.group(1)
    t = re.sub(r'(\d)\s*gm\b', r'\1 g', t, flags=re.I)
    t = re.sub(r'(\d)\s*(g|ml|kg|l)\b', r'\1 \2', t, flags=re.I)
    t = re.sub(r'(\d)\.0(?=\s|$)', r'\1', t)
    return t[:40]


def montar(cache):
    brutos = {}
    for f in list(cache.glob('cat-*.json')) + list(cache.glob('busca-*.json')):
        brutos[f.stem] = json.loads(f.read_text()).get('products', [])
    pasta_img = RAIZ / 'public' / 'mercado'
    pasta_img.mkdir(parents=True, exist_ok=True)
    usados_img = set()
    saida = []
    for c in CATEGORIAS:
        cands = {}
        fontes = [brutos.get('cat-' + t, []) for t in c['tags']] + [brutos.get('busca-' + slug(q), []) for q in c['buscas']]
        for lst in fontes:
            for p in lst:
                if p.get('code'): cands.setdefault(p['code'], p)
        lista = []
        for p in cands.values():
            nomep = (p.get('product_name_pt') or p.get('product_name') or '').strip()
            n = p.get('nutriments') or {}
            t100 = tabela(n, '_100g')
            if not nomep or not p.get('image_front_small_url') or not (p.get('brands') or '').strip():
                continue
            if any(t100[k] is None for k in ('kcal', 'carboidratos', 'proteinas', 'gorduras', 'sodioMg')):
                continue
            if not (c['kcal'][0] <= t100['kcal'] <= c['kcal'][1]) or t100['sodioMg'] < c['sodioMin']:
                continue  # fora da faixa plausível: erro de cadastro
            if t100['proteinas'] > 100 or t100['carboidratos'] > 100 or t100['gorduras'] > 100:
                continue
            texto = norm(nomep + ' ' + p.get('brands', ''))
            if c['incluir'] and not re.search(c['incluir'], texto): continue
            if c['excluir'] and re.search(c['excluir'], texto): continue
            if re.search(ESTRANGEIRO, texto): continue
            marca = p['brands'].split(',')[0].strip()
            chave = norm(nomep) + '|' + norm(marca)
            al = alertas(t100, c['liquido'], c['acucarNatural'])
            if c['gorduraNatural'] and 'gordura-saturada' in al: al.remove('gordura-saturada')
            ns = (p.get('nutriscore_grade') or '').lower()
            ns = ns if len(ns) == 1 and ns in 'abcde' else None
            ingr = (p.get('ingredients_text_pt') or p.get('ingredients_text') or '').strip()
            ingn = norm(ingr)
            # Filtro "só saudáveis": nenhum alerta da lupa, Nutri-Score até C, sem gordura hidrogenada
            # e sem açúcar como primeiro ingrediente.
            if al or ns in ('d', 'e') or re.search(NAO_SAUDAVEL, texto): continue
            if re.search(r'gordura (vegetal )?hidrogenad|parcialmente hidrogenad', ingn): continue
            if re.match(r'\s*(ingredientes:?\s*)?(acucar|xarope|glicose|maltodextrina)', ingn): continue
            nova = p.get('nova_group') if p.get('nova_group') in (1, 2, 3, 4) else None
            pont = len(al) * 10 + ('abcde'.index(ns) * 2 if ns else 4) + (2 if nova == 4 else 0) + min(p.get('additives_n') or 0, 10) * 0.4 + t100['sodioMg'] / 1000
            porcao = tabela(n, '_serving')
            nova_ = p.get('nova_group')
            selos = []
            n_ingr = len([x for x in re.split(r',|;|\(', ingn) if x.strip()]) if ingn else 99
            if nova_ in (1, 2) or (n_ingr <= 4 and not (p.get('additives_n') or 0)): selos.append('simples')
            if porcao['kcal'] is not None and (porcao['proteinas'] or 0) >= 5: selos.append('proteina')
            if porcao['kcal'] is not None and (porcao['fibras'] or 0) >= 2.5: selos.append('fibras')
            if re.search(EDULCORANTE, ingn + ' ' + norm(nomep)): selos.append('edulcorante')
            lista.append((pont, chave, {
                'codigo': p['code'], 'nome': nomep[:90], 'marca': marca,
                'quantidade': (p.get('quantity') or '').strip()[:30], 'porcao': porcao_txt(p.get('serving_size') or ''),
                'liquido': c['liquido'], 'por100': t100, 'porPorcao': porcao if porcao['kcal'] is not None else None,
                'alertas': al, 'selos': selos, 'nutriscore': ns, 'nova': nova, 'aditivos': p.get('additives_n'),
                'ingredientes': ingr[:600],
                'atualizadoEm': time.strftime('%Y-%m-%d', time.gmtime(p.get('last_modified_t') or 0)),
                'foto': f"mercado/{p['code']}.jpg", 'fotoOrigem': p['image_front_small_url'],
            }))
        lista.sort(key=lambda x: x[0])
        escolhidos, chaves, por_marca = [], set(), {}
        for _, chave, prod in lista:
            if len(escolhidos) >= POR_CATEGORIA: break
            m = norm(prod['marca'])
            if chave in chaves or por_marca.get(m, 0) >= MAX_POR_MARCA: continue
            arq = pasta_img / f"{prod['codigo']}.jpg"
            if not arq.exists():
                r = curl(prod['fotoOrigem'], arq)
                if r.returncode != 0 or not arq.exists() or arq.stat().st_size < 1500:
                    arq.unlink(missing_ok=True); continue
            prod.pop('fotoOrigem', None)
            usados_img.add(arq.name); chaves.add(chave); por_marca[m] = por_marca.get(m, 0) + 1
            escolhidos.append(prod)
        if len(escolhidos) < MIN_POR_CATEGORIA:
            print(f"{c['nome']}: só {len(escolhidos)} saudáveis, categoria fora", flush=True)
            for prod in escolhidos: usados_img.discard(prod['codigo'] + '.jpg')
            continue
        saida.append({'id': c['id'], 'nome': c['nome'], 'liquido': c['liquido'], 'totalAnalisados': len(lista), 'produtos': escolhidos})
        print(f"{c['nome']}: {len(lista)} com dados completos, {len(escolhidos)} no mercado", flush=True)
    for f in pasta_img.glob('*.jpg'):
        if f.name not in usados_img: f.unlink()
    dados = {
        'atualizadoEm': time.strftime('%Y-%m-%d'),
        'fonte': 'Open Food Facts (br.openfoodfacts.org)',
        'licenca': 'Dados: Open Database License (ODbL). Fotos: Creative Commons BY-SA. Colaboradores do Open Food Facts.',
        'categorias': saida,
    }
    indice = [{'id': c['id'], 'nome': c['nome'], 'termos': ' '.join(f"{p['nome']} {p['marca']}" for p in c['produtos'])} for c in saida]
    (RAIZ / 'src' / 'data' / 'mercado-indice.json').write_text(json.dumps(indice, ensure_ascii=False) + '\n', encoding='utf-8')
    (RAIZ / 'src' / 'data' / 'mercado.json').write_text(json.dumps(dados, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')



def _liquido(q):
    return bool(re.search(r'\d\s*(ml|l|litros?)\b', norm(q)))


def guia(cache, pasta_pdf):
    """Monta o mercado com os produtos do guia (scripts/mercado-guia.json).

    Para cada código de barras, busca no Open Food Facts a tabela nutricional, os ingredientes,
    o Nutri-Score e o NOVA. A foto é a do guia (recortes de fotos do Open Food Facts, CC BY-SA),
    extraída com `pdfimages -j -p -f 5 -l 20 guia.pdf PASTA/i`. As fotos que o guia tirou de sites
    de lojas ou marcas ("fotoPdf": false) são trocadas pela foto do Open Food Facts.
    """
    spec = json.loads((RAIZ / 'scripts' / 'mercado-guia.json').read_text())
    cache.mkdir(parents=True, exist_ok=True)
    pasta_img = RAIZ / 'public' / 'mercado'
    for f in pasta_img.glob('*.jpg'): f.unlink()
    pasta_img.mkdir(parents=True, exist_ok=True)
    # Imagens do PDF por página, na ordem dos cartões (pdfimages repete a mesma imagem nos comparativos).
    lista = subprocess.run(['pdfimages', '-list', '-f', '5', '-l', '20', str(pasta_pdf / 'guia.pdf')], capture_output=True, text=True).stdout.splitlines()[2:]
    por_pagina = {}
    for l in lista:
        c = l.split()
        pg, num, obj = int(c[0]), int(c[1]), c[10]
        v = por_pagina.setdefault(pg, [])
        if obj not in [o for o, _ in v]: v.append((obj, num))
    cats, ordem = {}, []
    for bloco in spec['categorias']:
        if bloco['id'] not in cats:
            cats[bloco['id']] = {'id': bloco['id'], 'nome': bloco['nome'], 'liquido': False, 'totalAnalisados': 0, 'produtos': []}
            ordem.append(bloco['id'])
        for i, item in enumerate(bloco['produtos']):
            codigo, marca, nome = item[:3]
            extra = item[3] if len(item) > 3 else {}
            off = {}
            if codigo:
                arq = cache / f'prod-{codigo}.json'
                if not arq.exists():
                    r = curl(f'https://br.openfoodfacts.org/api/v2/product/{codigo}?fields={CAMPOS}')
                    try:
                        d = json.loads(r.stdout); arq.write_text(json.dumps(d))
                    except Exception:
                        d = {}
                    time.sleep(1)
                d = json.loads(arq.read_text()) if arq.exists() else {}
                off = d.get('product') or {}
            n = off.get('nutriments') or {}
            vazio = dict.fromkeys(('kcal', 'carboidratos', 'acucares', 'acucaresAdicionados', 'proteinas', 'gorduras', 'saturadas', 'trans', 'fibras', 'sodioMg'))
            t100 = tabela(n, '_100g')
            if t100['kcal'] is None and 'por100' in extra: t100 = {**vazio, **extra['por100']}
            tpp = tabela(n, '_serving')
            if tpp['kcal'] is None: tpp = {**vazio, **extra['porPorcao']} if 'porPorcao' in extra else None
            quantidade = (off.get('quantity') or extra.get('quantidade') or '').strip()[:30]
            liquido = extra.get('liquido', _liquido(quantidade))
            tem100 = t100['kcal'] is not None
            al = alertas(t100, liquido, extra.get('acucarNatural', bloco.get('acucarNatural', cats[bloco['id']].get('acucarNatural', False)))) if tem100 else []
            if extra.get('gorduraNatural') and 'gordura-saturada' in al: al.remove('gordura-saturada')
            ingr = (off.get('ingredients_text_pt') or off.get('ingredients_text') or '').strip().replace('_', '')
            ingn = norm(ingr)
            selos = []
            nova = off.get('nova_group') if off.get('nova_group') in (1, 2, 3, 4) else None
            n_ingr = len([x for x in re.split(r',|;|\(', ingn) if x.strip()]) if ingn else 99
            if nova in (1, 2) or (n_ingr <= 4 and not (off.get('additives_n') or 0)): selos.append('simples')
            if tpp and (tpp.get('proteinas') or 0) >= 5: selos.append('proteina')
            if tpp and (tpp.get('fibras') or 0) >= 2.5: selos.append('fibras')
            if re.search(EDULCORANTE, ingn + ' ' + norm(nome)): selos.append('edulcorante')
            ns = (off.get('nutriscore_grade') or '').lower()
            ns = ns if len(ns) == 1 and ns in 'abcde' else None
            pid = codigo or extra['id']
            foto = ''
            destino = pasta_img / f'{pid}.jpg'
            if extra.get('fotoPdf', True):
                obj, num = por_pagina[bloco['pagina']][i]
                origem = pasta_pdf / 'img' / f"i-{bloco['pagina']:03d}-{num:03d}.jpg"
                destino.write_bytes(origem.read_bytes()); foto = f'mercado/{pid}.jpg'
            elif off.get('image_front_small_url'):
                r = curl(off['image_front_small_url'], destino)
                if r.returncode == 0 and destino.exists() and destino.stat().st_size > 1500: foto = f'mercado/{pid}.jpg'
                else: destino.unlink(missing_ok=True)
            cats[bloco['id']]['produtos'].append({
                'codigo': codigo, 'id': pid, 'nome': nome, 'marca': marca, 'quantidade': quantidade,
                'porcao': porcao_txt(off.get('serving_size') or extra.get('porcao') or ''),
                'liquido': liquido, 'por100': t100 if tem100 else None, 'porPorcao': tpp,
                'alertas': al, 'selos': selos, 'nutriscore': ns, 'nova': nova, 'aditivos': off.get('additives_n'),
                'ingredientes': ingr[:600],
                'atualizadoEm': time.strftime('%Y-%m-%d', time.gmtime(off['last_modified_t'])) if off.get('last_modified_t') else '',
                'foto': foto, 'origemDados': extra.get('origemDados', 'Open Food Facts' if off else ''),
            })
            if not off and codigo: print('sem dados no Open Food Facts:', codigo, marca, nome, flush=True)
    saida = [cats[i] for i in ordem]
    for c in saida: c['totalAnalisados'] = len(c['produtos'])
    dados = {
        'atualizadoEm': time.strftime('%Y-%m-%d'),
        'fonte': 'Open Food Facts (br.openfoodfacts.org)',
        'fonteSelecao': spec['fonteSelecao'],
        'licenca': 'Dados: Open Database License (ODbL). Fotos: Creative Commons BY-SA, recortadas no guia. Colaboradores do Open Food Facts.',
        'categorias': saida,
    }
    indice = [{'id': c['id'], 'nome': c['nome'], 'termos': ' '.join(f"{p['nome']} {p['marca']}" for p in c['produtos'])} for c in saida]
    (RAIZ / 'src' / 'data' / 'mercado-indice.json').write_text(json.dumps(indice, ensure_ascii=False) + '\n', encoding='utf-8')
    (RAIZ / 'src' / 'data' / 'mercado.json').write_text(json.dumps(dados, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
    print(sum(len(c['produtos']) for c in saida), 'produtos em', len(saida), 'categorias')

if __name__ == '__main__':
    if len(sys.argv) == 4 and sys.argv[1] == 'guia':
        guia(Path(sys.argv[2]), Path(sys.argv[3]))
    elif len(sys.argv) == 3 and sys.argv[1] in ('baixar', 'montar'):
        (baixar if sys.argv[1] == 'baixar' else montar)(Path(sys.argv[2]))
    else:
        sys.exit(__doc__)
