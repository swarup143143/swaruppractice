import { useEffect, useState } from "react";

const starterStudents = [
  {
    id: "1",
    name: "Asha Sharma",
    email: "asha@example.com",
    course: "React",
  },
  {
    id: "2",
    name: "Ravi Patel",
    email: "ravi@example.com",
    course: "JavaScript",
  },
];

function StudentForm({ onSave, editingStudent, onCancel }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [course, setCourse] = useState("React");
  const [error, setError] = useState("");

  // Fill the form when editing a student.
  useEffect(() => {
    if (editingStudent) {
      setName(editingStudent.name);
      setEmail(editingStudent.email);
      setCourse(editingStudent.course);
    } else {
      setName("");
      setEmail("");
      setCourse("React");
    }

    setError("");
  }, [editingStudent]);

  function handleSubmit(event) {
    event.preventDefault();

    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName || !cleanEmail) {
      setError("Please enter both a name and an email.");
      return;
    }

    const student = {
      id: editingStudent?.id ?? crypto.randomUUID(),
      name: cleanName,
      email: cleanEmail,
      course,
    };

    onSave(student);

    if (!editingStudent) {
      setName("");
      setEmail("");
      setCourse("React");
    }

    setError("");
  }

  return (
    <form onSubmit={handleSubmit} className="student-form">
      <h2>{editingStudent ? "Edit student" : "Add a student"}</h2>

      <label htmlFor="name">Name</label>
      <input
        id="name"
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="For example: Asha Sharma"
      />

      <label htmlFor="email">Email</label>
      <input
        id="email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        placeholder="asha@example.com"
      />

      <label htmlFor="course">Course</label>
      <select
        id="course"
        value={course}
        onChange={(event) => setCourse(event.target.value)}
      >
        <option value="React">React</option>
        <option value="JavaScript">JavaScript</option>
        <option value="TypeScript">TypeScript</option>
      </select>

      {error && <p className="error">{error}</p>}

      <div className="button-row">
        <button type="submit">
          {editingStudent ? "Save changes" : "Add student"}
        </button>

        {editingStudent && (
          <button type="button" className="secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

function StudentList({ students, onEdit, onDelete }) {
  if (students.length === 0) {
    return <p>No students match your search.</p>;
  }

  return (
    <ul className="student-list">
      {students.map((student) => (
        <li key={student.id} className="student-card">
          <div>
            <strong>{student.name}</strong>
            <p>{student.email}</p>
            <span className="course-label">{student.course}</span>
          </div>

          <div className="button-row">
            <button
              type="button"
              className="secondary"
              onClick={() => onEdit(student)}
            >
              Edit
            </button>

            <button
              type="button"
              className="danger"
              onClick={() => onDelete(student.id)}
            >
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

function App() {
  const [students, setStudents] = useState(() => {
    try {
      const savedStudents = localStorage.getItem("students");

      return savedStudents
        ? JSON.parse(savedStudents)
        : starterStudents;
    } catch {
      return starterStudents;
    }
  });

  const [searchText, setSearchText] = useState("");
  const [courseFilter, setCourseFilter] = useState("All");
  const [editingStudent, setEditingStudent] = useState(null);

  // Save the list whenever it changes.
  useEffect(() => {
    localStorage.setItem("students", JSON.stringify(students));
  }, [students]);

  function handleSaveStudent(studentToSave) {
    const emailAlreadyUsed = students.some(
      (student) =>
        student.email.toLowerCase() === studentToSave.email.toLowerCase() &&
        student.id !== studentToSave.id
    );

    if (emailAlreadyUsed) {
      alert("A student with this email already exists.");
      return;
    }

    if (editingStudent) {
      setStudents((currentStudents) =>
        currentStudents.map((student) =>
          student.id === studentToSave.id ? studentToSave : student
        )
      );
    } else {
      setStudents((currentStudents) => [
        ...currentStudents,
        studentToSave,
      ]);
    }

    setEditingStudent(null);
  }

  function handleDeleteStudent(idToDelete) {
    const shouldDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!shouldDelete) return;

    setStudents((currentStudents) =>
      currentStudents.filter((student) => student.id !== idToDelete)
    );

    if (editingStudent?.id === idToDelete) {
      setEditingStudent(null);
    }
  }

  const filteredStudents = students.filter((student) => {
    const search = searchText.toLowerCase();

    const matchesSearch =
      student.name.toLowerCase().includes(search) ||
      student.email.toLowerCase().includes(search);

    const matchesCourse =
      courseFilter === "All" || student.course === courseFilter;

    return matchesSearch && matchesCourse;
  });

  return (
    <main className="app">
      <h1>Student Management</h1>

      <section className="summary">
        <p>
          Total students: <strong>{students.length}</strong>
        </p>
        <p>
          Showing: <strong>{filteredStudents.length}</strong>
        </p>
      </section>

      <StudentForm
        onSave={handleSaveStudent}
        editingStudent={editingStudent}
        onCancel={() => setEditingStudent(null)}
      />

      <section className="student-section">
        <h2>Student list</h2>

        <div className="filters">
          <input
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search by name or email"
            aria-label="Search students"
          />

          <select
            value={courseFilter}
            onChange={(event) => setCourseFilter(event.target.value)}
            aria-label="Filter by course"
          >
            <option value="All">All courses</option>
            <option value="React">React</option>
            <option value="JavaScript">JavaScript</option>
            <option value="TypeScript">TypeScript</option>
          </select>
        </div>

        <StudentList
          students={filteredStudents}
          onEdit={setEditingStudent}
          onDelete={handleDeleteStudent}
        />
      </section>
    </main>
  );
}

export default App;
