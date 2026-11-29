import { ShieldCheck } from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Card } from '../../../components/ui';

/**
 * Student Attendance Overview with institutional policy breakdown, progress gauge, and trend chart.
 */
function StudentAttendanceOverviewSection({ attendance, loading }) {
  const overall = attendance?.overall || {};
  const trend = attendance?.trend || [];
  const policy = attendance?.policy || {};

  const pct = overall.overallPercentage ?? 0;
  const barColor =
    (overall.eligibleClasses ?? 0) === 0
      ? 'bg-slate-300'
      : pct >= 75
        ? 'bg-emerald-600'
        : pct >= 65
          ? 'bg-amber-500'
          : 'bg-rose-600';

  return (
    <div className="space-y-6">
      <Card
        title="Overall Attendance Standing"
        subtitle="Calculated strictly from verified MongoDB attendance records"
        action={
          <Badge
            variant={
              (overall.eligibleClasses ?? 0) === 0
                ? 'neutral'
                : pct >= 75
                  ? 'success'
                  : pct >= 65
                    ? 'warning'
                    : 'danger'
            }
            dot
          >
            {overall.statusLabel || 'No Classes'}
          </Badge>
        }
      >
        {loading ? (
          <p className="py-8 text-center text-sm text-slate-500">
            Calculating attendance overview...
          </p>
        ) : (
          <div className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Cumulative Attendance Percentage
                  </p>
                  <p className="font-serif text-3xl font-bold text-oxford">
                    {pct}%
                  </p>
                </div>
                <p className="text-sm text-slate-600">
                  <span className="font-semibold text-oxford">
                    {overall.attendedCount ?? 0}
                  </span>{' '}
                  attended out of{' '}
                  <span className="font-semibold text-oxford">
                    {overall.eligibleClasses ?? 0}
                  </span>{' '}
                  eligible classes
                </p>
              </div>
              <div className="h-3.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full transition-all ${barColor}`}
                  style={{ width: `${Math.min(100, pct)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { label: 'Eligible Classes', value: overall.eligibleClasses ?? 0 },
                { label: 'Present', value: overall.presentCount ?? 0 },
                { label: 'Late (Credited)', value: overall.lateCount ?? 0 },
                { label: 'Absent', value: overall.absentCount ?? 0 },
                { label: 'Approved Leave', value: overall.approvedLeaveCount ?? 0 },
                { label: 'Cancelled Sessions', value: overall.cancelledCount ?? 0 },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-slate-200 bg-alabaster p-3.5"
                >
                  <p className="text-[11px] font-medium text-slate-500">
                    {stat.label}
                  </p>
                  <p className="mt-1 font-serif text-xl font-bold text-oxford">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card
          title="Attendance Trajectory"
          subtitle="Period-by-period attendance rate"
          className="lg:col-span-7"
        >
          {trend.length === 0 ? (
            <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-alabaster px-4 text-center text-xs text-slate-500">
              No eligible sessions recorded yet.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trend}>
                  <defs>
                    <linearGradient id="attOverviewGold" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C5A059" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#C5A059" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="period" stroke="#64748B" fontSize={12} />
                  <YAxis domain={[0, 100]} stroke="#64748B" fontSize={12} unit="%" />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="percentage"
                    stroke="#0F1E36"
                    strokeWidth={2.5}
                    fill="url(#attOverviewGold)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card
          title="Institutional Attendance Policy"
          subtitle="How Vignan's calculates examination eligibility"
          className="lg:col-span-5"
        >
          <div className="space-y-3 text-xs leading-relaxed text-slate-600">
            <div className="rounded-xl border border-oxford/15 bg-oxford/5 p-3.5">
              <p className="font-semibold text-oxford">Calculation Formula</p>
              <p className="mt-1 font-mono text-[11px] text-oxford">
                {policy.formula ||
                  'Attendance % = (Present + Late) / Total Eligible Classes * 100'}
              </p>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
              <p>
                <strong className="text-oxford">Approved Leave:</strong>{' '}
                {policy.approvedLeavePolicy ||
                  'Excluded from Total Eligible Classes so approved medical or on-duty leave does not penalize your percentage.'}
              </p>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
              <p>
                <strong className="text-oxford">Cancelled Sessions:</strong>{' '}
                {policy.cancelledPolicy ||
                  'Excluded from Total Eligible Classes.'}
              </p>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" />
              <p>
                <strong className="text-oxford">Eligibility Threshold:</strong>{' '}
                Minimum {policy.minEligibilityPercentage ?? 75}% required for end-semester examinations.
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default StudentAttendanceOverviewSection;
