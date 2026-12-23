'use client'

import { useEffect, useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts'
import {
  fetchDashboardAnalytics,
  fetchDashboardLeaderboard,
  fetchDashboardUserLeaderboard,
  type DashboardAnalyticsData,
  type DashboardRange,
  type DashboardSort,
  type DashboardUserSort,
} from '@/api/analytics'
import { resolveAddresses } from '@/lib/ens'

const RANGES: Array<{ value: DashboardRange; label: string }> = [
  { value: '1d', label: '1 day' },
  { value: '7d', label: '7 days' },
  { value: '30d', label: '30 days' },
  { value: '90d', label: '90 days' },
]

const USER_SORTS: Array<{ value: DashboardUserSort; label: string }> = [
  { value: 'created', label: 'Most created' },
  { value: 'published', label: 'Most published' },
]

const DASHBOARD_SORTS: Array<{ value: DashboardSort; label: string }> = [
  { value: 'views', label: 'Most viewed' },
  { value: 'copies', label: 'Most copied' },
]

const tick = { fill: 'var(--neutral)', fontSize: 12 }

// Hourly buckets are shown in local time. Daily buckets start at UTC midnight.
function formatBucket(date: string, bucket: DashboardAnalyticsData['bucket'], full = false): string {
  const value = new Date(date)
  if (bucket === 'hour') {
    return value.toLocaleString('en-US', {
      hour: 'numeric',
      ...(full && { month: 'short', day: 'numeric' }),
    })
  }
  return value.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
    ...(full && { weekday: 'short', year: 'numeric' }),
  })
}

function useEnsNames(addresses: string[] | undefined) {
  const [names, setNames] = useState<Map<string, string | null>>(new Map())
  const key = addresses?.join(',') ?? ''

  useEffect(() => {
    if (!key) return
    let active = true
    resolveAddresses(key.split(',')).then((resolved) => {
      if (active) setNames(resolved)
    })
    return () => {
      active = false
    }
  }, [key])

  return names
}

function Address({ address, ensName }: { address: string; ensName?: string | null }) {
  return (
    <span title={address}>
      {ensName && <span className='mr-2 font-medium'>{ensName}</span>}
      <span className='text-neutral font-mono text-xs'>
        {address.slice(0, 6)}...{address.slice(-4)}
      </span>
    </span>
  )
}

