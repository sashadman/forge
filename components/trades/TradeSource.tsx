import type { Trade } from '@/types'
import { formatSalary, WAGE_PERIOD } from '@/utils/trades'

export function TradeSource({ trade }: { trade: Trade }) {
  return (
    <p className="mt-4 text-sm leading-6 text-slate-600">
      U.S. Bureau of Labor Statistics ·{' '}
      <a className="relative underline underline-offset-2" href={trade.bls.url}>
        {trade.bls.occupation}
      </a>
      {' '}· Updated {trade.bls.updated}
    </p>
  )
}

export function TradeWage({ trade }: { trade: Trade }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        U.S. median annual wage
      </p>
      <p className="mt-1 font-bold text-slate-950">{formatSalary(trade.median_salary)}</p>
      <a
        className="text-xs text-slate-600 underline underline-offset-2"
        href={trade.bls.url}
        aria-label={`BLS wages for ${trade.bls.occupation}, ${WAGE_PERIOD}`}
      >
        BLS · {WAGE_PERIOD}
      </a>
    </div>
  )
}
