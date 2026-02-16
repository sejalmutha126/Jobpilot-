import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Wishlist() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await API.get("/jobs/");
      const wishlist = res.data.filter((job) => job.type === "wishlist");
      setJobs(wishlist);
    } catch (error) {
      console.error("Error fetching jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  const deleteJob = async (id) => {
    if (window.confirm("Remove this job from wishlist?")) {
      try {
        await API.delete(`/jobs/${id}`);
        fetchJobs();
      } catch (error) {
        alert("Failed to delete job");
      }
    }
  };

  const moveToApplied = async (job) => {
    try {
      await API.put(`/jobs/${job._id}`, {
        type: "applied",
        status: "Applied",
        applied_date: new Date().toISOString().split("T")[0],
      });
      fetchJobs();
    } catch (error) {
      alert("Failed to move job");
    }
  };

  const isPastDeadline = (dateString) => {
    if (!dateString) return false;
    return new Date(dateString) < new Date();
  };

  const getDaysUntilDeadline = (dateString) => {
    if (!dateString) return null;
    const deadline = new Date(dateString);
    const today = new Date();
    const diffTime = deadline - today;
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  return (
    <>
      <Navbar />

      <div className="min-vh-100 bg-light py-5">
        <div className="container">

          {/* Page Header */}
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h2 className="fw-bold">⭐ Job Wishlist</h2>
            <button
              className="btn btn-outline-warning"
              onClick={() => navigate("/dashboard")}
            >
              ← Back to Dashboard
            </button>
          </div>

          {/* Stats Section */}
          <div
            className="card border-0 shadow-sm mb-4"
            style={{
              background: "linear-gradient(135deg, #ffeaa7 0%, #fdcb6e 100%)",
            }}
          >
            <div className="card-body">
              <div className="row text-center">
                <div className="col-md-4">
                  <h3 className="fw-bold">{jobs.length}</h3>
                  <p className="mb-0">Jobs in Wishlist</p>
                </div>
                <div className="col-md-4">
                  <h3 className="fw-bold">
                    {jobs.filter((j) => isPastDeadline(j.applied_date)).length}
                  </h3>
                  <p className="mb-0">Deadlines Passed</p>
                </div>
                <div className="col-md-4">
                  <h3 className="fw-bold">
                    {
                      jobs.filter(
                        (j) =>
                          !isPastDeadline(j.applied_date) && j.applied_date
                      ).length
                    }
                  </h3>
                  <p className="mb-0">Active Opportunities</p>
                </div>
              </div>
            </div>
          </div>

          {/* Jobs List */}
          {loading ? (
            <div className="text-center py-5">
              <div className="spinner-border text-warning"></div>
            </div>
          ) : jobs.length === 0 ? (
            <div className="card border-0 shadow-sm text-center py-5">
              <div className="display-4 mb-3">⭐</div>
              <h4 className="text-muted">Your wishlist is empty</h4>
              <button
                className="btn btn-warning mt-3"
                onClick={() => navigate("/dashboard")}
              >
                Add Job to Wishlist
              </button>
            </div>
          ) : (
            <div className="row g-4">
              {jobs.map((job) => {
                const daysUntil = getDaysUntilDeadline(job.applied_date);
                const isPast = isPastDeadline(job.applied_date);

                return (
                  <div key={job._id} className="col-lg-6">
                    <div className="card border-0 shadow-sm h-100">
                      <div className="card-body p-4">

                        <div className="d-flex justify-content-between mb-3">
                          <div>
                            <h5 className="fw-bold mb-1">
                              {job.company}
                            </h5>
                            <p className="text-muted mb-0">
                              {job.role}
                            </p>
                          </div>
                          <span className="badge bg-warning text-dark px-3 py-2">
                            Wishlist
                          </span>
                        </div>

                        {/* Deadline Section */}
                        {job.applied_date ? (
                          <>
                            <p>
                              <strong>Deadline:</strong>{" "}
                              {new Date(
                                job.applied_date
                              ).toLocaleDateString()}
                            </p>

                            {isPast ? (
                              <div className="alert alert-danger py-2">
                                ⚠ Deadline passed!
                              </div>
                            ) : daysUntil <= 7 ? (
                              <div className="alert alert-warning py-2">
                                ⏰{" "}
                                {daysUntil === 0
                                  ? "Apply today!"
                                  : `${daysUntil} days left`}
                              </div>
                            ) : (
                              <div className="alert alert-info py-2">
                                📅 {daysUntil} days remaining
                              </div>
                            )}
                          </>
                        ) : (
                          <p className="text-muted">
                            Deadline not set
                          </p>
                        )}

                        <div className="d-flex gap-2 mt-3">
                          <button
                            className="btn btn-success flex-fill"
                            onClick={() => moveToApplied(job)}
                          >
                            ✓ Mark as Applied
                          </button>
                          <button
                            className="btn btn-outline-danger"
                            onClick={() => deleteJob(job._id)}
                          >
                            🗑️
                          </button>
                        </div>

                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </div>

      <Footer />
    </>
  );
}

export default Wishlist;
