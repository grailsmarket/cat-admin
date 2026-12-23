import { NextRequest, NextResponse } from 'next/server'
import { requireAccess } from '@/lib/auth'
import { getPool } from '@/lib/db'

// All-time leaderboards. Copies of other dashboards count as created.
const USERS_QUERY = `
  SELECT
    u.address,
    COUNT(*)::int AS created,
    COUNT(*) FILTER (WHERE d.forked_from_id IS NOT NULL)::int AS copied,
    COUNT(*) FILTER (WHERE d.is_public)::int AS published
  FROM dashboard_layouts d
  JOIN users u ON u.id = d.user_id
  GROUP BY u.id, u.address`

const DASHBOARDS_QUERY = `
  SELECT
    d.name,
    d.public_slug AS slug,
    u.address AS owner,
    d.published_at AS "publishedAt",
    d.view_count AS views,
    d.fork_count AS copies
  FROM dashboard_layouts d
  JOIN users u ON u.id = d.user_id
  WHERE d.is_public`

const QUERIES = new Map([
  ['users:created', `${USERS_QUERY} ORDER BY created DESC, published DESC, u.id LIMIT 50`],
  ['users:published', `${USERS_QUERY} ORDER BY published DESC, created DESC, u.id LIMIT 50`],
  ['dashboards:views', `${DASHBOARDS_QUERY} ORDER BY views DESC, copies DESC, d.id LIMIT 50`],
  ['dashboards:copies', `${DASHBOARDS_QUERY} ORDER BY copies DESC, views DESC, d.id LIMIT 50`],
])

export async function GET(request: NextRequest) {
  const access = await requireAccess(request, 'analytics')
  if (!access.ok) return access.response

  const { searchParams } = request.nextUrl
  const query = QUERIES.get(`${searchParams.get('type')}:${searchParams.get('sort')}`)
  if (!query) {
    return NextResponse.json(
      { error: 'Expected type=users with sort=created|published, or type=dashboards with sort=views|copies' },
      { status: 400 }
    )
  }

  try {
    const result = await getPool().query(query)
    return NextResponse.json({ success: true, data: result.rows })
  } catch (error) {
    console.error('Dashboard leaderboard error:', error)
    return NextResponse.json(
      {
        error: 'Failed to fetch dashboard leaderboard',
        details: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    )
  }
}
