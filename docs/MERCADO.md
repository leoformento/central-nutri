# Mercado Saudável

Produtos industrializados vendidos no Brasil, por categoria, com foto e tabela nutricional.

## De onde vêm os dados

- **Fonte:** [Open Food Facts](https://br.openfoodfacts.org), banco aberto e colaborativo.
- **Licença dos dados:** Open Database License (ODbL).
- **Licença das fotos:** Creative Commons BY-SA.
- **Crédito:** a tela cita a fonte e a licença no rodapé. Esse crédito é exigido pela licença e não deve ser removido.
- **Arquivos gerados:**
  - `src/data/mercado.json`: produtos e tabelas;
  - `src/data/mercado-indice.json`: nomes para a busca global;
  - `public/mercado/*.jpg`: fotos (cerca de 4 MB).
- **Limitação:** os dados são colaborativos e podem estar desatualizados. A tela pede para conferir o rótulo.

## Como atualizar

```bash
python3 -I scripts/mercado.py baixar /tmp/off   # cerca de 15 minutos (a busca aceita ~10 pedidos por minuto)
python3 -I scripts/mercado.py montar /tmp/off   # filtra, ordena, baixa as fotos e grava os JSON
npm test && npm run build
```

O ambiente de nuvem **central-nutri** libera `br.openfoodfacts.org`, `world.openfoodfacts.org` e `images.openfoodfacts.org`.

## Só industrializados saudáveis

- **Lupa:** nenhum alerta "Alto em" da rotulagem frontal (veja os limites abaixo).
- **Nutri-Score:** até C, quando informado.
- **Composição:** sem gordura hidrogenada e sem açúcar, xarope ou maltodextrina como primeiro ingrediente.
- **Fora da seleção:** grupos tipicamente ultraprocessados e pouco nutritivos (recheados, salgadinhos de pacote, embutidos, achocolatados, empanados, instantâneos). A lista fica em `NAO_SAUDAVEL`.
- **Categorias pequenas:** uma categoria com menos de 4 produtos que passam no filtro não aparece. É o caso de sucos: os sucos integrais, mesmo sem açúcar adicionado, ficam com Nutri-Score D ou E.

**Selos** de cada produto:
- composição simples: NOVA 1 ou 2, ou até 4 ingredientes sem aditivos;
- fonte de proteínas: 5 g ou mais na porção;
- fonte de fibras: 2,5 g ou mais na porção;
- com edulcorante.

## Como os produtos são escolhidos

As regras de cada categoria ficam em `CATEGORIAS`, no começo de `scripts/mercado.py`.

**Filtros:**
- **Busca:** tags do Open Food Facts mais buscas por texto.
- **Nome:** filtros para incluir e excluir produtos.
- **Calorias plausíveis:** cada categoria tem uma faixa de calorias. Fora dela, o produto é tratado como erro de cadastro.
- **Dados obrigatórios:** foto, marca e tabela completa. Saem também os produtos com nome em outro idioma.

**Ordem dentro da categoria:**
1. Alertas "Alto em" da rotulagem frontal da ANVISA, calculados a partir dos dados por 100 g ou 100 ml.
   - Sólidos: açúcar adicionado ≥ 15 g, gordura saturada ≥ 6 g, sódio ≥ 600 mg.
   - Líquidos: açúcar adicionado ≥ 7,5 g, gordura saturada ≥ 3 g, sódio ≥ 300 mg.
   - Sem açúcar adicionado informado, usa açúcares totais, exceto nas categorias com açúcar natural do alimento.
   - Em azeites, castanhas e pasta de amendoim, a gordura saturada não conta.
2. Nutri-Score.
3. Grupo NOVA e número de aditivos.

**Limites da seleção:** até 16 produtos por categoria e no máximo 3 por marca.
