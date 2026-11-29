import { useMemo, useState } from 'react';
import { CheckCheck, ClipboardCheck, Users } from 'lucide-react';
import {
  AlertBanner,
  Badge,
  Button,
  Card,
  Input,
  Select,
  Table,
} from '../../../components/ui';
import { getApiErrorMessage } from '../../../services/adminService';
import {
  fetchAssignedClassStudents,
  fetchStaffAttendanceHistory,
  submitBulkAttendance,
} from '../../../services/staffService';

const SESSION_OPTIONS = [
  'Period 1',
  'Period 2',
  'Period 3',
  'Period 4',
  'Period 5',
  'Period 6',
  'Period 7',
  'Lab Session',
].map((s) => ({ value: s, label: s }));

const STATUS_CHOICES = ['Present', 'Absent', 'Late', 'Approved Leave', 'Cancelled'];

const TODAY_ISO = new Date().toISOString().slice(0, 10);

/**
 * Staff Attendance Recording workflow:
 * cascading Academic Year -> Semester -> Department -> Class -> Subject -> Date -> Session -> Roster.
 */
function StaffMarkAttendanceSection({ assignments = [], onSuccess }) {
  const [academicYear, setAcademicYear] = useState('');
  const [semester, setSemester] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [classId, setClassId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [date, setDate] = useState(TODAY_ISO);
  const [session, setSession] = useState('Period 1');

  const [students, setStudents] = useState([]);
  const [statuses, setStatuses] = useState({});
  const [remarksMap, setRemarksMap] = useState({});
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [rosterLoaded, setRosterLoaded] = useState(false);
  const [alreadyMarkedWarning, setAlreadyMarkedWarning] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState({ type: '', message: '' });

  // Derive cascading options strictly from the staff member's active assignments
  const academicYearOptions = useMemo(() => {
    const years = [...new Set(assignments.map((a) => a.academicYear).filter(Boolean))];
    return years.map((y) => ({ value: y, label: y }));
  }, [assignments]);

  const filteredByYear = useMemo(
    () =>
      assignments.filter(
        (a) => !academicYear || a.academicYear === academicYear
      ),
    [assignments, academicYear]
  );

  const semesterOptions = useMemo(() => {
    const sems = [
      ...new Set(
        filteredByYear
          .map((a) => a.class?.semester ?? a.subject?.semester)
          .filter((v) => v !== undefined && v !== null)
      ),
    ].sort((a, b) => a - b);
    return sems.map((s) => ({ value: String(s), label: `Semester ${s}` }));
  }, [filteredByYear]);

  const filteredBySem = useMemo(
    () =>
      filteredByYear.filter(
        (a) =>
          !semester ||
          String(a.class?.semester ?? a.subject?.semester) === semester
      ),
    [filteredByYear, semester]
  );

  const departmentOptions = useMemo(() => {
    const map = new Map();
    for (const a of filteredBySem) {
      const dept = a.class?.department || a.subject?.department;
      if (dept?._id && !map.has(dept._id)) {
        map.set(dept._id, {
          value: dept._id,
          label: `${dept.code} — ${dept.name}`,
        });
      }
    }
    return Array.from(map.values());
  }, [filteredBySem]);

  const filteredByDept = useMemo(
    () =>
      filteredBySem.filter((a) => {
        const deptId = a.class?.department?._id || a.subject?.department?._id;
        return !departmentId || deptId === departmentId;
      }),
    [filteredBySem, departmentId]
  );

  const classOptions = useMemo(() => {
    const map = new Map();
    for (const a of filteredByDept) {
      const cls = a.class;
      if (cls?._id && !map.has(cls._id)) {
        map.set(cls._id, {
          value: cls._id,
          label: `Year ${cls.year} • Sec ${cls.section} (${cls.batch})`,
        });
      }
    }
    return Array.from(map.values());
  }, [filteredByDept]);

  const subjectOptions = useMemo(() => {
    const map = new Map();
    for (const a of filteredByDept) {
      if (classId && a.class?._id !== classId) continue;
      const sub = a.subject;
      if (sub?._id && !map.has(sub._id)) {
        map.set(sub._id, {
          value: sub._id,
          label: `${sub.subjectCode} — ${sub.subjectName}`,
        });
      }
    }
    return Array.from(map.values());
  }, [filteredByDept, classId]);

  const handleLoadStudents = async () => {
    setBanner({ type: '', message: '' });
    setAlreadyMarkedWarning('');

    if (!classId || !subjectId) {
      setBanner({
        type: 'error',
        message: 'Please select an assigned Class (Year & Section) and Subject first.',
      });
      return;
    }

    if (!date || !session) {
      setBanner({
        type: 'error',
        message: 'Please choose a valid attendance date and class session.',
      });
      return;
    }

    setLoadingRoster(true);
    try {
      const [rosterRes, existingRes] = await Promise.all([
        fetchAssignedClassStudents(classId, { limit: 100 }),
        fetchStaffAttendanceHistory({
          subject: subjectId,
          class: classId,
          startDate: date,
          endDate: date,
          session,
          limit: 5,
        }),
      ]);

      const loadedStudents = rosterRes.data || [];
      setStudents(loadedStudents);
      setRosterLoaded(true);

      const initialStatuses = {};
      for (const stu of loadedStudents) {
        initialStatuses[stu._id] = 'Present';
      }
      setStatuses(initialStatuses);
      setRemarksMap({});

      if ((existingRes.data || []).length > 0) {
        setAlreadyMarkedWarning(
          `Attendance has already been recorded for ${session} on ${date}. Duplicate submissions are blocked; use Attendance History to edit existing records.`
        );
      }
    } catch (err) {
      setBanner({
        type: 'error',
        message: getApiErrorMessage(err, 'Could not load class student roster.'),
      });
      setStudents([]);
      setRosterLoaded(false);
    } finally {
      setLoadingRoster(false);
    }
  };

  const handleMarkAllPresent = () => {
    const next = {};
    for (const stu of students) {
      next[stu._id] = 'Present';
    }
    setStatuses(next);
  };

  const handleSubmitAttendance = async (event) => {
    event.preventDefault();
    setBanner({ type: '', message: '' });

    if (students.length === 0) {
      setBanner({
        type: 'error',
        message: 'No students loaded to record attendance for.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const entries = students.map((stu) => ({
        studentId: stu._id,
        status: statuses[stu._id] || 'Present',
        remarks: (remarksMap[stu._id] || '').trim(),
      }));

      const res = await submitBulkAttendance({
        subject: subjectId,
        class: classId,
        date,
        session,
        entries,
      });

      setBanner({
        type: 'success',
        message:
          res.message ||
          `Attendance submitted successfully for ${entries.length} student(s) (${session}, ${date}).`,
      });
      onSuccess?.();
    } catch (err) {
      setBanner({
        type: 'error',
        message: getApiErrorMessage(err, 'Failed to submit attendance.'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const counts = useMemo(() => {
    const summary = { Present: 0, Absent: 0, Late: 0 };
    for (const stu of students) {
      const st = statuses[stu._id] || 'Present';
      summary[st] = (summary[st] || 0) + 1;
    }
    return summary;
  }, [students, statuses]);

  const columns = [
    { key: 'rollNumber', header: 'Roll Number', cellClassName: 'font-semibold text-oxford' },
    {
      key: 'name',
      header: 'Student Name',
      render: (row) => (
        <div>
          <p className="font-medium text-oxford">{row.user?.name}</p>
          <p className="text-xs text-slate-500">{row.user?.email}</p>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Attendance Status',
      render: (row) => {
        const current = statuses[row._id] || 'Present';
        return (
          <div className="inline-flex rounded-xl border border-slate-200 bg-alabaster p-1 gap-1">
            {STATUS_CHOICES.map((choice) => {
              const active = current === choice;
              const activeClass =
                choice === 'Present'
                  ? 'bg-emerald-600 text-white'
                  : choice === 'Absent'
                    ? 'bg-rose-600 text-white'
                    : choice === 'Late'
                      ? 'bg-amber-500 text-white'
                      : choice === 'Approved Leave'
                        ? 'bg-sky-600 text-white'
                        : 'bg-slate-600 text-white';

              return (
                <button
                  key={choice}
                  type="button"
                  onClick={() =>
                    setStatuses((prev) => ({ ...prev, [row._id]: choice }))
                  }
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? activeClass
                      : 'text-slate-600 hover:bg-white hover:text-oxford'
                  }`}
                >
                  {choice}
                </button>
              );
            })}
          </div>
        );
      },
    },
    {
      key: 'remarks',
      header: 'Remarks (Optional)',
      render: (row) => (
        <input
          type="text"
          placeholder="Optional note..."
          maxLength={250}
          value={remarksMap[row._id] || ''}
          onChange={(e) =>
            setRemarksMap((prev) => ({ ...prev, [row._id]: e.target.value }))
          }
          className="w-44 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-deep focus:border-oxford focus:outline-none"
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <AlertBanner
        type={banner.type}
        message={banner.message}
        onDismiss={() => setBanner({ type: '', message: '' })}
      />

      {alreadyMarkedWarning && (
        <AlertBanner
          type="error"
          message={alreadyMarkedWarning}
          onDismiss={() => setAlreadyMarkedWarning('')}
        />
      )}

      <Card
        title="Mark Class Attendance"
        subtitle="Select your assigned class, subject, date, and session to load the student roster"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Select
            label="1. Academic Year"
            placeholder="All Assigned Years"
            options={academicYearOptions}
            value={academicYear}
            onChange={(e) => {
              setAcademicYear(e.target.value);
              setSemester('');
              setDepartmentId('');
              setClassId('');
              setSubjectId('');
              setRosterLoaded(false);
            }}
          />
          <Select
            label="2. Semester"
            placeholder="All Semesters"
            options={semesterOptions}
            value={semester}
            onChange={(e) => {
              setSemester(e.target.value);
              setDepartmentId('');
              setClassId('');
              setSubjectId('');
              setRosterLoaded(false);
            }}
          />
          <Select
            label="3. Department"
            placeholder="All Departments"
            options={departmentOptions}
            value={departmentId}
            onChange={(e) => {
              setDepartmentId(e.target.value);
              setClassId('');
              setSubjectId('');
              setRosterLoaded(false);
            }}
          />
          <Select
            label="4. Year & Section (Class)"
            required
            placeholder="Select Assigned Class"
            options={classOptions}
            value={classId}
            onChange={(e) => {
              setClassId(e.target.value);
              setSubjectId('');
              setRosterLoaded(false);
            }}
          />
          <Select
            label="5. Assigned Subject"
            required
            placeholder="Select Assigned Subject"
            options={subjectOptions}
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value);
              setRosterLoaded(false);
            }}
          />
          <Input
            label="6. Attendance Date"
            type="date"
            required
            max={TODAY_ISO}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          <Select
            label="7. Session / Period"
            required
            placeholder={null}
            options={SESSION_OPTIONS}
            value={session}
            onChange={(e) => setSession(e.target.value)}
          />
          <div className="flex items-end">
            <Button
              variant="navy"
              fullWidth
              leftIcon={Users}
              onClick={handleLoadStudents}
              disabled={loadingRoster}
            >
              {loadingRoster ? 'Loading Roster...' : 'Load Assigned Students'}
            </Button>
          </div>
        </div>
      </Card>

      {rosterLoaded && (
        <form onSubmit={handleSubmitAttendance}>
          <Card
            title={`Student Roster (${students.length})`}
            subtitle={`Date: ${date} • Session: ${session}`}
            action={
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="success">Present: {counts.Present}</Badge>
                <Badge variant="danger">Absent: {counts.Absent}</Badge>
                <Badge variant="warning">Late: {counts.Late}</Badge>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  leftIcon={CheckCheck}
                  onClick={handleMarkAllPresent}
                  disabled={students.length === 0}
                >
                  Mark All Present
                </Button>
              </div>
            }
          >
            <Table
              columns={columns}
              data={students}
              rowKey="_id"
              emptyMessage="No students are enrolled in this assigned class."
            />

            {students.length > 0 && (
              <div className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row">
                <p className="text-xs text-slate-500">
                  Duplicate attendance for the same student, subject, date, and
                  session is blocked automatically.
                </p>
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  leftIcon={ClipboardCheck}
                  disabled={submitting || Boolean(alreadyMarkedWarning)}
                >
                  {submitting ? 'Saving Attendance...' : 'Submit Attendance'}
                </Button>
              </div>
            )}
          </Card>
        </form>
      )}
    </div>
  );
}

export default StaffMarkAttendanceSection;
