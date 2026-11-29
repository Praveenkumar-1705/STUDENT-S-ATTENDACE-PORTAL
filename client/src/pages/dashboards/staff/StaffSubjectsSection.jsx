import { useMemo } from 'react';
import { Badge, Button, Card, Table } from '../../../components/ui';

/**
 * Displays all subjects assigned to the authenticated staff member.
 */
function StaffSubjectsSection({ assignments = [], loading = false, onNavigate }) {
  const subjects = useMemo(() => {
    const map = new Map();
    for (const item of assignments) {
      const sub = item.subject;
      if (!sub?._id) continue;
      if (!map.has(sub._id)) {
        map.set(sub._id, {
          ...sub,
          classes: [],
          academicYears: new Set(),
        });
      }
      const entry = map.get(sub._id);
      if (item.class) {
        entry.classes.push(
          `${item.class.department?.code || ''} Yr ${item.class.year} Sem ${item.class.semester} - ${item.class.section}`
        );
      }
      if (item.academicYear) entry.academicYears.add(item.academicYear);
    }
    return Array.from(map.values()).map((entry) => ({
      ...entry,
      academicYearsLabel: Array.from(entry.academicYears).join(', '),
    }));
  }, [assignments]);

  const columns = [
    { key: 'subjectCode', header: 'Code', cellClassName: 'font-semibold text-oxford' },
    { key: 'subjectName', header: 'Subject Name' },
    {
      key: 'department',
      header: 'Department',
      render: (row) => row.department?.code || '—',
    },
    { key: 'semester', header: 'Semester', render: (row) => `Sem ${row.semester}` },
    { key: 'credits', header: 'Credits' },
    {
      key: 'classes',
      header: 'Assigned Classes',
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          {row.classes.map((label) => (
            <Badge key={label} variant="navy">
              {label}
            </Badge>
          ))}
        </div>
      ),
    },
    { key: 'academicYearsLabel', header: 'Academic Year' },
    {
      key: 'action',
      header: 'Actions',
      render: () => (
        <Button
          variant="primary"
          size="sm"
          onClick={() => onNavigate('mark-attendance')}
        >
          Mark Attendance
        </Button>
      ),
    },
  ];

  return (
    <Card
      title="My Assigned Subjects"
      subtitle="Curriculum subjects allotted to you for the active academic term"
    >
      {loading ? (
        <p className="py-10 text-center text-sm text-slate-500">
          Loading assigned subjects...
        </p>
      ) : (
        <Table
          columns={columns}
          data={subjects}
          rowKey="_id"
          emptyMessage="You do not have any assigned subjects yet."
        />
      )}
    </Card>
  );
}

export default StaffSubjectsSection;
