import { useMemo, useState } from 'react';
import { Users } from 'lucide-react';
import { Badge, Button, Card, Modal, Table } from '../../../components/ui';
import { fetchAssignedClassStudents } from '../../../services/staffService';

/**
 * Displays all classes assigned to the authenticated staff member with live roster modal.
 */
function StaffClassesSection({ assignments = [], loading = false }) {
  const [rosterModal, setRosterModal] = useState({
    open: false,
    classItem: null,
    students: [],
    loading: false,
  });

  const assignedClasses = useMemo(() => {
    const map = new Map();
    for (const item of assignments) {
      const cls = item.class;
      if (!cls?._id) continue;
      if (!map.has(cls._id)) {
        map.set(cls._id, {
          ...cls,
          subjects: [],
        });
      }
      if (item.subject) {
        map.get(cls._id).subjects.push(item.subject.subjectCode);
      }
    }
    return Array.from(map.values());
  }, [assignments]);

  const handleOpenRoster = async (classItem) => {
    setRosterModal({ open: true, classItem, students: [], loading: true });
    try {
      const res = await fetchAssignedClassStudents(classItem._id, { limit: 100 });
      setRosterModal({
        open: true,
        classItem,
        students: res.data || [],
        loading: false,
      });
    } catch {
      setRosterModal({
        open: true,
        classItem,
        students: [],
        loading: false,
      });
    }
  };

  const columns = [
    {
      key: 'department',
      header: 'Department',
      render: (row) => (
        <span className="font-semibold text-oxford">{row.department?.code || '—'}</span>
      ),
    },
    {
      key: 'cohort',
      header: 'Class & Section',
      render: (row) => `Year ${row.year} • Sem ${row.semester} • Section ${row.section}`,
    },
    { key: 'batch', header: 'Batch' },
    { key: 'academicYear', header: 'Academic Year' },
    {
      key: 'subjects',
      header: 'Your Subjects',
      render: (row) => (
        <div className="flex flex-wrap gap-1.5">
          {row.subjects.map((code) => (
            <Badge key={code} variant="gold">
              {code}
            </Badge>
          ))}
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Students',
      render: (row) => (
        <Button
          variant="outline"
          size="sm"
          leftIcon={Users}
          onClick={() => handleOpenRoster(row)}
        >
          View Roster
        </Button>
      ),
    },
  ];

  return (
    <>
      <Card
        title="My Assigned Classes"
        subtitle="Class sections assigned to your teaching schedule"
      >
        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">
            Loading assigned classes...
          </p>
        ) : (
          <Table
            columns={columns}
            data={assignedClasses}
            rowKey="_id"
            emptyMessage="No classes are currently assigned to you."
          />
        )}
      </Card>

      <Modal
        isOpen={rosterModal.open}
        onClose={() =>
          setRosterModal({ open: false, classItem: null, students: [], loading: false })
        }
        title={
          rosterModal.classItem
            ? `Class Roster — ${rosterModal.classItem.department?.code || ''} Yr ${rosterModal.classItem.year} Sec ${rosterModal.classItem.section}`
            : ''
        }
        size="lg"
        footer={
          <Button
            variant="navy"
            onClick={() =>
              setRosterModal({ open: false, classItem: null, students: [], loading: false })
            }
          >
            Close
          </Button>
        }
      >
        {rosterModal.loading ? (
          <p className="py-6 text-center text-sm text-slate-500">Loading student roster...</p>
        ) : (
          <Table
            columns={[
              { key: 'rollNumber', header: 'Roll Number', cellClassName: 'font-semibold text-oxford' },
              { key: 'name', header: 'Student Name', render: (r) => r.user?.name },
              { key: 'email', header: 'Email', render: (r) => r.user?.email },
            ]}
            data={rosterModal.students}
            rowKey="_id"
            emptyMessage="No students enrolled in this class yet."
          />
        )}
      </Modal>
    </>
  );
}

export default StaffClassesSection;
