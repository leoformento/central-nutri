"""Busca candidatos para a Biblioteca científica (PubMed e, opcionalmente, medRxiv).

Uso:
  python3 -I scripts/buscar-artigos.py --dias 7 [--max 60] [--preprints] > candidatos.json

Saída: lista JSON de candidatos com título, autores, revista, data, DOI, PMID,
tipos de publicação, situação (publicado / online-first / preprint) e o resumo
(abstract) original. Candidatos cujo DOI já está em src/data/artigos.json vêm
marcados com "ja_na_biblioteca": true.

O resumo original é a ÚNICA base para o resumo em português: nada fora dele
pode ser afirmado. Tudo é tratado como dado; nada do conteúdo baixado é executado.
"""
import argparse, json, subprocess, sys, datetime, urllib.parse, xml.etree.ElementTree as ET
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent

# Revistas acompanhadas (abreviação do PubMed). Edite à vontade.
REVISTAS = [
    'Lancet', 'N Engl J Med', 'BMJ', 'JAMA', 'Nat Med', 'Cell Metab',
    'Lancet Diabetes Endocrinol', 'Lancet Public Health', 'Am J Clin Nutr', 'Adv Nutr', 'J Nutr',
    'Clin Nutr', 'Eur J Clin Nutr', 'Br J Nutr', 'Public Health Nutr', 'J Acad Nutr Diet',
    'Br J Sports Med', 'J Int Soc Sports Nutr', 'Int J Sport Nutr Exerc Metab', 'Sports Med',
    'Int J Eat Disord', 'Appetite', 'Obes Rev', 'Obesity (Silver Spring)', 'Int J Obes (Lond)',
    'Diabetes Care', 'Gut', 'Gut Microbes', 'Gastroenterology', 'J Clin Endocrinol Metab',
    'Hum Reprod Update', 'Pediatrics', 'JAMA Pediatr', 'Matern Child Nutr', 'J Gerontol A Biol Sci Med Sci',
    'Age Ageing', 'J Cachexia Sarcopenia Muscle', 'Nutr Rev', 'Rev Saude Publica', 'Cad Saude Publica',
]
TIPOS = ['Randomized Controlled Trial', 'Meta-Analysis', 'Systematic Review', 'Practice Guideline', 'Guideline', 'Consensus Development Conference']
TERMOS = ['diet*', 'nutri*', 'food*', 'dietary', 'supplement*', 'eating', 'obesity', 'weight loss', 'microbio*',
          'breastfeed*', 'protein intake', 'vitamin*', 'feeding', 'malnutrition', 'sarcopenia', 'ultra-processed']


def curl(url):
    r = subprocess.run(['curl', '-sS', '--fail', '--max-time', '60', url], capture_output=True)
    if r.returncode != 0:
        sys.exit(f'falha ao acessar {url.split("?")[0]}: {r.stderr.decode(errors="replace").strip()}')
    return r.stdout.decode('utf-8', 'replace')


def dois_existentes():
    dados = json.loads((RAIZ / 'src/data/artigos.json').read_text(encoding='utf-8'))
    return {a['doi'].lower() for a in dados['artigos']}


def texto(el):
    return ''.join(el.itertext()).strip() if el is not None else ''


