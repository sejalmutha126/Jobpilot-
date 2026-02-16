import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Applied() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [newDate, setNewDate] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await API.get("/jobs/");
      const applied = res.data.filter((job) => job.type === "applied");
      setJobs(applied);
    } catch (error) {
      console.error("Error fetching jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteJob = async (id) => {
    if (window.confirm("Are you sure you want to delete this job?")) {
      try {
        await API.delete(`/jobs/${id}`);
        fetchJobs();
      } catch (error) {
        console.error("Error deleting job:", error);
        alert("Failed to delete job");
      }
    }
  };

  const startEditing = (job) => {
    setEditingId(job._id);
    setNewStatus(job.status);
    setNewDate(job.applied_date || "");
  };

  const saveUpdate = async (id) => {
    try {
      await API.put(`/jobs/${id}`, {
        status: newStatus,
        applied_date: newDate,
      });
      setEditingId(null);
      fetchJobs();
    } catch (error) {
      console.error("Error updating job:", error);
      alert("Failed to update job");
    }
  };

  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "Applied":
        return "bg-primary";
      case "Interview":
        return "bg-info";
      case "Offer":
        return "bg-success";
      case "Rejected":
        return "bg-danger";
      default:
        return "bg-secondary";
    }
  };

  const isPastDate = (dateString) => {
    if (!dateString) return false;
    return new Date(dateString) < new Date();
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  return (
    <>
      <Navbar />

      <div className="min-vh-100 bg-light py-5">
        <div className="container">

          {/* Header Section */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="fw-bold">📋 Applied Jobs</h2>
            <button
              className="btn btn-outline-primary"
              onClick={() => navigate("/dashboard")}
            >
              ← Back to Dashboard
            </button>
          </div>

          {/* Stats Card */}
          <div className="card border-0 shadow-sm mb-4">
            <div className="card-body">
              <div className="row text-center">
                <div className="col-md-3">
                  <h3 className="fw-bold text-primary">{jobs.length}</h3>
                  <p className="text-muted mb-0">Total Applications</p>
                </div>
                <div className="col-md-3">
                  <h3 className="fw-bold text-info">
                    {jobs.filter((j) => j.status === "Interview").length}
                  </h3>
                  <p className="text-muted mb-0">Interviews</p>
                </div>
                <div className="col-md-3">
                  <h3 className="fw-bold text-success">
                    {jobs.filter((j) => j.status === "Offer").length}
                  </h3>
                  <p className="text-muted mb-0">Offers</p>
                </div>
                <div className="col-md-3">
                  <h3 className="fw-bold text-danger">
                    {jobs.filter((j) => j.status === "Rejected").length}
                  </h3>
                  <p className="text-muted mb-0">Rejected</p>
                </div>
              </div>
            </div>
          </div>

          {/* Jobs List */}
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-primary" role="status"></div>
            </div>
          ) : jobs.length === 0 ? (
            <div className="card border-0 shadow-sm">
              <div className="card-body text-center py-5">
                <div className="display-1 mb-3">📭</div>
                <h4 className="text-muted">No applications yet</h4>
                <button
                  className="btn btn-primary mt-3"
                  onClick={() => navigate("/dashboard")}
                >
                  Add New Job
                </button>
              </div>
            </div>
          ) : (
            <div className="row g-4">
              {jobs.map((job) => (
                <div key={job._id} className="col-lg-6">
                  <div className="card border-0 shadow-sm h-100">
                    <div className="card-body p-4">

                      {editingId === job._id ? (
                        <>
                          <h5 className="fw-bold mb-3">
                            {job.company} - {job.role}
                          </h5>

                          <select
                            className="form-select mb-3"
                            value={newStatus}
                            onChange={(e) => setNewStatus(e.target.value)}
                          >
                            <option>Applied</option>
                            <option>Interview</option>
                            <option>Offer</option>
                            <option>Rejected</option>
                          </select>

                          <input
                            type="date"
                            className="form-control mb-3"
                            value={newDate}
                            onChange={(e) => setNewDate(e.target.value)}
                          />

                          <div className="d-flex gap-2">
                            <button
                              className="btn btn-success flex-fill"
                              onClick={() => saveUpdate(job._id)}
                            >
                              ✓ Save
                            </button>
                            <button
                              className="btn btn-secondary flex-fill"
                              onClick={() => setEditingId(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="d-flex justify-content-between mb-3">
                            <div>
                              <h5 className="fw-bold mb-1">{job.company}</h5>
                              <p className="text-muted mb-0">{job.role}</p>
                            </div>
                            <span className={`badge ${getStatusBadgeClass(job.status)} px-3 py-2`}>
                              {job.status}
                            </span>
                          </div>

                          <p className="mb-2">
                            <strong>Applied:</strong>{" "}
                            {job.applied_date
                              ? new Date(job.applied_date).toLocaleDateString()
                              : "Not Set"}
                          </p>

                          {isPastDate(job.applied_date) && (
                            <div className="alert alert-warning py-2">
                              ⚠ Event date has passed
                            </div>
                          )}

                          <div className="d-flex gap-2 mt-3">
                            <button
                              className="btn btn-outline-primary flex-fill"
                              onClick={() => startEditing(job)}
                            >
                              ✏️ Edit
                            </button>
                            <button
                              className="btn btn-outline-danger flex-fill"
                              onClick={() => deleteJob(job._id)}
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        </>
                      )}

                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </>
  );
}

export default Applied;