function Toggle<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: Array<{ value: T; label: string }>
  value: T
  onChange: (value: T) => void
}) {
  return (
    <div role='group' aria-label={label} className='flex flex-wrap gap-2'>
      {options.map((option) => (
        <button
          key={option.value}
          type='button'
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
          className={`btn text-sm ${value === option.value ? 'btn-primary' : 'btn-secondary'}`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

function Section({
  title,
  note,
  controls,
  isLoading,
  error,
  emptyText,
  children,
}: {
  title: string
  note: string
  controls: React.ReactNode
  isLoading: boolean
  error?: string
  emptyText?: string
  children: React.ReactNode
}) {
  return (
    <section className='card min-w-0'>
      <div className='mb-4 flex flex-wrap items-start justify-between gap-4'>
        <div>
          <h2 className='text-lg font-semibold'>{title}</h2>
          <p className='text-neutral mt-1 text-sm'>{note}</p>
        </div>
        {controls}
      </div>
      {isLoading ? (
        <div className='bg-tertiary h-64 animate-pulse rounded' />
      ) : error ? (
        <div className='border-error bg-error/10 text-error rounded-lg border p-4 text-sm'>{error}</div>
      ) : emptyText ? (
        <div className='text-neutral flex h-32 items-center justify-center'>{emptyText}</div>
      ) : (
        children
      )}
    </section>
  )
}

function ActivityChart() {
  const [range, setRange] = useState<DashboardRange>('30d')
  const { data, isLoading } = useQuery({
    queryKey: ['analytics-dashboards', range],
    queryFn: () => fetchDashboardAnalytics(range),
    placeholderData: keepPreviousData,
  })
  const activity = data?.data

  return (
    <Section
      title='Created and published'
      note={
        activity
          ? `${activity.totals.created.toLocaleString()} created and ${activity.totals.published.toLocaleString()} published in this range`
          : 'New dashboards over time'
      }
      controls={<Toggle label='Chart range' options={RANGES} value={range} onChange={setRange} />}
      isLoading={isLoading}
      error={data?.error}
    >
      {activity && (
        <ResponsiveContainer width='100%' height={350}>
          <BarChart data={activity.series} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <CartesianGrid strokeDasharray='3 3' stroke='var(--border)' vertical={false} />
            <XAxis
              dataKey='date'
              stroke='var(--neutral)'
              tick={tick}
              tickFormatter={(date: string) => formatBucket(date, activity.bucket)}
              interval='preserveStartEnd'
              minTickGap={24}
            />
            <YAxis stroke='var(--neutral)' tick={tick} allowDecimals={false} />
            <Tooltip
              cursor={{ fill: 'var(--tertiary)' }}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <div className='border-border bg-secondary rounded-lg border p-3 shadow-lg'>
                    <p className='mb-2 text-sm font-medium'>{formatBucket(String(label), activity.bucket, true)}</p>
                    {payload.map((entry) => (
                      <div key={String(entry.dataKey)} className='flex items-center gap-2 text-xs'>
                        <span className='inline-block h-2 w-2 rounded-full' style={{ backgroundColor: entry.color }} />
                        <span className='text-neutral'>{entry.name}:</span>
                        <span className='font-medium'>{Number(entry.value).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                ) : null
              }
            />
            <Legend />
            <Bar dataKey='created' name='Created' fill='#3b82f6' radius={[2, 2, 0, 0]} />
            <Bar dataKey='published' name='Published' fill='#f97316' radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </Section>
  )
}

function UserLeaderboard() {
  const [sort, setSort] = useState<DashboardUserSort>('created')
  const { data, isLoading } = useQuery({
    queryKey: ['analytics-dashboards-users', sort],
    queryFn: () => fetchDashboardUserLeaderboard(sort),
    placeholderData: keepPreviousData,
  })
  const users = data?.data
  const ensNames = useEnsNames(users?.map((user) => user.address))

  return (
    <Section
      title='Top users'
      note='All time, top 50. Created includes copies of other dashboards.'
      controls={<Toggle label='Sort users' options={USER_SORTS} value={sort} onChange={setSort} />}
      isLoading={isLoading}
      error={data?.error}
      emptyText={users?.length === 0 ? 'No dashboards yet' : undefined}
    >
      <div className='overflow-x-auto'>
        <table className='text-sm'>
          <thead>
            <tr>
              <th>#</th>
              <th>User</th>
              <th style={{ textAlign: 'right' }}>Created</th>
              <th style={{ textAlign: 'right' }}>Of which copies</th>
              <th style={{ textAlign: 'right' }}>Published</th>
            </tr>
          </thead>
          <tbody>
            {users?.map((user, i) => (
              <tr key={user.address}>
                <td className='text-neutral'>{i + 1}</td>
                <td>
                  <Address address={user.address} ensName={ensNames.get(user.address.toLowerCase())} />
                </td>
                <td className='text-right'>{user.created.toLocaleString()}</td>
                <td className='text-right'>{user.copied.toLocaleString()}</td>
                <td className='text-right'>{user.published.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  )
}

function DashboardLeaderboard() {
  const [sort, setSort] = useState<DashboardSort>('views')
  const { data, isLoading } = useQuery({
    queryKey: ['analytics-dashboards-top', sort],
    queryFn: () => fetchDashboardLeaderboard(sort),
    placeholderData: keepPreviousData,
  })
  const dashboards = data?.data
  const ensNames = useEnsNames(dashboards?.map((dashboard) => dashboard.owner))

  return (
    <Section
      title='Top dashboards'
      note='All time, top 50 published. Views count each viewer once and exclude the owner.'
      controls={<Toggle label='Sort dashboards' options={DASHBOARD_SORTS} value={sort} onChange={setSort} />}
      isLoading={isLoading}
      error={data?.error}
      emptyText={dashboards?.length === 0 ? 'No published dashboards yet' : undefined}
    >
      <div className='overflow-x-auto'>
        <table className='text-sm'>
          <thead>
            <tr>
              <th>#</th>
              <th>Dashboard</th>
              <th>Owner</th>
              <th>Published</th>
              <th style={{ textAlign: 'right' }}>Views</th>
              <th style={{ textAlign: 'right' }}>Copies</th>
            </tr>
          </thead>
          <tbody>
            {dashboards?.map((dashboard, i) => (
              <tr key={dashboard.slug}>
                <td className='text-neutral'>{i + 1}</td>
                <td className='max-w-xs break-words'>
                  <a
                    href={`https://grails.app/dashboard/shared/${encodeURIComponent(dashboard.slug)}`}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='text-primary font-medium hover:underline'
                  >
                    {dashboard.name}
                  </a>
                </td>
                <td>
                  <Address address={dashboard.owner} ensName={ensNames.get(dashboard.owner.toLowerCase())} />
                </td>
                <td className='text-neutral whitespace-nowrap'>
                  {new Date(dashboard.publishedAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </td>
                <td className='text-right'>{dashboard.views.toLocaleString()}</td>
                <td className='text-right'>{dashboard.copies.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  )
}

export default function DashboardAnalyticsPage() {
  return (
    <div className='p-4 lg:p-8'>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold'>Dashboards</h1>
        <p className='text-neutral mt-1'>Custom dashboards users have created and published</p>
      </div>
      <div className='grid gap-6'>
        <ActivityChart />
        <UserLeaderboard />
        <DashboardLeaderboard />
      </div>
    </div>
  )
}
