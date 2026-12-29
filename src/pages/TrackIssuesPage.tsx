import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react'
import { EmptyStateIllustration } from '../assets/illustrations'
import { BloopMascot } from '../components/BloopMascot'
import { IssueCard } from '../components/IssueCard'
import { IssueDetailModal } from '../components/IssueDetailModal'
import { useBloop } from '../hooks/useBloopStore'
import { AppLayout } from '../layouts/AppLayout'
import { CATEGORIES, STATUSES } from '../utils/constants'
import { cn } from '../utils/formatters'
import type { IssueCategory, IssueStatus } from '../utils/types'

type SortKey = 'newest' | 'upvotes' | 'updated'

export function TrackIssuesPage() {
  const { issues, profile, isLoadingIssues, toggleUpvote } = useBloop()
  const [searchParams, setSearchParams] = useSearchParams()

  const paramStatus = searchParams.get('status')
  const statusFilter: IssueStatus | 'All' =
    paramStatus && STATUSES.includes(paramStatus as IssueStatus)
      ? (paramStatus as IssueStatus)
      : 'All'

  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | 'All'>('All')
  const [sortBy, setSortBy] = useState<SortKey>('newest')
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null)

  const statusCounts = useMemo(() => {
    return {
      All: issues.length,
      Pending: issues.filter((i) => i.status === 'Pending').length,
      'In Progress': issues.filter((i) => i.status === 'In Progress').length,
      Resolved: issues.filter((i) => i.status === 'Resolved').length,
    }
  }, [issues])

  const filteredIssues = useMemo(() => {
    const q = query.trim().toLowerCase()
    return issues
      .filter((issue) => {
        if (statusFilter !== 'All' && issue.status !== statusFilter) return false
        if (categoryFilter !== 'All' && issue.category !== categoryFilter) return false
        if (q) {
          const hay = `${issue.code} ${issue.title} ${issue.description} ${issue.building} ${issue.location} ${issue.category}`.toLowerCase()
          return hay.includes(q)
        }
        return true
      })
      .sort((a, b) => {
        if (sortBy === 'upvotes') return b.upvotes - a.upvotes
        if (sortBy === 'updated')
          return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime()
      })
  }, [issues, query, statusFilter, categoryFilter, sortBy])

  const hasActiveFilters =
    query.trim() !== '' ||
    statusFilter !== 'All' ||
    categoryFilter !== 'All'

  const resetFilters = () => {
    setQuery('')
    setCategoryFilter('All')
    setSearchParams({})
  }

  return (
    <AppLayout mode="student">
      <div className="space-y-6 animate-slide-up">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-[#25233B]">
              My submitted reports
            </h1>
            <p className="text-sm text-[#666380] mt-1">
              Track status changes, view administrator updates, and manage your pending tickets.
            </p>
          </div>
          <Link
            to="/report"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bloop-btn-primary font-display font-bold text-sm shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.6]" />
            New Report
          </Link>
        </div>

        {/* Filter Toolbar Card */}
        <div className="bg-white rounded-[26px] border border-[#ECE9F6] shadow-[var(--shadow-soft)] p-4 sm:p-5 space-y-4">
          {/* Top row: Search + Scope + Sort */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1 min-w-0">
              <Search className="w-4 h-4 text-[#8C88A4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title, ticket code (BLP-1054), room, or building..."
                className="w-full min-h-[44px] rounded-2xl border border-[#E5E1F3] bg-[#FAF9FD] focus:bg-white pl-10 pr-10 py-2.5 text-sm text-[#242238] placeholder:text-[#9692AD] outline-none focus:border-[#7558F5] focus:ring-2 focus:ring-[#7558F5]/15"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="p-1 rounded-lg text-[#8C88A4] hover:text-[#242238] absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
              <span className="inline-flex items-center px-3 py-2 rounded-2xl bg-[#EFEAFF] text-[#5234D6] text-xs font-bold whitespace-nowrap">
                Private · Only your reports
              </span>

              <div className="relative flex items-center">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#7558F5] absolute left-3 pointer-events-none" />
                <select
                  aria-label="Sort issues"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortKey)}
                  className="min-h-[44px] rounded-2xl border border-[#E5E1F3] bg-[#FAF9FD] pl-8 pr-3 py-2 text-xs font-bold text-[#242238] outline-none focus:border-[#7558F5]"
                >
                  <option value="newest">Newest first</option>
                  <option value="updated">Recently updated</option>
                  <option value="upvotes">Most supported</option>
                </select>
              </div>
            </div>
          </div>

          {/* Status Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            {(['All', ...STATUSES] as const).map((status) => {
              const active = statusFilter === status
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => {
                    if (status === 'All') {
                      setSearchParams({})
                    } else {
                      setSearchParams({ status })
                    }
                  }}
                  className={cn(
                    'min-h-[40px] inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold border transition-all shrink-0 cursor-pointer',
                    active
                      ? 'bg-[#7558F5] text-white border-[#7558F5] shadow-xs'
                      : 'bg-white text-[#54506D] border-[#ECE9F6] hover:border-[#D7CCFF] hover:text-[#5234D6]',
                  )}
                >
                  {status}
                  <span
                    className={cn(
                      'px-1.5 py-0.5 rounded-full text-[10px] font-bold',
                      active ? 'bg-white/20 text-white' : 'bg-[#F4F2FA] text-[#65627C]',
                    )}
                  >
                    {statusCounts[status]}
                  </span>
                </button>
              )
            })}
          </div>

          {/* Category Filter Chips */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 border-t border-[#F0EDF8]">
            <span className="text-[11px] font-bold text-[#8C88A4] shrink-0 pr-1">Category:</span>
            {(['All', ...CATEGORIES] as const).map((cat) => {
              const active = categoryFilter === cat
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={cn(
                    'min-h-[38px] px-3 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer border',
                    active
                      ? 'bg-[#EFEAFF] text-[#5234D6] border-[#7558F5]/40'
                      : 'bg-[#FAF9FD] text-[#65627C] border-transparent hover:border-[#ECE9F6] hover:bg-white',
                  )}
                >
                  {cat}
                </button>
              )
            })}
          </div>
        </div>

        {/* Results Meta */}
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#65627C]">
          <span>
            Showing <strong className="text-[#242238]">{filteredIssues.length}</strong>{' '}
            {filteredIssues.length === 1 ? 'report' : 'reports'}
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-[#7558F5] hover:text-[#5C3EE0] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset filters
            </button>
          )}
        </div>

        {/* Issues Grid, Loading State, or Empty State */}
        {isLoadingIssues ? (
          <div className="bg-white rounded-[28px] border border-[#EBE7F6] p-12 flex flex-col items-center text-center gap-3">
            <BloopMascot mood="thinking" size="lg" />
            <p className="font-display font-bold text-base text-[#25233B]">
              Fetching your reports…
            </p>
          </div>
        ) : filteredIssues.length === 0 ? (
          <div className="bg-white rounded-[28px] border border-[#ECE9F6] p-10 sm:p-14 text-center">
            <EmptyStateIllustration />
            <h2 className="font-display font-extrabold text-xl text-[#242238] mt-4">
              No matching reports found
            </h2>
            <p className="text-sm text-[#65627C] mt-1.5 max-w-md mx-auto">
              Try clearing a filter or searching for another building. If you spotted a brand-new
              problem, you can report it right now.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={resetFilters}
                className="px-5 py-2.5 rounded-2xl bg-[#EFEAFF] text-[#5234D6] font-display font-bold text-sm hover:bg-[#E2D9FF] transition-colors cursor-pointer"
              >
                Clear all filters
              </button>
              <Link
                to="/report"
                className="px-5 py-2.5 rounded-2xl bg-[#7558F5] text-white font-display font-bold text-sm hover:bg-[#5C3EE0] transition-colors"
              >
                Report an Issue
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
            {filteredIssues.map((issue) => (
              <IssueCard
                key={issue.id}
                issue={issue}
                compact={profile.settings.compactCards}
                onSelect={(item) => setSelectedIssueId(item.id)}
                onUpvote={toggleUpvote}
              />
            ))}
          </div>
        )}
      </div>

      <IssueDetailModal
        issueId={selectedIssueId}
        onClose={() => setSelectedIssueId(null)}
      />
    </AppLayout>
  )
}
