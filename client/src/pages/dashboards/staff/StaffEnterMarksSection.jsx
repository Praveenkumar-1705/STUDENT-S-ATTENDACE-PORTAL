import { useMemo, useState } from 'react';
import { Award, Users } from 'lucide-react';
import {
  AlertBanner,
  Button,
  Card,
  Input,
  Select,
  Table,
} from '../../../components/ui';
import { getApiErrorMessage } from '../../../services/adminService';
import {
  fetchAssignedClassStudents,
  submitBulkMarks,
} from '../../../services/staffService';

const EXAM_TYPES = [
  'Mid-1',
  'Mid-2',
  'Assignment',
  'Lab Internal',
  'Semester End',
  'Quiz',
].map((t) => ({ value: t, label: t }));

/**
 * Staff Marks Entry workflow: select assigned class + subject + exam type + max marks,
 * load assigned student roster, validate scores, and save transactionally.
 */
function StaffEnterMarksSection({ assignments = [], onSuccess }) {
  const [classId, setClassId] = useState('');
  const [subjectId, setSubjectId] = useState('');
  const [examinationType, setExaminationType] = useState('Mid-1');
  const [maxMarks, setMaxMarks] = useState('30');

  const [students, setStudents] = useState([]);
  const [scoresMap, setScoresMap] = useState({});
  const [remarksMap, setRemarksMap] = useState({});
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [rosterLoaded, setRosterLoaded] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState({ type: '', message: '' });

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

  const subjectOptions = useMemo(() => {
    const map = new Map();
    for (const a of assignments) {
      if (classId && a.class?._id !== classId) continue;
      if (a.subject?._id && !map.has(a.subject._id)) {
        map.set(a.subject._id, {
          value: a.subject._id,
          label: `${a.subject.subjectCode} — ${a.subject.subjectName}`,
        });
      }
    }
    return Array.from(map.values());
  }, [assignments, classId]);

  const handleLoadStudents = async () => {
    setBanner({ type: '', message: '' });
    if (!classId || !subjectId) {
      setBanner({
        type: 'error',
        message: 'Please select both an assigned Class and Subject.',
      });
      return;
    }

    setLoadingRoster(true);
    try {
      const res = await fetchAssignedClassStudents(classId, { limit: 100 });
      const loaded = res.data || [];
      setStudents(loaded);
      setRosterLoaded(true);
      const initialScores = {};
      for (const stu of loaded) {
        initialScores[stu._id] = '';
      }
      setScoresMap(initialScores);
      setRemarksMap({});
    } catch (err) {
      setBanner({
        type: 'error',
        message: getApiErrorMessage(err, 'Failed to load assigned students.'),
      });
    } finally {
      setLoadingRoster(false);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setBanner({ type: '', message: '' });

    const max = Number(maxMarks);
    if (!Number.isFinite(max) || max < 1) {
      setBanner({ type: 'error', message: 'Maximum marks must be at least 1.' });
      return;
    }

    const entries = [];
    for (const stu of students) {
      const raw = scoresMap[stu._id];
      if (raw === '' || raw === undefined) continue;
      const num = Number(raw);
      if (!Number.isFinite(num) || num < 0 || num > max) {
        setBanner({
          type: 'error',
          message: `Invalid marks for ${stu.rollNumber}: must be between 0 and ${max}.`,
        });
        return;
      }
      entries.push({
        studentId: stu._id,
        marksObtained: num,
        remarks: (remarksMap[stu._id] || '').trim(),
      });
    }

    if (entries.length === 0) {
      setBanner({
        type: 'error',
        message: 'Enter marks for at least one student before submitting.',
      });
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitBulkMarks({
        subject: subjectId,
        examinationType,
        maxMarks: max,
        entries,
      });
      setBanner({
        type: 'success',
        message:
          res.message ||
          `Saved ${entries.length} ${examinationType} mark record(s) successfully.`,
      });
      onSuccess?.();
    } catch (err) {
      setBanner({
        type: 'error',
        message: getApiErrorMessage(err, 'Failed to save examination marks.'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const maxNum = Number(maxMarks) || 0;

  const columns = [
    { key: 'rollNumber', header: 'Roll Number', cellClassName: 'font-semibold text-oxford' },
    { key: 'name', header: 'Student Name', render: (r) => r.user?.name },
    {
      key: 'marksObtained',
      header: `Marks Obtained (Max ${maxNum})`,
      render: (r) => {
        const val = scoresMap[r._id] ?? '';
        const invalid =
          val !== '' && (Number(val) < 0 || Number(val) > maxNum);
        return (
          <input
            type="number"
            min={0}
            max={maxNum}
            step="0.5"
            placeholder={`0 – ${maxNum}`}
            value={val}
            onChange={(e) =>
              setScoresMap((prev) => ({ ...prev, [r._id]: e.target.value }))
            }
            className={`w-28 rounded-lg border px-2.5 py-1.5 text-sm focus:outline-none ${
              invalid
                ? 'border-rose-400 bg-rose-50 text-rose-700'
                : 'border-slate-200 bg-white text-oxford focus:border-oxford'
            }`}
          />
        );
      },
    },
    {
      key: 'remarks',
      header: 'Remarks',
      render: (r) => (
        <input
          type="text"
          placeholder="Optional..."
          maxLength={250}
          value={remarksMap[r._id] || ''}
          onChange={(e) =>
            setRemarksMap((prev) => ({ ...prev, [r._id]: e.target.value }))
          }
          className="w-44 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-deep focus:border-oxford focus:outline-none"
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

      <Card
        title="Enter Examination Marks"
        subtitle="Select your assigned class, subject, examination type, and maximum marks"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Select
            label="Class / Section"
            required
            placeholder="Select Class"
            options={classOptions}
            value={classId}
            onChange={(e) => {
              setClassId(e.target.value);
              setSubjectId('');
              setRosterLoaded(false);
            }}
          />
          <Select
            label="Assigned Subject"
            required
            placeholder="Select Subject"
            options={subjectOptions}
            value={subjectId}
            onChange={(e) => {
              setSubjectId(e.target.value);
              setRosterLoaded(false);
            }}
          />
          <Select
            label="Examination Type"
            required
            placeholder={null}
            options={EXAM_TYPES}
            value={examinationType}
            onChange={(e) => setExaminationType(e.target.value)}
          />
          <Input
            label="Maximum Marks"
            type="number"
            min={1}
            max={1000}
            required
            value={maxMarks}
            onChange={(e) => setMaxMarks(e.target.value)}
          />
          <div className="flex items-end">
            <Button
              variant="navy"
              fullWidth
              leftIcon={Users}
              onClick={handleLoadStudents}
              disabled={loadingRoster}
            >
              {loadingRoster ? 'Loading...' : 'Load Students'}
            </Button>
          </div>
        </div>
      </Card>

      {rosterLoaded && (
        <form onSubmit={handleSubmit}>
          <Card
            title={`Marks Sheet — ${examinationType} (${students.length} students)`}
            subtitle="Leave blank for any student not appearing; duplicate exam marks are prevented."
          >
            <Table
              columns={columns}
              data={students}
              rowKey="_id"
              emptyMessage="No students found in this assigned class."
            />

            {students.length > 0 && (
              <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  leftIcon={Award}
                  disabled={submitting}
                >
                  {submitting ? 'Submitting Marks...' : 'Submit Marks'}
                </Button>
              </div>
            )}
          </Card>
        </form>
      )}
    </div>
  );
}

export default StaffEnterMarksSection;