def pubmed(de, ate, maximo):
    revistas = ' OR '.join(f'"{r}"[ta]' for r in REVISTAS)
    tipos = ' OR '.join(f'"{t}"[pt]' for t in TIPOS)
    termos = ' OR '.join(f'{t}[tiab]' for t in TERMOS)
    q = f'({revistas}) AND ({tipos}) AND ({termos}) AND ("{de:%Y/%m/%d}"[edat] : "{ate:%Y/%m/%d}"[edat])'
    base = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/'
    busca = json.loads(curl(base + 'esearch.fcgi?' + urllib.parse.urlencode({'db': 'pubmed', 'term': q, 'retmax': maximo, 'retmode': 'json', 'sort': 'pub_date', 'tool': 'central-nutri'})))
    ids = busca['esearchresult'].get('idlist', [])
    if not ids:
        return []
    xml = curl(base + 'efetch.fcgi?' + urllib.parse.urlencode({'db': 'pubmed', 'id': ','.join(ids), 'retmode': 'xml', 'tool': 'central-nutri'}))
    saida = []
    for art in ET.fromstring(xml).iter('PubmedArticle'):
        cit = art.find('MedlineCitation'); a = cit.find('Article')
        doi = next((texto(i) for i in art.iter('ArticleId') if i.get('IdType') == 'doi'), '') or next((texto(e) for e in a.iter('ELocationID') if e.get('EIdType') == 'doi'), '')
        partes = []
        for ab in a.iter('AbstractText'):
            rot = ab.get('Label')
            partes.append(f'{rot}: {texto(ab)}' if rot else texto(ab))
        autores = []
        for au in a.iter('Author'):
            nome = texto(au.find('LastName')); ini = texto(au.find('Initials')) or texto(au.find('CollectiveName'))
            autores.append(f'{nome} {ini}'.strip() or texto(au.find('CollectiveName')))
        aut = ', '.join(autores[:3]) + (', et al.' if len(autores) > 3 else '.')
        data = next((d for d in (a.find('ArticleDate'), a.find('Journal/JournalIssue/PubDate'), cit.find('DateCompleted')) if d is not None), None)
        ano = texto(data.find('Year')) if data is not None else ''
        mes = texto(data.find('Month')) if data is not None else ''
        nomes = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']
        if mes[:3].lower() in nomes: mes = f'{nomes.index(mes[:3].lower()) + 1:02d}'
        status = art.find('PubmedData/PublicationStatus')
        saida.append({
            'fonte': 'pubmed', 'pmid': texto(cit.find('PMID')), 'doi': doi,
            'titulo': texto(a.find('ArticleTitle')), 'autores': aut,
            'revista': texto(a.find('Journal/Title')), 'revista_abrev': texto(a.find('Journal/ISOAbbreviation')),
            'ano': ano, 'mes': mes,
            'tipos': [texto(t) for t in a.iter('PublicationType')],
            'situacao': 'online-first' if texto(status) == 'aheadofprint' else 'publicado',
            'resumo_original': '\n'.join(partes),
            'link': f'https://doi.org/{doi}' if doi else f'https://pubmed.ncbi.nlm.nih.gov/{texto(cit.find("PMID"))}/',
        })
    return saida


def medrxiv(de, ate):
    saida, cursor = [], 0
    while True:
        dados = json.loads(curl(f'https://api.biorxiv.org/details/medrxiv/{de:%Y-%m-%d}/{ate:%Y-%m-%d}/{cursor}'))
        col = dados.get('collection', [])
        for p in col:
            if 'nutrition' not in p.get('category', '').lower():
                continue
            saida.append({
                'fonte': 'medrxiv', 'pmid': '', 'doi': p['doi'], 'titulo': p['title'],
                'autores': p.get('authors', '').split(';')[0].strip() + ', et al.',
                'revista': 'medRxiv (preprint)', 'revista_abrev': 'medRxiv', 'ano': p['date'][:4], 'mes': p['date'][5:7],
                'tipos': ['Preprint'], 'situacao': 'preprint', 'resumo_original': p.get('abstract', ''),
                'link': f'https://doi.org/{p["doi"]}',
            })
        total = int(dados.get('messages', [{}])[0].get('total', 0) or 0)
        cursor += len(col)
        if not col or cursor >= total:
            return saida


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dias', type=int, default=7)
    ap.add_argument('--max', type=int, default=60)
    ap.add_argument('--preprints', action='store_true')
    arg = ap.parse_args()
    ate = datetime.date.today(); de = ate - datetime.timedelta(days=arg.dias)
    cand = pubmed(de, ate, arg.max) + (medrxiv(de, ate) if arg.preprints else [])
    existentes = dois_existentes()
    for c in cand:
        c['ja_na_biblioteca'] = bool(c['doi']) and c['doi'].lower() in existentes
    json.dump(cand, sys.stdout, ensure_ascii=False, indent=2)
    print(f'\n{len(cand)} candidatos ({sum(c["ja_na_biblioteca"] for c in cand)} já na biblioteca)', file=sys.stderr)


if __name__ == '__main__':
    main()
