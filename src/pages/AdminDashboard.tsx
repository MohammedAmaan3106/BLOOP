import { useMemo, useState } from 'react'
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  Clock3,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  TrendingUp,
  Wrench,
  X,
} from 'lucide-react'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { BloopMascot } from '../components/BloopMascot'
import { IssueDetailModal } from '../components/IssueDetailModal'
import { StatCard } from '../components/StatCard'
import {
  CategoryBadge,
  PriorityBadge,
  StatusBadge,
} from '../components/StatusBadge'
import { useBloop } from '../hooks/useBloopStore'
import { AppLayout } from '../layouts/AppLayout'
import {
  CATEGORIES,
  CATEGORY_META,
  STAFF_ASSIGNEES,
  STATUSES,
} from '../utils/constants'
import { cn, formatDateTime, formatRelativeTime, formatShortDate } from '../utils/formatters'
import type { IssueCategory, IssueStatus } from '../utils/types'

function toMonthKey(iso: string): string | null {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return null
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  return `${year}-${month}`
}

function formatMonthLabel(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split('-')
  const date = new Date(Number(yearStr), Number(monthStr) - 1, 1)
  if (Number.isNaN(date.getTime())) return monthKey
  return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
}

export function AdminDashboard() {
  const {
    authMode,
    issues,
    counts,
    isLoadingIssues,
    issuesError,
    lastSyncedAt,
    refreshIssues,
    updateIssueStatus,
    updateIssueAssignee,
    resetDemoData,
  } = useBloop()

  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<IssueStatus | 'All'>('All')
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | 'All'>('All')
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null)

  const hasError = Boolean(issuesError)
  const resolutionRateLabel =
    hasError || counts.total === 0
      ? '—'
      : `${Math.round((counts.resolved / counts.total) * 100)}%`

  // Real monthly trend computed strictly from public.reports.created_at and
  // public.report_timeline (with updated_at fallback only if a Resolved report
  // lacks an explicit Resolved timeline event).
  const monthlyTrendData = useMemo(() => {
    const buckets = new Map<string, { monthKey: string; label: string; reported: number; resolved: number }>()

    const ensureBucket = (key: string) => {
      let existing = buckets.get(key)
      if (!existing) {
        existing = {
          monthKey: key,
          label: formatMonthLabel(key),
          reported: 0,
          resolved: 0,
        }
        buckets.set(key, existing)
      }
      return existing
    }

    issues.forEach((issue) => {
      const createdKey = toMonthKey(issue.submittedAt)
      if (createdKey) {
        ensureBucket(createdKey).reported += 1
      }

      const resolvedEvents = issue.timeline.filter((evt) => evt.status === 'Resolved')
      if (resolvedEvents.length > 0) {
        // Count the latest resolution event per report to stay aligned with resolved counts
        const latestResolved = resolvedEvents.reduce((latest, curr) =>
          new Date(curr.timestamp).getTime() > new Date(latest.timestamp).getTime() ? curr : latest,
        )
        const resolvedKey = toMonthKey(latestResolved.timestamp)
        if (resolvedKey && issue.status === 'Resolved') {
          ensureBucket(resolvedKey).resolved += 1
        }
      } else if (issue.status === 'Resolved') {
        const updatedKey = toMonthKey(issue.updatedAt)
        if (updatedKey) {
          ensureBucket(updatedKey).resolved += 1
        }
      }
    })

    return Array.from(buckets.values()).sort((a, b) => a.monthKey.localeCompare(b.monthKey))
  }, [issues])

  // Real category distribution from live reports
  const categoryPieData = useMemo(() => {
    const map = new Map<IssueCategory, number>()
    CATEGORIES.forEach((c) => map.set(c, 0))
    issues.forEach((i) => map.set(i.category, (map.get(i.category) ?? 0) + 1))
    return CATEGORIES.map((name) => ({
      name,
      value: map.get(name) ?? 0,
      color: CATEGORY_META[name].color,
    })).filter((d) => d.value > 0)
  }, [issues])

  // Real recent activity derived from public.report_timeline
  const recentActivity = useMemo(() => {
    return issues
      .flatMap((issue) =>
        issue.timeline.map((evt) => ({
          ...evt,
          issueId: issue.id,
          issueCode: issue.code,
          issueTitle: issue.title,
        })),
      )
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 6)
  }, [issues])

  const filteredIssues = useMemo(() => {
    const q = query.trim().toLowerCase()
    return issues
      .filter((issue) => {
        if (statusFilter !== 'All' && issue.status !== statusFilter) return false
        if (categoryFilter !== 'All' && issue.category !== categoryFilter) return false
        if (q) {
          const hay = `${issue.code} ${issue.title} ${issue.building} ${issue.location} ${issue.reportedBy} ${issue.assignee ?? ''}`.toLowerCase()
          return hay.includes(q)
        }
        return true
      })
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
  }, [issues, query, statusFilter, categoryFilter])

  const useBarFallback = monthlyTrendData.length === 1

  return (
    <AppLayout mode="admin">
      <div className="space-y-6 animate-slide-up">
        {/* Light Executive Admin Header Banner */}
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-white via-[#F4F6FF] to-[#F3EEFF] p-5 sm:p-7 border border-[#DCE3FB] shadow-[var(--shadow-soft)]">
          <div
            className="absolute -right-14 -top-14 w-56 h-56 rounded-full bg-[#4C8DFF]/12 blur-2xl pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute left-1/3 -bottom-16 w-48 h-48 rounded-full bg-[#7558F5]/10 blur-2xl pointer-events-none"
            aria-hidden="true"
          />
          <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-center gap-4 min-w-0">
              <BloopMascot mood="encouraging" size="md" className="hidden sm:inline-flex" label="BLOOP mascot ready" />
              <div className="min-w-0">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF2FF] text-[#1D5ED6] border border-[#CBE0FF] text-[11px] font-bold mb-2">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin Operations
                </span>
                <h1 className="font-display font-extrabold text-xl sm:text-3xl tracking-tight text-[#25233B]">
                  Campus Operations Console
                </h1>
                <p className="text-xs sm:text-sm text-[#666380] mt-1 max-w-xl">
                  Live metrics and triage tools backed directly by submitted campus reports.
                  {lastSyncedAt && !hasError && (
                    <span className="block sm:inline sm:ml-2 text-[11px] font-medium text-[#817D9A]">
                      Updated {formatDateTime(lastSyncedAt)}
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-stretch sm:items-center gap-2.5 shrink-0">
              <div className="px-4 py-2 rounded-2xl bg-white border border-[#DCE3FB] shadow-xs flex flex-col justify-center">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#7A7694]">
                  Resolution Rate
                </div>
                <div className="font-display font-extrabold text-lg sm:text-xl text-[#1E8A5C] inline-flex items-center gap-1.5 leading-tight">
                  <TrendingUp className="w-4 h-4 shrink-0" />
                  {resolutionRateLabel}
                </div>
              </div>

              <button
                type="button"
                onClick={() => void refreshIssues()}
                disabled={isLoadingIssues}
                className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white hover:bg-[#EBF2FF] border border-[#DCE3FB] text-xs font-bold text-[#1D5ED6] transition-colors disabled:opacity-60 cursor-pointer active:scale-95"
              >
                <RefreshCw className={cn('w-4 h-4', isLoadingIssues && 'animate-spin')} />
                Refresh
              </button>

              {authMode === 'local-demo' && (
                <button
                  type="button"
                  onClick={resetDemoData}
                  className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white hover:bg-[#EFEAFF] border border-[#DCE3FB] text-xs font-bold text-[#5234D6] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Honest Error State (never falls back to fake numbers) */}
        {hasError && (
          <div className="rounded-[24px] bg-[#FFF0F4] border border-[#FFD1E2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-[#C52E64] shrink-0 mt-0.5" />
              <div>
                <h2 className="font-display font-bold text-sm text-[#8F1F4A]">
                  Unable to load live analytics
                </h2>
                <p className="text-xs text-[#A3365E] mt-0.5 break-words">{issuesError}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void refreshIssues()}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white border border-[#FFC0D6] text-xs font-bold text-[#C52E64] hover:bg-[#FFE4ED] shrink-0 cursor-pointer"
            >
              Try again
            </button>
          </div>
        )}

        {/* Summary KPI Cards — strictly calculated from live records */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          <StatCard
            label="Total Reports"
            value={hasError ? '—' : counts.total}
            subtext={hasError ? 'Unavailable' : `${counts.pending} + ${counts.inProgress} + ${counts.resolved}`}
            icon={<ClipboardList className="w-5 h-5" />}
            accentBg="#EFEAFF"
            accentColor="#7558F5"
            blobColor="#F3EEFF"
            onClick={() => setStatusFilter('All')}
          />
          <StatCard
            label="Pending"
            value={hasError ? '—' : counts.pending}
            subtext={hasError ? 'Unavailable' : 'Awaiting review'}
            icon={<Clock3 className="w-5 h-5" />}
            accentBg="#FFF8E6"
            accentColor="#C98A00"
            blobColor="#FFF3CE"
            onClick={() => setStatusFilter('Pending')}
          />
          <StatCard
            label="In Progress"
            value={hasError ? '—' : counts.inProgress}
            subtext={hasError ? 'Unavailable' : 'Active work'}
            icon={<Wrench className="w-5 h-5" />}
            accentBg="#EBF2FF"
            accentColor="#3174E8"
            blobColor="#E4EEFF"
            onClick={() => setStatusFilter('In Progress')}
          />
          <StatCard
            label="Resolved"
            value={hasError ? '—' : counts.resolved}
            subtext={hasError ? 'Unavailable' : 'Completed'}
            icon={<CheckCircle2 className="w-5 h-5" />}
            accentBg="#E9FAF2"
            accentColor="#1E8A5C"
            blobColor="#DFF7EC"
            onClick={() => setStatusFilter('Resolved')}
          />
        </div>

        {/* Live Analytics Charts */}
        <div className="grid lg:grid-cols-12 gap-5 sm:gap-6">
          {/* Monthly Report & Resolution Trend */}
          <div className="lg:col-span-7 bg-white rounded-[26px] border border-[#EBE7F6] shadow-[var(--shadow-soft)] p-5 sm:p-6 min-w-0">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
              <div className="min-w-0">
                <h2 className="font-display font-extrabold text-base sm:text-lg text-[#25233B]">
                  Monthly report trends
                </h2>
                <p className="text-xs text-[#666380]">
                  Calculated from actual submission and resolution dates
                </p>
              </div>
              {monthlyTrendData.length > 0 && !hasError && (
                <div className="flex items-center gap-3 text-[11px] font-semibold">
                  <span className="inline-flex items-center gap-1.5 text-[#5234D6]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#7558F5]" />
                    Reported
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-[#1B7B50]">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#38B87E]" />
                    Resolved
                  </span>
                </div>
              )}
            </div>

            {hasError ? (
              <div className="h-[220px] sm:h-[250px] flex flex-col items-center justify-center text-center px-4">
                <AlertCircle className="w-7 h-7 text-[#C52E64] mb-2" />
                <p className="text-xs font-semibold text-[#666380]">Chart unavailable due to a loading error.</p>
              </div>
            ) : isLoadingIssues ? (
              <div className="h-[220px] sm:h-[250px] flex flex-col items-center justify-center gap-2">
                <BloopMascot mood="thinking" size="md" />
                <p className="text-xs font-semibold text-[#666380]">Loading trend data…</p>
              </div>
            ) : monthlyTrendData.length === 0 ? (
              <div className="h-[220px] sm:h-[250px] flex flex-col items-center justify-center text-center px-4">
                <BloopMascot mood="thinking" size="md" className="mb-2" />
                <p className="font-display font-bold text-sm text-[#25233B]">
                  No report history yet
                </p>
                <p className="text-xs text-[#666380] mt-1 max-w-xs">
                  Monthly submission and resolution trends will appear automatically as students submit reports.
                </p>
              </div>
            ) : (
              <div className="h-[220px] sm:h-[250px] w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  {useBarFallback ? (
                    <BarChart
                      data={monthlyTrendData}
                      margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="4 4" stroke="#EFEAF8" vertical={false} />
                      <XAxis
                        dataKey="label"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#666380', fontSize: 11, fontWeight: 600 }}
                      />
                      <YAxis
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#8C88A4', fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '14px',
                          border: '1px solid #EBE7F6',
                          fontSize: '12px',
                          boxShadow: '0 10px 28px -10px rgba(37,35,59,0.14)',
                        }}
                      />
                      <Bar dataKey="reported" name="Reported" fill="#7558F5" radius={[8, 8, 4, 4]} maxBarSize={44} />
                      <Bar dataKey="resolved" name="Resolved" fill="#38B87E" radius={[8, 8, 4, 4]} maxBarSize={44} />
                    </BarChart>
                  ) : (
                    <AreaChart
                      data={monthlyTrendData}
                      margin={{ top: 8, right: 8, left: -24, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="bloopReported" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#7558F5" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#7558F5" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="bloopResolved" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#38B87E" stopOpacity={0.26} />
                          <stop offset="95%" stopColor="#38B87E" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="4 4" stroke="#EFEAF8" vertical={false} />
                      <XAxis
                        dataKey="label"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#666380', fontSize: 11, fontWeight: 600 }}
                      />
                      <YAxis
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#8C88A4', fontSize: 11 }}
                      />
                      <Tooltip
                        contentStyle={{
                          borderRadius: '14px',
                          border: '1px solid #EBE7F6',
                          fontSize: '12px',
                          boxShadow: '0 10px 28px -10px rgba(37,35,59,0.14)',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="reported"
                        name="Reported"
                        stroke="#7558F5"
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#bloopReported)"
                      />
                      <Area
                        type="monotone"
                        dataKey="resolved"
                        name="Resolved"
                        stroke="#38B87E"
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#bloopResolved)"
                      />
                    </AreaChart>
                  )}
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Donut Category Breakdown */}
          <div className="lg:col-span-5 bg-white rounded-[26px] border border-[#EBE7F6] shadow-[var(--shadow-soft)] p-5 sm:p-6 flex flex-col min-w-0">
            <div className="mb-4">
              <h2 className="font-display font-extrabold text-base sm:text-lg text-[#25233B]">
                Issues by category
              </h2>
              <p className="text-xs text-[#666380]">Tap a category to filter the list below</p>
            </div>

            {hasError ? (
              <div className="flex-1 min-h-[200px] flex flex-col items-center justify-center text-center">
                <AlertCircle className="w-7 h-7 text-[#C52E64] mb-2" />
                <p className="text-xs font-semibold text-[#666380]">Unable to load breakdown.</p>
              </div>
            ) : isLoadingIssues ? (
              <div className="flex-1 min-h-[200px] flex flex-col items-center justify-center gap-2">
                <BloopMascot mood="thinking" size="md" />
                <p className="text-xs font-semibold text-[#666380]">Loading categories…</p>
              </div>
            ) : categoryPieData.length === 0 ? (
              <div className="flex-1 min-h-[200px] flex flex-col items-center justify-center text-center px-4">
                <BloopMascot mood="encouraging" size="md" className="mb-2" />
                <p className="font-display font-bold text-sm text-[#25233B]">
                  All clear right now
                </p>
                <p className="text-xs text-[#666380] mt-1">
                  Category counts will populate when reports come in.
                </p>
              </div>
            ) : (
              <div className="flex-1 flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-4">
                <div className="w-[172px] h-[172px] shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryPieData}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={50}
                        outerRadius={78}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {categoryPieData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          borderRadius: '12px',
                          border: '1px solid #EBE7F6',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-2 w-full">
                  {categoryPieData.map((entry) => (
                    <button
                      key={entry.name}
                      type="button"
                      onClick={() =>
                        setCategoryFilter(categoryFilter === entry.name ? 'All' : entry.name)
                      }
                      className={cn(
                        'min-h-[40px] flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer border',
                        categoryFilter === entry.name
                          ? 'bg-[#EFEAFF] border-[#DCD2FF] font-bold text-[#5234D6]'
                          : 'bg-[#FAF9FD] border-transparent hover:bg-[#F3F0FA] text-[#54506D]',
                      )}
                    >
                      <span className="flex items-center gap-1.5 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: entry.color }}
                        />
                        <span className="truncate font-medium">{entry.name}</span>
                      </span>
                      <span className="font-bold text-[#25233B] shrink-0">{entry.value}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live Timeline Activity Feed */}
        {!hasError && recentActivity.length > 0 && (
          <section className="bg-white rounded-[26px] border border-[#EBE7F6] shadow-[var(--shadow-soft)] p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-4 h-4 text-[#4C8DFF]" />
              <h2 className="font-display font-extrabold text-base sm:text-lg text-[#25233B]">
                Recent timeline activity
              </h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {recentActivity.map((act) => {
                const dotColor =
                  act.status === 'Resolved'
                    ? '#38B87E'
                    : act.status === 'In Progress'
                      ? '#4C8DFF'
                      : act.status === 'Pending'
                        ? '#F5B72E'
                        : '#7558F5'
                return (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() => setSelectedIssueId(act.issueId)}
                    className="text-left rounded-2xl bg-[#FAF9FD] hover:bg-[#F4F1FF] border border-[#EFEBF8] p-3.5 transition-colors cursor-pointer min-w-0"
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#5234D6]">
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: dotColor }} />
                        {act.issueCode}
                      </span>
                      <span className="text-[10px] font-medium text-[#817D9A] shrink-0">
                        {formatRelativeTime(act.timestamp)}
                      </span>
                    </div>
                    <p className="font-display font-bold text-xs text-[#25233B] truncate">
                      {act.title}
                    </p>
                    <p className="text-[11px] text-[#666380] truncate mt-0.5">
                      {act.issueTitle}
                    </p>
                  </button>
                )
              })}
            </div>
          </section>
        )}

        {/* Recent Complaints Management Table / Mobile Cards */}
        <section className="bg-white rounded-[26px] border border-[#EBE7F6] shadow-[var(--shadow-soft)] overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-[#F1EEF9] space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div>
                <h2 className="font-display font-extrabold text-base sm:text-xl text-[#25233B]">
                  Recent complaints &amp; triage
                </h2>
                <p className="text-xs text-[#666380]">
                  Update status or assignee directly—or open Manage for resolution notes.
                </p>
              </div>
              <span className="inline-flex px-3 py-1 rounded-full bg-[#F4F2FA] text-xs font-bold text-[#54506D] self-start sm:self-auto">
                {hasError ? '—' : `${filteredIssues.length} matching`}
              </span>
            </div>

            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-[#8C88A4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search code, title, building, student..."
                  className="w-full min-h-[44px] rounded-2xl border border-[#E5E1F3] bg-[#FAF9FD] focus:bg-white pl-10 pr-10 py-2.5 text-sm text-[#25233B] placeholder:text-[#9692AD] outline-none focus:border-[#7558F5]"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    className="w-9 h-9 flex items-center justify-center rounded-xl text-[#8C88A4] hover:text-[#25233B] absolute right-1.5 top-1/2 -translate-y-1/2 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-nowrap items-center gap-2.5 shrink-0">
                <div className="relative flex items-center min-w-0">
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#7558F5] absolute left-3 pointer-events-none" />
                  <select
                    aria-label="Filter by status"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as IssueStatus | 'All')}
                    className="w-full min-h-[44px] rounded-2xl border border-[#E5E1F3] bg-[#FAF9FD] pl-8 pr-3 py-2.5 text-xs font-bold text-[#25233B] outline-none focus:border-[#7558F5]"
                  >
                    <option value="All">All statuses</option>
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
                <select
                  aria-label="Filter by category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value as IssueCategory | 'All')}
                  className="w-full min-h-[44px] rounded-2xl border border-[#E5E1F3] bg-[#FAF9FD] px-3 py-2.5 text-xs font-bold text-[#25233B] outline-none focus:border-[#7558F5]"
                >
                  <option value="All">All categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAF9FD] border-b border-[#EFEAF8] text-[11px] font-bold uppercase tracking-wider text-[#7A7694]">
                  <th className="py-3.5 pl-6 pr-3">Issue</th>
                  <th className="py-3.5 px-3">Category</th>
                  <th className="py-3.5 px-3">Priority</th>
                  <th className="py-3.5 px-3">Assignee</th>
                  <th className="py-3.5 px-3">Status</th>
                  <th className="py-3.5 pl-3 pr-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2EFFA] text-sm">
                {hasError ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-sm text-[#A3365E]">
                      Reports could not be loaded. Use Try again above.
                    </td>
                  </tr>
                ) : isLoadingIssues ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <BloopMascot mood="thinking" size="md" />
                        <span className="text-sm font-semibold text-[#666380]">Loading reports…</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredIssues.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <BloopMascot mood="thinking" size="lg" />
                        <p className="font-display font-bold text-sm text-[#25233B]">
                          {issues.length === 0 ? 'No reports submitted yet' : 'No matching complaints found'}
                        </p>
                        <p className="text-xs text-[#666380]">
                          {issues.length === 0
                            ? 'Incoming student reports will appear right here.'
                            : 'Try adjusting your search or filter selections.'}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredIssues.map((issue) => (
                    <tr
                      key={issue.id}
                      className="hover:bg-[#FAF9FD] transition-colors group"
                    >
                      <td className="py-4 pl-6 pr-3 max-w-[290px]">
                        <button
                          type="button"
                          onClick={() => setSelectedIssueId(issue.id)}
                          className="text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-extrabold text-[#7558F5]">
                              {issue.code}
                            </span>
                            <span className="text-[11px] text-[#8C88A4]">
                              {formatShortDate(issue.submittedAt)}
                            </span>
                          </div>
                          <p className="font-display font-bold text-[13px] text-[#25233B] group-hover:text-[#7558F5] transition-colors line-clamp-1 mt-0.5">
                            {issue.title}
                          </p>
                          <p className="text-[11px] text-[#666380] truncate">
                            {issue.building} · {issue.reportedBy}
                          </p>
                        </button>
                      </td>
                      <td className="py-4 px-3 whitespace-nowrap">
                        <CategoryBadge category={issue.category} />
                      </td>
                      <td className="py-4 px-3 whitespace-nowrap">
                        <PriorityBadge priority={issue.priority} />
                      </td>
                      <td className="py-4 px-3 whitespace-nowrap">
                        <select
                          aria-label={`Assign ${issue.code}`}
                          value={issue.assignee || 'Unassigned'}
                          onChange={(e) => void updateIssueAssignee(issue.id, e.target.value)}
                          className="rounded-xl border border-[#E5E1F3] bg-white px-2.5 py-2 text-xs font-medium text-[#25233B] outline-none focus:border-[#7558F5] max-w-[170px]"
                        >
                          {STAFF_ASSIGNEES.map((team) => (
                            <option key={team} value={team}>
                              {team}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-4 px-3 whitespace-nowrap">
                        <select
                          aria-label={`Status for ${issue.code}`}
                          value={issue.status}
                          onChange={(e) =>
                            void updateIssueStatus(issue.id, e.target.value as IssueStatus)
                          }
                          className={cn(
                            'rounded-xl border px-2.5 py-2 text-xs font-bold outline-none cursor-pointer',
                            issue.status === 'Resolved'
                              ? 'bg-[#E9FAF2] text-[#1B7B50] border-[#B8EBD4]'
                              : issue.status === 'In Progress'
                                ? 'bg-[#EBF2FF] text-[#1F5ED1] border-[#C6DCFF]'
                                : 'bg-[#FFF8E6] text-[#9A6700] border-[#FCE49D]',
                          )}
                        >
                          {STATUSES.map((st) => (
                            <option key={st} value={st} className="bg-white text-[#25233B]">
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-4 pl-3 pr-6 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedIssueId(issue.id)}
                          className="px-3.5 py-2 rounded-xl bg-[#EFEAFF] hover:bg-[#7558F5] text-[#5234D6] hover:text-white border border-[#DCD2FF] hover:border-[#7558F5] text-xs font-bold transition-all cursor-pointer active:scale-95"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Card List (proper mobile-first design with >=44px touch targets) */}
          <div className="md:hidden divide-y divide-[#F0EDF8]">
            {hasError ? (
              <div className="p-8 text-center text-xs text-[#A3365E]">
                Reports could not be loaded. Use Try again above.
              </div>
            ) : isLoadingIssues ? (
              <div className="p-10 flex flex-col items-center text-center gap-2">
                <BloopMascot mood="thinking" size="md" />
                <span className="text-sm font-semibold text-[#666380]">Loading reports…</span>
              </div>
            ) : filteredIssues.length === 0 ? (
              <div className="p-10 flex flex-col items-center text-center gap-2">
                <BloopMascot mood="thinking" size="md" />
                <p className="font-display font-bold text-sm text-[#25233B]">
                  {issues.length === 0 ? 'No reports submitted yet' : 'No matching complaints found'}
                </p>
                <p className="text-xs text-[#666380]">
                  {issues.length === 0
                    ? 'Incoming student reports will show up here.'
                    : 'Try adjusting your search or filters.'}
                </p>
              </div>
            ) : (
              filteredIssues.map((issue) => (
                <div key={issue.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-extrabold text-[#7558F5]">{issue.code}</span>
                        <span className="text-[11px] text-[#8C88A4]">
                          {formatShortDate(issue.submittedAt)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedIssueId(issue.id)}
                        className="block text-left font-display font-bold text-sm text-[#25233B] leading-snug mt-0.5 cursor-pointer"
                      >
                        {issue.title}
                      </button>
                      <p className="text-xs text-[#666380] mt-0.5 break-words">
                        {issue.building} · {issue.reportedBy}
                      </p>
                    </div>
                    <StatusBadge status={issue.status} size="xs" />
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <CategoryBadge category={issue.category} />
                    <PriorityBadge priority={issue.priority} />
                  </div>

                  <div className="grid grid-cols-1 gap-2 pt-1">
                    <div className="grid grid-cols-2 gap-2">
                      <select
                        aria-label={`Status for ${issue.code}`}
                        value={issue.status}
                        onChange={(e) =>
                          void updateIssueStatus(issue.id, e.target.value as IssueStatus)
                        }
                        className="min-h-[44px] w-full rounded-xl border border-[#E5E1F3] bg-[#FAF9FD] px-2.5 py-2 text-xs font-bold text-[#25233B]"
                      >
                        {STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label={`Assign ${issue.code}`}
                        value={issue.assignee || 'Unassigned'}
                        onChange={(e) => void updateIssueAssignee(issue.id, e.target.value)}
                        className="min-h-[44px] w-full rounded-xl border border-[#E5E1F3] bg-[#FAF9FD] px-2.5 py-2 text-xs font-semibold text-[#25233B]"
                      >
                        {STAFF_ASSIGNEES.map((team) => (
                          <option key={team} value={team}>
                            {team}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedIssueId(issue.id)}
                      className="min-h-[44px] w-full rounded-xl bg-[#EFEAFF] hover:bg-[#7558F5] text-[#5234D6] hover:text-white border border-[#DCD2FF] text-xs font-bold py-2.5 transition-colors cursor-pointer"
                    >
                      Manage details &amp; notes
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <IssueDetailModal
        issueId={selectedIssueId}
        onClose={() => setSelectedIssueId(null)}
        isAdmin
      />
    </AppLayout>
  )
}
