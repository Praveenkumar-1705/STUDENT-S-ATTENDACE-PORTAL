import { useCallback, useMemo, useState } from 'react';
import { Eye, Search } from 'lucide-react';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  Input,
  Modal,
  Select,
  Table,
} from '../../../components/ui';
import useAsyncFetch from '../../../hooks/useAsyncFetch';
import {
  fetchAssignedClassStudents,
  fetchStudentSummaryForStaff,
} from '../../../services/staffService';

/**
 * Staff Student Details viewer scoped strictly to classes assigned to the faculty member.
 */
function StaffStudentsSection({ assignments = [] }) {
  const classOptions = useMemo(() => {
    const map = new Map();
    for (const a of assignments) {
      if (a.class?._id && !map.has(a.class._id)) {
        map.set(a.class._id, {
          value: a.class._id,
          label: `${a.class.department?.code || ''} Yr ${a.class.year} Sem ${a.class.semester} • Sec ${a.class.section}`,
        });
      }
    }
    return Array.from(map.values());
  }, [assignments]);

  const [selectedClassId, setSelectedClassId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const effectiveClassId = selectedClassId || classOptions[0]?.value || '';

  const fetcher = useCallback(async () => {
    if (!effectiveClassId) return { data: [] };
    return fetchAssignedClassStudents(effectiveClassId, { limit: 100 });
  }, [effectiveClassId]);

  const { data: res, loading, error, setError } = useAsyncFetch(
    fetcher,
    'Failed to load students for the selected class.'
  );

  const [detailModal, setDetailModal] = useState({
    open: false,
    student: null,
    summary: null,
    loading: false,
  });

  const filteredStudents = useMemo(() => {
    const list = res?.data || [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (s) =>
        s.rollNumber?.toLowerCase().includes(q) ||
        s.user?.name?.toLowerCase().includes(q) ||
        s.user?.email?.toLowerCase().includes(q)
    );
  }, [res, searchQuery]);

  const handleInspect = async (student) => {
    setDetailModal({ open: true, student, summary: null, loading: true });
    try {
      const summary = await fetchStudentSummaryForStaff(student._id);
      setDetailModal({ open: true, student, summary, loading: false });
    } catch {
      setDetailModal({ open: true, student, summary: null, loading: false });
    }
  };

  const columns = [
    { key: 'rollNumber', header: 'Roll Number', cellClassName: 'font-semibold text-oxford' },
    { key: 'name', header: 'Name', render: (r) => r.user?.name },
    { key: 'email', header: 'College Email', render: (r) => r.user?.email },
    { key: 'batch', header: 'Batch' },
    {
      key: 'action',
      header: 'Details',
      render: (r) => (
        <Button
          variant="outline"
          size="sm"
          leftIcon={Eye}
          onClick={() => handleInspect(r)}
        >
          Attendance
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <AlertBanner type="error" message={error} onDismiss={() => setError('')} />

      <Card
        title="Student Details"
        subtitle="Inspect students enrolled in your assigned classes"
      >
        <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Select
            label="Assigned Class"
            placeholder={classOptions.length ? null : 'No assigned classes'}
            options={classOptions}
            value={effectiveClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
          />
          <Input
            label="Search Student"
            leftIcon={Search}
            placeholder="Filter by roll number or name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading assigned class students...
          </p>
        ) : (
          <Table
            columns={columns}
            data={filteredStudents}
            rowKey="_id"
            emptyMessage="No students found in this assigned class."
          />
        )}
      </Card>

      <Modal
        isOpen={detailModal.open}
        onClose={() =>
          setDetailModal({ open: false, student: null, summary: null, loading: false })
        }
        title={
          detailModal.student
            ? `${detailModal.student.user?.name} (${detailModal.student.rollNumber})`
            : ''
        }
        description="Student attendance summary across subjects"
        size="lg"
        footer={
          <Button
            variant="navy"
            onClick={() =>
              setDetailModal({ open: false, student: null, summary: null, loading: false })
            }
          >
            Close
          </Button>
        }
      >
        {detailModal.loading ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Calculating attendance summary...
          </p>
        ) : !detailModal.summary || detailModal.summary.overall.totalSessions === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            No attendance records logged for this student yet.
          </p>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-alabaster p-4">
              <div>
                <p className="text-xs text-slate-500">Overall Attendance</p>
                <p className="font-serif text-2xl font-bold text-oxford">
                  {detailModal.summary.overall.overallPercentage}%
                </p>
              </div>
              <Badge
                variant={detailModal.summary.overall.eligible ? 'success' : 'danger'}
                dot
              >
                {detailModal.summary.overall.eligible
                  ? 'Exam Eligible (>= 75%)'
                  : 'Below 75% Threshold'}
              </Badge>
            </div>

            <Table
              columns={[
                { key: 'subjectCode', header: 'Code', cellClassName: 'font-semibold text-oxford' },
                { key: 'subjectName', header: 'Subject' },
                {
                  key: 'sessions',
                  header: 'Attended / Total',
                  render: (r) => `${r.attendedCount} / ${r.totalSessions}`,
                },
                {
                  key: 'percentage',
                  header: '%',
                  render: (r) => (
                    <Badge variant={r.percentage >= 75 ? 'success' : 'warning'}>
                      {r.percentage}%
                    </Badge>
                  ),
                },
              ]}
              data={detailModal.summary.subjects || []}
              rowKey="subjectId"
            />
          </div>
        )}
      </Modal>
    </div>
  );
}

export default StaffStudentsSection;
