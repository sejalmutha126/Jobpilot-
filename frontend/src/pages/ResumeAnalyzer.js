import { useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function ResumeAnalyzer() {
  const [jobDescription, setJobDescription] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const analyze = async () => {
    if (!resumeFile) {
      setError("Please upload your resume (PDF).");
      return;
    }

    if (!jobDescription.trim()) {
      setError("Please paste job description.");
      return;
    }

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const formData = new FormData();
      formData.append("resume", resumeFile);
      formData.append("job_description", jobDescription);

      const res = await API.post("/profile/analyze_resume", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setResult(res.data);
    } catch (err) {
      setError(
        err.response?.data?.error || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const getMatchColor = (percentage) => {
    if (percentage >= 70) return "#10b981"; // Green
    if (percentage >= 50) return "#f59e0b"; // Orange
    return "#ef4444"; // Red
  };

  const getMatchLabel = (percentage) => {
    if (percentage >= 70) return "Excellent Match";
    if (percentage >= 50) return "Good Match";
    return "Needs Improvement";
  };

  return (
    <>
      <Navbar />

      <div className="min-vh-100 bg-light py-5">
        <div className="container">
          {/* Page Header */}
          <div className="text-center mb-5">
            <div className="mb-3">
              <span
                className="display-3"
                style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))" }}
              >
                🧠
              </span>
            </div>
            <h1 className="fw-bold mb-2" style={{ color: "#0f2027" }}>
              AI Resume Analyzer
            </h1>
            <p className="text-muted fs-5">
              Match your resume against job descriptions with AI-powered analysis
            </p>
          </div>

          <div className="row g-4">
            {/* Left Column - Input Section */}
            <div className="col-lg-6">
              {/* Error Alert */}
              {error && (
                <div className="alert alert-danger alert-dismissible fade show d-flex align-items-center mb-4">
                  <span className="me-2 fs-5">⚠️</span>
                  <div className="flex-grow-1">{error}</div>
                  <button
                    type="button"
                    className="btn-close"
                    onClick={() => setError("")}
                  ></button>
                </div>
              )}

              {/* Resume Upload Card */}
              <div className="card border-0 shadow-sm mb-4">
                <div
                  className="card-header bg-white border-0 py-3"
                  style={{
                    background:
                      "linear-gradient(to right, rgba(102, 126, 234, 0.05), rgba(118, 75, 162, 0.05))",
                  }}
                >
                  <div className="d-flex align-items-center">
                    <div
                      className="rounded-circle bg-primary bg-opacity-10 p-2 me-3"
                      style={{ width: "40px", height: "40px" }}
                    >
                      <span className="fs-5">📄</span>
                    </div>
                    <div>
                      <h5 className="fw-bold mb-0">Upload Resume</h5>
                      <small className="text-muted">
                        Upload your resume in PDF format
                      </small>
                    </div>
                  </div>
                </div>

                <div className="card-body p-4">
                  <div className="mb-3">
                    <label htmlFor="resumeUpload" className="form-label fw-semibold">
                      Resume File (PDF) <span className="text-danger">*</span>
                    </label>
                    <input
                      id="resumeUpload"
                      type="file"
                      className="form-control"
                      accept=".pdf"
                      onChange={(e) => setResumeFile(e.target.files[0])}
                    />
                    <small className="text-muted">
                      Maximum file size: 5MB
                    </small>
                  </div>

                  {resumeFile && (
                    <div className="alert alert-success d-flex align-items-center py-2 px-3">
                      <span className="me-2">✓</span>
                      <small>
                        <strong>{resumeFile.name}</strong> selected
                      </small>
                    </div>
                  )}
                </div>
              </div>

              {/* Job Description Card */}
              <div className="card border-0 shadow-sm mb-4">
                <div
                  className="card-header bg-white border-0 py-3"
                  style={{
                    background:
                      "linear-gradient(to right, rgba(102, 126, 234, 0.05), rgba(118, 75, 162, 0.05))",
                  }}
                >
                  <div className="d-flex align-items-center">
                    <div
                      className="rounded-circle bg-primary bg-opacity-10 p-2 me-3"
                      style={{ width: "40px", height: "40px" }}
                    >
                      <span className="fs-5">💼</span>
                    </div>
                    <div>
                      <h5 className="fw-bold mb-0">Job Description</h5>
                      <small className="text-muted">
                        Paste the complete job posting
                      </small>
                    </div>
                  </div>
                </div>

                <div className="card-body p-4">
                  <div className="mb-3">
                    <label
                      htmlFor="jobDescription"
                      className="form-label fw-semibold"
                    >
                      Job Description <span className="text-danger">*</span>
                    </label>
                    <textarea
                      id="jobDescription"
                      className="form-control"
                      rows="12"
                      placeholder="Paste the complete job description here including responsibilities, requirements, qualifications, and preferred skills..."
                      value={jobDescription}
                      onChange={(e) => setJobDescription(e.target.value)}
                      style={{ resize: "vertical", minHeight: "250px" }}
                    />
                    <small className="text-muted">
                      {jobDescription.length} characters
                    </small>
                  </div>
                </div>
              </div>

              {/* Analyze Button */}
              <button
                className="btn btn-lg w-100 text-white fw-semibold py-3"
                onClick={analyze}
                disabled={loading}
                style={{
                  background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  border: "none",
                  transition: "all 0.3s ease",
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.target.style.transform = "translateY(-2px)";
                    e.target.style.boxShadow = "0 6px 20px rgba(102, 126, 234, 0.4)";
                  }
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = "translateY(0)";
                  e.target.style.boxShadow = "none";
                }}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Analyzing Your Resume...
                  </>
                ) : (
                  <>
                    <span className="me-2">🔍</span>
                    Analyze Match
                  </>
                )}
              </button>
            </div>

            {/* Right Column - Results Section */}
            <div className="col-lg-6">
              {!result && !loading && (
                <div className="card border-0 shadow-sm h-100 d-flex align-items-center justify-content-center">
                  <div className="card-body text-center p-5">
                    <div className="mb-4">
                      <span className="display-1">📊</span>
                    </div>
                    <h4 className="fw-bold mb-3">Ready to Analyze</h4>
                    <p className="text-muted mb-4">
                      Upload your resume and paste a job description to get
                      started with AI-powered matching analysis
                    </p>
                    <div className="text-start bg-light p-4 rounded">
                      <h6 className="fw-bold mb-3">What you'll get:</h6>
                      <ul className="mb-0">
                        <li className="mb-2">
                          <strong>Match Percentage</strong> - Overall compatibility score
                        </li>
                        <li className="mb-2">
                          <strong>Matching Keywords</strong> - Skills you already have
                        </li>
                        <li className="mb-2">
                          <strong>Missing Keywords</strong> - Skills to add or highlight
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {loading && (
                <div className="card border-0 shadow-sm h-100 d-flex align-items-center justify-content-center">
                  <div className="card-body text-center p-5">
                    <div className="spinner-border text-primary mb-4" style={{ width: "4rem", height: "4rem" }}>
                      <span className="visually-hidden">Loading...</span>
                    </div>
                    <h4 className="fw-bold mb-2">Analyzing Your Resume</h4>
                    <p className="text-muted">
                      Our AI is comparing your resume with the job description...
                    </p>
                  </div>
                </div>
              )}

              {result && !loading && (
                <div className="animate-fade-in">
                  {/* Match Score Card */}
                  <div className="card border-0 shadow-sm mb-4">
                    <div className="card-body p-4 text-center">
                      <h5 className="fw-bold mb-3">Match Score</h5>
                      
                      {/* Circular Progress */}
                      <div className="position-relative d-inline-block mb-3">
                        <svg width="200" height="200" viewBox="0 0 200 200">
                          {/* Background circle */}
                          <circle
                            cx="100"
                            cy="100"
                            r="85"
                            fill="none"
                            stroke="#e5e7eb"
                            strokeWidth="15"
                          />
                          {/* Progress circle */}
                          <circle
                            cx="100"
                            cy="100"
                            r="85"
                            fill="none"
                            stroke={getMatchColor(result.match_percentage)}
                            strokeWidth="15"
                            strokeDasharray={`${
                              (result.match_percentage / 100) * 534
                            } 534`}
                            strokeDashoffset="0"
                            strokeLinecap="round"
                            transform="rotate(-90 100 100)"
                            style={{ transition: "stroke-dasharray 1s ease" }}
                          />
                        </svg>
                        <div
                          className="position-absolute top-50 start-50 translate-middle text-center"
                        >
                          <div
                            className="display-4 fw-bold"
                            style={{ color: getMatchColor(result.match_percentage) }}
                          >
                            {result.match_percentage}%
                          </div>
                          <small className="text-muted fw-semibold">
                            {getMatchLabel(result.match_percentage)}
                          </small>
                        </div>
                      </div>

                      <p className="text-muted mb-0">
                        Your resume matches {result.match_percentage}% of the job
                        requirements
                      </p>
                    </div>
                  </div>

                  {/* Matching Keywords Card */}
                  <div className="card border-0 shadow-sm mb-4">
                    <div className="card-header bg-success bg-opacity-10 border-0 py-3">
                      <div className="d-flex align-items-center">
                        <span className="fs-4 me-2">✅</span>
                        <div>
                          <h6 className="fw-bold mb-0 text-success">
                            Matching Keywords
                          </h6>
                          <small className="text-muted">
                            {result.matched_keywords.length} skills found in your resume
                          </small>
                        </div>
                      </div>
                    </div>
                    <div className="card-body p-4">
                      {result.matched_keywords.length > 0 ? (
                        <div className="d-flex flex-wrap gap-2">
                          {result.matched_keywords.map((keyword, index) => (
                            <span
                              key={index}
                              className="badge bg-success bg-opacity-10 text-success px-3 py-2 fw-normal"
                              style={{ fontSize: "0.9rem" }}
                            >
                              ✓ {keyword}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-muted mb-0">
                          No matching keywords found
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Missing Keywords Card */}
                  <div className="card border-0 shadow-sm mb-4">
                    <div className="card-header bg-warning bg-opacity-10 border-0 py-3">
                      <div className="d-flex align-items-center">
                        <span className="fs-4 me-2">⚠️</span>
                        <div>
                          <h6 className="fw-bold mb-0 text-warning">
                            Missing Keywords
                          </h6>
                          <small className="text-muted">
                            {result.missing_keywords.length} skills to add or highlight
                          </small>
                        </div>
                      </div>
                    </div>
                    <div className="card-body p-4">
                      {result.missing_keywords.length > 0 ? (
                        <>
                          <div className="d-flex flex-wrap gap-2 mb-3">
                            {result.missing_keywords.map((keyword, index) => (
                              <span
                                key={index}
                                className="badge bg-warning bg-opacity-10 text-warning px-3 py-2 fw-normal"
                                style={{ fontSize: "0.9rem" }}
                              >
                                ⚠ {keyword}
                              </span>
                            ))}
                          </div>
                          <div className="alert alert-info mb-0">
                            <small>
                              <strong>💡 Tip:</strong> Consider adding these skills to
                              your resume if you have experience with them, or
                              highlight relevant projects that demonstrate these
                              capabilities.
                            </small>
                          </div>
                        </>
                      ) : (
                        <div className="alert alert-success mb-0">
                          <strong>🎉 Excellent!</strong> Your resume covers all the
                          key requirements!
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="d-grid gap-2">
                    <button
                      className="btn btn-outline-primary"
                      onClick={() => {
                        setResult(null);
                        setResumeFile(null);
                        setJobDescription("");
                      }}
                    >
                      🔄 Analyze Another Job
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <Footer />

      {/* Custom Animations */}
      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fade-in {
          animation: fadeIn 0.6s ease-out;
        }

        .form-control:focus,
        .form-select:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 0.25rem rgba(102, 126, 234, 0.15);
        }

        .badge {
          border-radius: 8px;
          font-weight: 500;
        }
      `}</style>
    </>
  );
}

export default ResumeAnalyzer;