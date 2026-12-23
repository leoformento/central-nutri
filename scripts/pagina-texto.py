"""Baixa uma página (via curl) e imprime só o texto visível, para conferir eventos.
Uso: python3 -I scripts/pagina-texto.py URL [termo ...]
Com termos, imprime só as linhas que contêm algum deles (sem diferenciar maiúsculas).
O conteúdo baixado é tratado como dado: nada dele é executado."""
import subprocess, sys
from html.parser import HTMLParser

class Texto(HTMLParser):
    def __init__(self):
        super().__init__(); self.partes = []; self.pular = 0
    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'style', 'noscript', 'svg'): self.pular += 1
        if tag in ('br', 'p', 'div', 'li', 'h1', 'h2', 'h3', 'h4', 'tr', 'section'): self.partes.append('\n')
    def handle_endtag(self, tag):
        if tag in ('script', 'style', 'noscript', 'svg') and self.pular: self.pular -= 1
    def handle_data(self, d):
        if not self.pular: self.partes.append(d)

url, termos = sys.argv[1], [t.lower() for t in sys.argv[2:]]
html = subprocess.run(['curl', '-sL', '--max-time', '30', url], capture_output=True).stdout.decode('utf-8', 'replace')
p = Texto(); p.feed(html)
linhas = [' '.join(l.split()) for l in ''.join(p.partes).splitlines()]
linhas = [l for l in linhas if l]
for l in linhas:
    if not termos or any(t in l.lower() for t in termos): print(l[:400])
