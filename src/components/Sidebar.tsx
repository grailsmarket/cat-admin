'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname, useRouter } from 'next/navigation'
import { useUserContext } from '@/context/user'
import { useEnsName, useEnsAvatar } from 'wagmi'
import { mainnet } from 'wagmi/chains'

type SidebarProps = {
  mobileOpen?: boolean
  onMobileClose?: () => void
}

export default function Sidebar({ mobileOpen = false, onMobileClose }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { userAddress, handleSignOut, can } = useUserContext()
  const [quickSearch, setQuickSearch] = useState('')

  // Fetch ENS name and avatar
  const { data: ensName } = useEnsName({
    address: userAddress as `0x${string}` | undefined,
    chainId: mainnet.id,
  })
  const { data: ensAvatar } = useEnsAvatar({
    name: ensName ?? undefined,
    chainId: mainnet.id,
  })

  const isActive = (path: string) => {
    return pathname.startsWith(path)
  }

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (quickSearch.trim()) {
      const name = quickSearch.trim().endsWith('.eth') 
        ? quickSearch.trim() 
        : `${quickSearch.trim()}.eth`
      router.push(`/names/${encodeURIComponent(name)}`)
      setQuickSearch('')
      onMobileClose?.()
    }
  }

  const closeMobile = () => onMobileClose?.()

  return (
    <aside className={`bg-secondary border-border flex h-screen w-64 shrink-0 flex-col border-r fixed z-50 top-0 left-0 transition-transform duration-200 lg:sticky lg:translate-x-0 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
      {/* Logo */}
      <div className='border-border border-b p-6'>
        <div className='flex items-center gap-3'>
          <Image
            src='/logo.png'
            alt='Grails Admin'
            width={48}
            height={48}
            className='h-12 w-12'
            priority
            unoptimized
          />
          <div className='flex-1 min-w-0'>
            <h1 className='text-xl font-bold'>Grails Admin</h1>
            <p className='text-neutral text-sm'>Management Console</p>
          </div>
          {/* Mobile close button */}
          <button
            onClick={onMobileClose}
            className='rounded-lg p-1 text-neutral hover:text-foreground lg:hidden'
            aria-label='Close menu'
          >
            <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
              <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M6 18L18 6M6 6l12 12' />
            </svg>
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className='flex flex-1 flex-col p-4'>
        {/* Quick search bar */}
        {can('names') && (
          <form onSubmit={handleQuickSearch} className='mb-4'>
            <input
              type='text'
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              placeholder='Quick name search...'
              className='w-full rounded-lg border border-border bg-tertiary px-3 py-2 text-sm placeholder:text-neutral focus:border-primary focus:outline-none'
            />
          </form>
        )}

        <ul className='space-y-1'>
          {can('dashboard') && (
            <li>
              <Link
                href='/'
                onClick={closeMobile}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  pathname === '/'
                    ? 'bg-primary/10 text-primary'
                    : 'text-foreground hover:bg-tertiary'
                }`}
              >
                <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6'
                  />
                </svg>
                Dashboard
              </Link>
            </li>
          )}
          {can('categories') && (
            <li>
              {/* Parent: Categories */}
              <div
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium ${
                  pathname === '/categories' || pathname.startsWith('/categories/')
                    ? 'text-primary'
                    : 'text-foreground'
                }`}
              >
                <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10'
                  />
                </svg>
                Categories
              </div>
              {/* Sub-nav: Cat Dashboard */}
              <Link
                href='/categories/dashboard'
                onClick={closeMobile}
                className={`ml-4 flex items-center gap-3 rounded-lg px-4 py-2 text-sm transition-colors ${
                  pathname === '/categories/dashboard'
                    ? 'text-primary font-medium'
                    : 'text-neutral hover:text-foreground'
                }`}
              >
                <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z'
                  />
                </svg>
                Cat Dashboard
              </Link>
              {/* Sub-nav: View Categories */}
              <Link
                href='/categories'
                onClick={closeMobile}
                className={`ml-4 flex items-center gap-3 rounded-lg px-4 py-2 text-sm transition-colors ${
                  pathname === '/categories'
                    ? 'text-primary font-medium'
                    : 'text-neutral hover:text-foreground'
                }`}
              >
                <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M4 6h16M4 10h16M4 14h16M4 18h16'
                  />
                </svg>
                View Categories
              </Link>
              {/* Sub-nav: New Category */}
              <Link
                href='/categories/new'
                onClick={closeMobile}
                className={`ml-4 flex items-center gap-3 rounded-lg px-4 py-2 text-sm transition-colors ${
                  pathname === '/categories/new'
                    ? 'text-primary font-medium'
                    : 'text-neutral hover:text-foreground'
                }`}
              >
                <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z'
                  />
                </svg>
                New Category
              </Link>
            </li>
          )}
          {can('names') && (
            <li>
              <Link
                href='/names'
                onClick={closeMobile}
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive('/names')
                    ? 'bg-primary/10 text-primary'
                    : 'text-foreground hover:bg-tertiary'
                }`}
              >
                <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z'
                  />
                </svg>
                Name Lookup
              </Link>
            </li>
          )}
          {can('analytics') && (
            <li>
              {/* Parent: Analytics */}
              <div
                className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium ${
                  pathname === '/analytics' || pathname.startsWith('/analytics/')
                    ? 'text-primary'
                    : 'text-foreground'
                }`}
              >
                <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z'
                  />
                </svg>
                Analytics
              </div>
              {/* Sub-nav: Reg/Renewal */}
              <Link
                href='/analytics'
                onClick={closeMobile}
                className={`ml-4 flex items-center gap-3 rounded-lg px-4 py-2 text-sm transition-colors ${
                  pathname === '/analytics'
                    ? 'text-primary font-medium'
                    : 'text-neutral hover:text-foreground'
                }`}
              >
                <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z'
                  />
                </svg>
                Reg/Renewal
              </Link>
              {/* Sub-nav: Market Share */}
              <Link
                href='/analytics/market-share'
                onClick={closeMobile}
                className={`ml-4 flex items-center gap-3 rounded-lg px-4 py-2 text-sm transition-colors ${
                  pathname === '/analytics/market-share'
                    ? 'text-primary font-medium'
                    : 'text-neutral hover:text-foreground'
                }`}
              >
                <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z'
                  />
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z'
                  />
                </svg>
                Market Share
              </Link>
              {/* Sub-nav: Requests */}
              <Link
                href='/analytics/requests'
                onClick={closeMobile}
                className={`ml-4 flex items-center gap-3 rounded-lg px-4 py-2 text-sm transition-colors ${
                  pathname === '/analytics/requests'
                    ? 'text-primary font-medium'
                    : 'text-neutral hover:text-foreground'
                }`}
              >
                <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9'
                  />
                </svg>
                Requests
              </Link>
              {/* Sub-nav: Views */}
              <Link
                href='/analytics/views'
                onClick={closeMobile}
                className={`ml-4 flex items-center gap-3 rounded-lg px-4 py-2 text-sm transition-colors ${
                  pathname === '/analytics/views'
                    ? 'text-primary font-medium'
                    : 'text-neutral hover:text-foreground'
                }`}
              >
                <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M15 12a3 3 0 11-6 0 3 3 0 016 0z'
                  />
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z'
                  />
                </svg>
                Views
              </Link>
              {/* Sub-nav: Dashboards */}
              <Link
                href='/analytics/dashboards'
                onClick={closeMobile}
                className={`ml-4 flex items-center gap-3 rounded-lg px-4 py-2 text-sm transition-colors ${
                  pathname === '/analytics/dashboards'
                    ? 'text-primary font-medium'
                    : 'text-neutral hover:text-foreground'
                }`}
              >
                <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M4 5h6v6H4V5zm10 0h6v6h-6V5zM4 15h6v4H4v-4zm10 0h6v4h-6v-4z'
                  />
                </svg>
                Dashboards
              </Link>
            </li>
          )}
        </ul>

        {/* Notifications + Activity Log - pinned to bottom */}
        <div className='mt-auto flex flex-col gap-1 pt-4'>
          {can('comments') && (
            <Link
              href='/comments'
              onClick={closeMobile}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                isActive('/comments')
                  ? 'bg-primary/10 text-primary'
                  : 'text-foreground hover:bg-tertiary'
              }`}
            >
              <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z'
                />
              </svg>
              Comments
            </Link>
          )}
          {can('chat-moderation') && (
            <Link
              href='/chat-moderation'
              onClick={closeMobile}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                isActive('/chat-moderation')
                  ? 'bg-primary/10 text-primary'
                  : 'text-foreground hover:bg-tertiary'
              }`}
            >
              <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M7 8h10M7 12h6m-7 8l4-4h8a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h0z'
                />
              </svg>
              Chat Moderation
            </Link>
          )}
          {can('global-chat') && (
            <Link
              href='/global-chat'
              onClick={closeMobile}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                isActive('/global-chat')
                  ? 'bg-primary/10 text-primary'
                  : 'text-foreground hover:bg-tertiary'
              }`}
            >
              <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9'
                />
              </svg>
              Global Chat
            </Link>
          )}
          {/* Full admin only: backend endpoints require is_admin */}
          {can() && (
            <Link
              href='/compromised-names'
              onClick={closeMobile}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                isActive('/compromised-names')
                  ? 'bg-primary/10 text-primary'
                  : 'text-foreground hover:bg-tertiary'
              }`}
            >
              <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z'
                />
              </svg>
              Compromised Names
            </Link>
          )}
          {can('valuations') && (
            <Link
              href='/valuations/settings'
              onClick={closeMobile}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                isActive('/valuations')
                  ? 'bg-primary/10 text-primary'
                  : 'text-foreground hover:bg-tertiary'
              }`}
            >
              <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M9 7h6m-6 4h6m-6 4h4m5 4a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2h12z'
                />
              </svg>
              Valuations
            </Link>
          )}
          {can('notifications') && (
            <Link
              href='/notifications'
              onClick={closeMobile}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                isActive('/notifications')
                  ? 'bg-primary/10 text-primary'
                  : 'text-foreground hover:bg-tertiary'
              }`}
            >
              <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9'
                />
              </svg>
              Notifications
            </Link>
          )}
          {can('activity') && (
            <Link
              href='/activity'
              onClick={closeMobile}
              className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                isActive('/activity')
                  ? 'bg-primary/10 text-primary'
                  : 'text-foreground hover:bg-tertiary'
              }`}
            >
              <svg className='h-5 w-5' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
                <path
                  strokeLinecap='round'
                  strokeLinejoin='round'
                  strokeWidth={2}
                  d='M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z'
                />
              </svg>
              Activity Log
            </Link>
          )}
        </div>
      </nav>

      {/* User section */}
      <div className='border-border border-t p-4'>
        <div className='mb-3 flex items-center gap-3'>
          {/* Avatar */}
          <div className='relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-full bg-tertiary'>
            {ensAvatar ? (
              <Image
                src={ensAvatar}
                alt={ensName || 'Avatar'}
                fill
                className='object-cover'
              />
            ) : (
              <div className='flex h-full w-full items-center justify-center text-neutral text-lg font-bold'>
                {userAddress?.slice(2, 4).toUpperCase()}
              </div>
            )}
          </div>
          {/* Name/Address */}
          <div className='min-w-0 flex-1'>
            <p className='text-neutral text-xs'>Connected as</p>
            {ensName ? (
              <p className='truncate text-sm font-medium'>{ensName}</p>
            ) : (
              <p className='truncate font-mono text-sm'>
                {userAddress?.slice(0, 6)}...{userAddress?.slice(-4)}
              </p>
            )}
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className='text-neutral hover:text-error flex w-full items-center gap-2 text-sm transition-colors'
        >
          <svg className='h-4 w-4' fill='none' viewBox='0 0 24 24' stroke='currentColor'>
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={2}
              d='M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1'
            />
          </svg>
          Sign Out
        </button>
      </div>
    </aside>
  )
}

