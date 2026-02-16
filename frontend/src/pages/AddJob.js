import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function AddJob() {
  const navigate = useNavigate();

  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("Applied");
  const [type, setType] = useState("applied");
  const [appliedDate, setAppliedDate] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [interviewDate, setInterviewDate] = useState("");
  const [notes, setNotes] = useState("");

  const addJob = async (e) => {
    e.preventDefault();

    await API.post("/jobs/", {
      company,
      role,
      status,
      type,
      applied_date: appliedDate,
      follow_up_date: followUpDate,
      interview_date: interviewDate,
      notes,
    });

    navigate("/dashboard");
  };

  return (
    <>
      <Navbar />

      <div className="container py-5">
        <h2 className="mb-4 text-center">➕ Add New Job</h2>

        <div className="card shadow-sm p-4">
          <form onSubmit={addJob}>
            <div className="row g-3">

              <div className="col-md-6">
                <label>Company</label>
                <input
                  className="form-control"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-6">
                <label>Role</label>
                <input
                  className="form-control"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required
                />
              </div>

              <div className="col-md-6">
                <label>Type</label>
                <select
                  className="form-select"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option value="applied">Applied</option>
                  <option value="wishlist">Wishlist</option>
                </select>
              </div>

              <div className="col-md-6">
                <label>Status</label>
                <select
                  className="form-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option>Applied</option>
                  <option>Interview</option>
                  <option>Offer</option>
                  <option>Rejected</option>
                </select>
              </div>

              <div className="col-md-4">
                <label>Applied Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={appliedDate}
                  onChange={(e) => setAppliedDate(e.target.value)}
                />
              </div>

              <div className="col-md-4">
                <label>Follow Up Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={followUpDate}
                  onChange={(e) => setFollowUpDate(e.target.value)}
                />
              </div>

              <div className="col-md-4">
                <label>Interview Date</label>
                <input
                  type="date"
                  className="form-control"
                  value={interviewDate}
                  onChange={(e) => setInterviewDate(e.target.value)}
                />
              </div>

              <div className="col-12">
                <label>Notes</label>
                <textarea
                  className="form-control"
                  rows="3"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <div className="col-12 text-center mt-3">
                <button className="btn btn-success px-5">
                  Save Job
                </button>
              </div>

            </div>
          </form>
        </div>
      </div>

      <Footer />
    </>
  );
}

export default AddJob;
