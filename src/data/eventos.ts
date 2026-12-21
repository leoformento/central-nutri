import dados from './eventos.json'
import type { BaseEventos } from '../lib/eventos'

/**
 * Base de eventos. Nesta versão é um arquivo JSON versionado com o código:
 * a rotina semanal (docs/AUTOMACAO-EVENTOS.md) edita eventos.json, valida
 * com `npm run eventos:validar` e publica uma nova versão.
 */
export const BASE_EVENTOS = dados as BaseEventos
export const EVENTOS = BASE_EVENTOS.eventos
