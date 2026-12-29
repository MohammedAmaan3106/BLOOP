import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  MessageSquareText,
  Plus,
  Sparkles,
  Wrench,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { BloopMascot } from '../components/BloopMascot'
import { IssueCard } from '../components/IssueCard'
import { IssueDetailModal } from '../components/IssueDetailModal'
import { StatCard } from '../components/StatCard'
import { useBloop } from '../hooks/useBloopStore'
import { AppLayout } from '../layouts/AppLayout'
import { CATEGORIES, CATEGORY_META } from '../utils/constants'
import { formatRelativeTime } from '../utils/formatters'

export function StudentDashboard() {
  const { issues, profile, counts, isLoadingIssues, issuesError, refreshIssues, toggleUpvote } = useBloop()
  const navigate = useNavigate()
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null)

  const recentIssues = useMemo(() => {
    return [...issues]
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime())
      .slice(0, 4)
  }, [issues])

  const categoryData = useMemo(() => {
    const map = new Map<string, number>()
    CATEGORIES.forEach((cat) => map.set(cat, 0))
    issues.forEach((i) => map.set(i.category, (map.get(i.category) ?? 0) + 1))
    return CATEGORIES.map((cat) => ({
      name: cat === 'Electricity' ? 'Power' : cat === 'Cleanliness' ? 'Clean' : cat === 'Laboratory' ? 'Lab' : cat,
      fullName: cat,
      count: map.get(cat) ?? 0,
      color: CATEGORY_META[cat].color,
    })).filter((d) => d.count > 0)
  }, [issues])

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
      .slice(0, 5)
  }, [issues])

  const latestStaffUpdates = useMemo(() => {
    return issues
      .flatMap((issue) =>
        issue.timeline
          .filter((evt) => evt.status !== 'Pending')
          .map((evt) => ({
            ...evt,
            issueId: issue.id,
            issueCode: issue.code,
          })),
      )
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 4)
  }, [issues])

  return (
    <AppLayout mode="student">
      <div className="space-y-6 animate-slide-up">
        {/* Welcome Header Banner with Mascot */}
        <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-white via-[#F7F4FF] to-[#EEF4FF] border border-[#E6DFFD] shadow-[var(--shadow-soft)] p-5 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <BloopMascot mood="waving" size="md" className="hidden sm:inline-flex" label="BLOOP waving" />
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EFEAFF] text-[#5234D6] text-[11px] font-bold mb-2">
                {profile.department}
              </span>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-[#25233B]">
                Hey, welcome back!
              </h1>
              <p className="text-sm text-[#666380] mt-1">
                Ready to keep campus running smoothly today, {profile.name.split(' ')[0]}?
              </p>
            </div>
          </div>
          <Link
            to="/report"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bloop-btn-primary font-display font-bold text-sm shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.6]" />
            Report an Issue
          </Link>
        </div>

        {/* Honest error banner when loading fails */}
        {issuesError && (
          <div className="rounded-[22px] bg-[#FFF0F4] border border-[#FFD1E2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-[#C52E64] shrink-0 mt-0.5" />
              <p className="text-xs font-medium text-[#A3365E] break-words">{issuesError}</p>
            </div>
            <button
              type="button"
              onClick={() => void refreshIssues()}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#FFC0D6] text-xs font-bold text-[#C52E64] shrink-0 cursor-pointer"
            >
              Try again
            </button>
          </div>
        )}

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          <StatCard
            label="Total Reports"
            value={counts.total}
            subtext="Tap to browse all"
            icon={<ClipboardList className="w-5 h-5" />}
            accentBg="#EFEAFF"
            accentColor="#7558F5"
            blobColor="#F2EEFF"
            onClick={() => navigate('/track')}
          />
          <StatCard
            label="Pending"
            value={counts.pending}
            subtext="Awaiting triage"
            icon={<Clock3 className="w-5 h-5" />}
            accentBg="#FFF8E6"
            accentColor="#D99400"
            blobColor="#FFF3CE"
            onClick={() => navigate('/track?status=Pending')}
          />
          <StatCard
            label="In Progress"
            value={counts.inProgress}
            subtext="Crew assigned"
            icon={<Wrench className="w-5 h-5" />}
            accentBg="#EBF2FF"
            accentColor="#4C8DFF"
            blobColor="#E4EEFF"
            onClick={() => navigate('/track?status=In%20Progress')}
          />
          <StatCard
            label="Resolved"
            value={counts.resolved}
            subtext={`${counts.total ? Math.round((counts.resolved / counts.total) * 100) : 0}% fixed rate`}
            icon={<CheckCircle2 className="w-5 h-5" />}
            accentBg="#E9FAF2"
            accentColor="#2AA871"
            blobColor="#DFF7EC"
            onClick={() => navigate('/track?status=Resolved')}
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left 8 columns */}
          <div className="lg:col-span-8 space-y-6 min-w-0">
            {/* Recently Submitted Reports */}
            <section>
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <h2 className="font-display font-extrabold text-lg sm:text-xl text-[#242238]">
                    Recently submitted reports
                  </h2>
                  <p className="text-xs text-[#65627C]">Click any card to inspect its timeline</p>
                </div>
                <Link
                  to="/track"
                  className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#7558F5] hover:text-[#5C3EE0] whitespace-nowrap"
                >
                  View all
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
              {isLoadingIssues ? (
                <div className="bg-white rounded-[26px] border border-[#EBE7F6] p-10 flex flex-col items-center text-center gap-2">
                  <BloopMascot mood="thinking" size="md" />
                  <p className="font-display font-bold text-sm text-[#25233B]">Loading your reports…</p>
                </div>
              ) : recentIssues.length === 0 ? (
                <div className="bg-white rounded-[26px] border border-[#EBE7F6] shadow-[var(--shadow-soft)] p-8 sm:p-10 text-center">
                  <BloopMascot mood="encouraging" size="lg" className="mx-auto" />
                  <h3 className="font-display font-extrabold text-lg text-[#25233B] mt-3">
                    No reports yet!
                  </h3>
                  <p className="text-xs sm:text-sm text-[#666380] mt-1 max-w-sm mx-auto">
                    Spotted a broken fan, Wi-Fi issue, or leaky cooler? Your first report takes
                    under 30 seconds.
                  </p>
                  <Link
                    to="/report"
                    className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bloop-btn-primary text-xs sm:text-sm font-bold"
                  >
                    <Plus className="w-4 h-4" />
                    Submit your first report
                  </Link>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {recentIssues.map((issue) => (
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
            </section>

            {/* Category Distribution Chart */}
            <section className="bg-white rounded-[26px] border border-[#ECE9F6] shadow-[var(--shadow-soft)] p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
                <div>
                  <h2 className="font-display font-extrabold text-lg text-[#242238]">
                    Issue category distribution
                  </h2>
                  <p className="text-xs text-[#666380]">Breakdown of your submitted reports</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#F8F7FC] border border-[#ECE9F6] text-[11px] font-semibold text-[#65627C]">
                  {issues.length} total
                </span>
              </div>

              {categoryData.length === 0 ? (
                <div className="h-[220px] flex flex-col items-center justify-center text-center px-4">
                  <BloopMascot mood="thinking" size="md" className="mb-2" />
                  <p className="font-display font-bold text-sm text-[#25233B]">
                    No category data yet
                  </p>
                  <p className="text-xs text-[#666380] mt-1">
                    Submit a report to see your breakdown by category.
                  </p>
                </div>
              ) : (
                <div className="h-[240px] w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryData} margin={{ top: 6, right: 6, left: -24, bottom: 0 }}>
                      <XAxis
                        dataKey="name"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#65627C', fontSize: 11, fontWeight: 600 }}
                      />
                      <YAxis
                        allowDecimals={false}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#8C88A4', fontSize: 11 }}
                      />
                      <Tooltip
                        cursor={{ fill: '#F4F2FA', radius: 10 }}
                        contentStyle={{
                          borderRadius: '14px',
                          border: '1px solid #ECE9F6',
                          boxShadow: '0 10px 28px -10px rgba(36,34,56,0.16)',
                          fontSize: '12px',
                        }}
                        formatter={(value) => [`${value} reports`, 'Count']}
                        labelFormatter={(_label, payload) =>
                          payload?.[0]?.payload?.fullName ?? ''
                        }
                      />
                      <Bar dataKey="count" radius={[10, 10, 6, 6]} maxBarSize={42}>
                        {categoryData.map((entry) => (
                          <Cell key={entry.fullName} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>
          </div>

          {/* Right 4 columns */}
          <div className="lg:col-span-4 space-y-6 min-w-0">
            {/* Quick Report CTA Card */}
            <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#7558F5] to-[#5B72FF] text-white p-6 shadow-[var(--shadow-glow-purple)]">
              <div
                className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/15 pointer-events-none"
                aria-hidden="true"
              />
              <div
                className="absolute right-6 bottom-6 w-12 h-12 rounded-2xl bg-[#FFD166]/30 rotate-12 pointer-events-none"
                aria-hidden="true"
              />
              <div className="relative">
                <div className="w-10 h-10 rounded-2xl bg-white/20 flex items-center justify-center mb-4">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h2 className="font-display font-extrabold text-xl leading-snug">
                  Spotted something broken?
                </h2>
                <p className="text-xs sm:text-sm text-white/85 mt-2 leading-relaxed">
                  Help your classmates out. Submit a quick report with a photo and track every step
                  until it’s fixed.
                </p>
                <Link
                  to="/report"
                  className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#5234D6] font-display font-bold text-sm hover:bg-[#FFD166] hover:text-[#242238] transition-colors"
                >
                  Quick Report
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            {/* Latest Updates from Campus Staff (live from report_timeline) */}
            <section className="bg-white rounded-[26px] border border-[#EBE7F6] shadow-[var(--shadow-soft)] p-5">
              <div className="flex items-center gap-2 mb-4">
                <MessageSquareText className="w-4 h-4 text-[#7558F5]" />
                <h2 className="font-display font-extrabold text-base text-[#25233B]">
                  Updates on your reports
                </h2>
              </div>
              {latestStaffUpdates.length === 0 ? (
                <div className="rounded-2xl bg-[#FAF9FD] border border-[#F0EDF8] p-5 text-center">
                  <p className="font-display font-bold text-xs text-[#25233B]">No updates yet</p>
                  <p className="text-[11px] text-[#666380] mt-1 leading-relaxed">
                    When campus staff respond or change a status, their updates will appear here.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {latestStaffUpdates.map((upd) => {
                    const colorMap = {
                      Resolved: { bg: '#E9FAF2', dot: '#38B87E', text: '#1B7B50' },
                      'In Progress': { bg: '#EBF2FF', dot: '#4C8DFF', text: '#1D5ED6' },
                      Note: { bg: '#EFEAFF', dot: '#7558F5', text: '#5234D6' },
                      Pending: { bg: '#FFF8E6', dot: '#F5B72E', text: '#9A6700' },
                    }[upd.status]
                    return (
                      <button
                        key={upd.id}
                        type="button"
                        onClick={() => setSelectedIssueId(upd.issueId)}
                        className="w-full text-left rounded-2xl p-3.5 border border-[#F0EDF8] bg-[#FAF9FD] hover:bg-white hover:border-[#DCD2FF] transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span
                            className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold"
                            style={{ backgroundColor: colorMap.bg, color: colorMap.text }}
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full"
                              style={{ backgroundColor: colorMap.dot }}
                            />
                            {upd.issueCode}
                          </span>
                          <span className="text-[10px] font-medium text-[#7A7694]">
                            {formatRelativeTime(upd.timestamp)}
                          </span>
                        </div>
                        <h3 className="font-display font-bold text-xs sm:text-[13px] text-[#25233B]">
                          {upd.title}
                        </h3>
                        <p className="text-[11px] text-[#666380] mt-1 leading-relaxed line-clamp-2">
                          {upd.description}
                        </p>
                      </button>
                    )
                  })}
                </div>
              )}
            </section>

            {/* Recent Activity Feed */}
            <section className="bg-white rounded-[26px] border border-[#ECE9F6] shadow-[var(--shadow-soft)] p-5">
              <h2 className="font-display font-extrabold text-base text-[#242238] mb-4">
                Recent activity
              </h2>
              {recentActivity.length === 0 ? (
                <p className="text-xs text-[#666380] py-3 text-center">
                  Activity from your submitted reports will appear here.
                </p>
              ) : (
                <div className="space-y-3.5">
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
                        className="w-full min-h-[44px] text-left flex items-start gap-3 p-2 -mx-2 rounded-xl hover:bg-[#F8F7FC] transition-colors cursor-pointer"
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ring-4 ring-[#F8F7FC]"
                          style={{ backgroundColor: dotColor }}
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#25233B] truncate">
                            {act.issueCode} · {act.title}
                          </p>
                          <p className="text-[11px] text-[#666380] line-clamp-1 mt-0.5">
                            {act.issueTitle}
                          </p>
                          <p className="text-[10px] font-medium text-[#8C88A4] mt-1">
                            {act.actor} · {formatRelativeTime(act.timestamp)}
                          </p>
                        </div>
                      </button>
                    )
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>

      <IssueDetailModal
        issueId={selectedIssueId}
        onClose={() => setSelectedIssueId(null)}
      />
    </AppLayout>
  )
}

