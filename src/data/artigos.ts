import dados from './artigos.json'
import type { BaseArtigos } from '../lib/biblioteca'

/**
 * Biblioteca científica. Arquivo JSON versionado: a rotina periódica
 * (docs/AUTOMACAO-BIBLIOTECA.md) adiciona artigos como rascunho e só a
 * equipe técnica muda `validacao.status` para "validado".
 */
export const BASE_ARTIGOS = dados as BaseArtigos
export const ARTIGOS = BASE_ARTIGOS.artigos
