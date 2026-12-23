import { NextRequest, NextResponse } from 'next/server'
import { requireAccess } from '@/lib/auth'
import { getPool } from '@/lib/db'

// Each range ends with the current, partial bucket. Buckets are aligned to UTC.
const RANGES = {
  '1d': { unit: 'hour', step: '1 hour', back: '23 hours' },
  '7d': { unit: 'day', step: '24 hours', back: '144 hours' },
  '30d': { unit: 'day', step: '24 hours', back: '696 hours' },
  '90d': { unit: 'day', step: '24 hours', back: '2136 hours' },
} as const

function isRange(value: string): value is keyof typeof RANGES {
  return Object.hasOwn(RANGES, value)
}

export async function GET(request: NextRequest) {
  const access = await requireAccess(request, 'analytics')
  if (!access.ok) return access.response

  const range = request.nextUrl.searchParams.get('range') ?? '30d'
  if (!isRange(range)) {
    return NextResponse.json({ error: 'range must be one of: 1d, 7d, 30d, 90d' }, { status: 400 })
  }
  const { unit, step, back } = RANGES[range]

  try {
    const result = await getPool().query<{ date: Date; created: number; published: number }>(
      `WITH buckets AS (
        SELECT generate_series(
          DATE_TRUNC($1, NOW(), 'UTC') - $2::interval,
          DATE_TRUNC($1, NOW(), 'UTC'),
          $3::interval
        ) AS date
      ),
      created AS (
        SELECT DATE_TRUNC($1, created_at, 'UTC') AS date, COUNT(*)::int AS total
        FROM dashboard_layouts
        WHERE created_at >= (SELECT MIN(date) FROM buckets)
        GROUP BY 1
      ),
      published AS (
        SELECT DATE_TRUNC($1, published_at, 'UTC') AS date, COUNT(*)::int AS total
        FROM dashboard_layouts
        WHERE is_public AND published_at >= (SELECT MIN(date) FROM buckets)
        GROUP BY 1
      )
      SELECT b.date, COALESCE(c.total, 0) AS created, COALESCE(p.total, 0) AS published
      FROM buckets b
      LEFT JOIN created c ON c.date = b.date
      LEFT JOIN published p ON p.date = b.date
      ORDER BY b.date`,
      [unit, back, step]
    )

    const series = result.rows.map((row) => ({ ...row, date: row.date.toISOString() }))
    return NextResponse.json({
      success: true,
      data: {
        range,
        bucket: unit,
        totals: {
          created: series.reduce((sum, row) => sum + row.created, 0),
          published: series.reduce((sum, row) => sum + row.published, 0),
        },
        series,
      },
    })
  } catch (error) {
    console.error('Dashboard analytics error:', error)
    return NextResponse.json(
      {
        error: 'Failed to fetch dashboard analytics',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
