
import { useState, useEffect } from "react";
import "./App.css";

import {
  getAssignments,
  addAssignment,
  updateAssignment,
  deleteAssignment
} from "./services/api";

function App() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  const [formData, setFormData] = useState({
    title: "",
    subject: "",
    description: "",
    dueDate: "",
    status: "Pending"
  });

  // Display success or error messages
  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  // Fetch assignments
  const fetchAssignments = async () => {
    try {
      const response = await getAssignments();

      if (response.data.success) {
        setAssignments(response.data.data);
      } else {
        showMessage("Unable to load assignments.", "error");
      }
    } catch (error) {
      console.error("Fetch error:", error);

      if (error.response) {
        showMessage(
          error.response.data.message || "Unable to load assignments.",
          "error"
        );
      } else {
        showMessage(
          "Cannot connect to the server. Please check your backend.",
          "error"
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

    setMessage("");
  };

  // Reset form
  const resetForm = () => {
    setFormData({
      title: "",
      subject: "",
      description: "",
      dueDate: "",
      status: "Pending"
    });

    setEditingId(null);
  };

  // Add or update assignment
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    if (!formData.title.trim() || !formData.subject.trim()) {
      showMessage("Please enter the assignment title and subject.", "error");
      return;
    }

    if (!formData.dueDate) {
      showMessage("Please select a due date.", "error");
      return;
    }

    setSubmitting(true);
    setMessage("");

    try {
      if (editingId) {
        await updateAssignment(editingId, {
          ...formData,
          title: formData.title.trim(),
          subject: formData.subject.trim()
        });

        showMessage("Assignment updated successfully!");
      } else {
        await addAssignment({
          ...formData,
          title: formData.title.trim(),
          subject: formData.subject.trim()
        });

        showMessage("Assignment added successfully!");
      }

      resetForm();
      await fetchAssignments();

    } catch (error) {
      console.error("Submit error:", error);

      if (error.response) {
        showMessage(
          error.response.data.message || "Unable to save assignment.",
          "error"
        );
      } else {
        showMessage(
          "Server connection failed. Please try again.",
          "error"
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Edit assignment
  const handleEdit = (item) => {
    setEditingId(item._id);

    setFormData({
      title: item.title,
      subject: item.subject,
      description: item.description || "",
      dueDate: new Date(item.dueDate).toISOString().split("T")[0],
      status: item.status
    });

    setMessage("");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Delete assignment
  const handleDelete = async (id) => {
    if (deletingId) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this assignment?"
    );

    if (!confirmDelete) return;

    setDeletingId(id);
    setMessage("");

    try {
      await deleteAssignment(id);

      showMessage("Assignment deleted successfully!");

      if (editingId === id) {
        resetForm();
      }

      await fetchAssignments();

    } catch (error) {
      console.error("Delete error:", error);

      if (error.response) {
        showMessage(
          error.response.data.message || "Failed to delete assignment.",
          "error"
        );
      } else {
        showMessage(
          "Server connection failed. Please try again.",
          "error"
        );
      }
    } finally {
      setDeletingId(null);
    }
  };

  // Get deadline status
  const getDeadlineStatus = (item) => {
    if (item.status === "Completed") {
      return "Completed";
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const dueDate = new Date(item.dueDate);
    dueDate.setHours(0, 0, 0, 0);

    const difference = Math.round(
      (dueDate - today) / (1000 * 60 * 60 * 24)
    );

    if (difference < 0) return "Overdue";
    if (difference <= 3) return "Due Soon";

    return "Upcoming";
  };

  // Search and filter
  const filteredAssignments = assignments.filter((item) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      item.title.toLowerCase().includes(search) ||
      item.subject.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All" || item.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Dashboard statistics
  const total = assignments.length;

  const pending = assignments.filter(
    (item) => item.status === "Pending"
  ).length;

  const inProgress = assignments.filter(
    (item) => item.status === "In Progress"
  ).length;

  const completed = assignments.filter(
    (item) => item.status === "Completed"
  ).length;

  const overdue = assignments.filter(
    (item) => getDeadlineStatus(item) === "Overdue"
  ).length;

  const dueSoon = assignments.filter(
    (item) => getDeadlineStatus(item) === "Due Soon"
  ).length;

  return (
    <div className="app-container">

      {/* Header */}
      <header className="app-header">
        <div>
          <div className="brand-label">STUDENT PRODUCTIVITY</div>
          <h1>Assignment Tracker</h1>
          <p>Stay organized. Meet every deadline.</p>
        </div>
        <div className="header-icon">📚</div>
      </header>

      {/* Dashboard */}
      <section className="dashboard">
        <div className="section-heading">
          <div>
            <h2>Dashboard Overview</h2>
            <p>Track your academic progress at a glance.</p>
          </div>
        </div>

        {loading ? (
          <p>Loading dashboard...</p>
        ) : (
          <div className="stats-container">

            <div className="stat-card purple-card">
              <div className="stat-top">
                <span>Total Assignments</span>
                <span className="stat-icon">📚</span>
              </div>
              <h3>{total}</h3>
              <p>All your assignments</p>
            </div>

            <div className="stat-card orange-card">
              <div className="stat-top">
                <span>Pending</span>
                <span className="stat-icon">⏳</span>
              </div>
              <h3>{pending}</h3>
              <p>Waiting to be completed</p>
            </div>

            <div className="stat-card blue-card">
              <div className="stat-top">
                <span>In Progress</span>
                <span className="stat-icon">⚡</span>
              </div>
              <h3>{inProgress}</h3>
              <p>Currently working on</p>
            </div>

            <div className="stat-card green-card">
              <div className="stat-top">
                <span>Completed</span>
                <span className="stat-icon">✓</span>
              </div>
              <h3>{completed}</h3>
              <p>Successfully finished</p>
            </div>

            <div className="stat-card red-card">
              <div className="stat-top">
                <span>Overdue</span>
                <span className="stat-icon">⚠️</span>
              </div>
              <h3>{overdue}</h3>
              <p>Past their deadline</p>
            </div>

            <div className="stat-card yellow-card">
              <div className="stat-top">
                <span>Due Soon</span>
                <span className="stat-icon">🔔</span>
              </div>
              <h3>{dueSoon}</h3>
              <p>Due within 3 days</p>
            </div>

          </div>
        )}
      </section>

      {/* Add / Edit Form */}
      <section className="form-section">
        <div className="section-heading">
          <div>
            <h2>{editingId ? "Edit Assignment" : "Add New Assignment"}</h2>
            <p>
              {editingId
                ? "Update your assignment details."
                : "Add your academic tasks and keep track of deadlines."}
            </p>
          </div>
          <span className="form-icon">✏️</span>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">

            <div className="form-group">
              <label>Assignment Title *</label>
              <input
                type="text"
                name="title"
                placeholder="Enter assignment title"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Subject *</label>
              <input
                type="text"
                name="subject"
                placeholder="Enter subject name"
                value={formData.subject}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group full-width">
              <label>Description</label>
              <textarea
                name="description"
                placeholder="Add a short description..."
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Due Date *</label>
              <input
                type="date"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>

          </div>

          <div className="form-actions">
            <button
              className="primary-button"
              type="submit"
              disabled={submitting}
            >
              {submitting
                ? "Please wait..."
                : editingId
                ? "✓ Update Assignment"
                : "+ Add Assignment"}
            </button>

            {editingId && (
              <button
                className="secondary-button"
                type="button"
                onClick={() => {
                  resetForm();
                  setMessage("");
                }}
                disabled={submitting}
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>

        {message && (
          <p
            className={`message ${
              messageType === "error" ? "error-message" : "success-message"
            }`}
            role="alert"
          >
            {message}
          </p>
        )}
      </section>

      {/* Assignment List */}
      <section className="assignments-section">
        <div className="section-heading">
          <div>
            <h2>My Assignments</h2>
            <p>
              You have {total} assignment{total !== 1 ? "s" : ""} in total.
            </p>
          </div>
        </div>

        {/* Search and Filter */}
        <div className="search-filter">
          <div className="search-box">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search by title or subject..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>

        {loading ? (
          <p>Loading assignments...</p>
        ) : filteredAssignments.length === 0 ? (
          <div className="empty-state">
            <div>📂</div>
            <h3>No assignments found</h3>
            <p>Try changing your search or add a new assignment.</p>
          </div>
        ) : (
          <div className="assignment-list">
            {filteredAssignments.map((item) => {
              const deadlineStatus = getDeadlineStatus(item);

              return (
                <div className="assignment-card" key={item._id}>
                  <div className="assignment-card-header">
                    <div>
                      <span className="subject-label">{item.subject}</span>
                      <h3>{item.title}</h3>
                    </div>

                    <span className={`status-badge ${
                      item.status === "Completed"
                        ? "status-completed"
                        : item.status === "In Progress"
                        ? "status-progress"
                        : "status-pending"
                    }`}>
                      {item.status}
                    </span>
                  </div>

                  <p className="assignment-description">
                    {item.description || "No description provided."}
                  </p>

                  <div className="assignment-details">
                    <p>
                      <span>📅 Due date</span>
                      <strong>
                        {new Date(item.dueDate).toLocaleDateString()}
                      </strong>
                    </p>

                    <p>
                      <span>⏰ Deadline</span>
                      <strong className={`deadline-badge ${
                        deadlineStatus === "Overdue"
                          ? "deadline-overdue"
                          : deadlineStatus === "Due Soon"
                          ? "deadline-soon"
                          : deadlineStatus === "Completed"
                          ? "deadline-completed"
                          : "deadline-upcoming"
                      }`}>
                        {deadlineStatus}
                      </strong>
                    </p>
                  </div>

                  <div className="card-actions">
                    <button
                      className="edit-button"
                      type="button"
                      onClick={() => handleEdit(item)}
                    >
                      ✏️ Edit
                    </button>

                    <button
                      className="delete-button"
                      type="button"
                      onClick={() => handleDelete(item._id)}
                      disabled={deletingId === item._id}
                    >
                      {deletingId === item._id ? "Deleting..." : "🗑 Delete"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <footer className="app-footer">
        <p>Student Assignment Tracker · Stay focused, stay productive.</p>
      </footer>

    </div>
  );
}

export default App;
