import { useEffect, useState } from "react";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Profile() {
  const [profile, setProfile] = useState({});
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState("");
  const [experience, setExperience] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await API.get("/profile/");
      setProfile(res.data);
      setBio(res.data.bio || "");
      setSkills(res.data.skills || "");
      setExperience(res.data.experience || "");
    } catch (err) {
      setError("Failed to load profile");
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async () => {
    setError("");
    setSuccess("");
    setUpdating(true);

    try {
      await API.put("/profile/", {
        bio,
        skills,
        experience,
      });
      setSuccess("Profile updated successfully!");
      fetchProfile();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to update profile. Please try again.");
    } finally {
      setUpdating(false);
    }
  };

  const uploadResume = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== "application/pdf") {
      setError("Please upload a PDF file");
      return;
    }

    setError("");
    setSuccess("");
    setUploadingResume(true);

    try {
      const formData = new FormData();
      formData.append("resume", file);

      await API.post("/profile/upload_resume", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSuccess("Resume uploaded successfully!");
      fetchProfile();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to upload resume. Please try again.");
    } finally {
      setUploadingResume(false);
      e.target.value = "";
    }
  };

  const uploadPhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file");
      return;
    }

    setError("");
    setSuccess("");
    setUploadingPhoto(true);

    try {
      const formData = new FormData();
      formData.append("photo", file);

      await API.post("/profile/upload_photo", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSuccess("Photo updated successfully!");
      fetchProfile();
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to upload photo. Please try again.");
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
          <div className="text-center">
            <div className="spinner-border text-primary mb-3" style={{ width: "3rem", height: "3rem" }}>
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="text-muted">Loading your profile...</p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="min-vh-100 bg-light py-5">
        <div className="container">
          {/* Page Header */}
          <div className="text-center mb-5">
            <div className="mb-3">
              <span className="display-3" style={{ filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.1))" }}>
                👤
              </span>
            </div>
            <h1 className="fw-bold mb-2" style={{ color: "#0f2027" }}>
              My Profile
            </h1>
            <p className="text-muted fs-5">
              Manage your personal information and career details
            </p>
          </div>

          <div className="row g-4">
            {/* Left Column - Profile Photo & Quick Info */}
            <div className="col-lg-4">
              <div className="card border-0 shadow-sm sticky-top" style={{ top: "100px" }}>
                <div className="card-body p-4 text-center">
                  {/* Profile Photo */}
                  <div className="position-relative d-inline-block mb-4">
                    <img
                      src={
                        profile.photo_path
                          ? `http://localhost:5000/${profile.photo_path}`
                          : "https://via.placeholder.com/150/667eea/ffffff?text=Photo"
                      }
                      alt="Profile"
                      className="rounded-circle shadow"
                      style={{
                        width: "150px",
                        height: "150px",
                        objectFit: "cover",
                        border: "4px solid #fff",
                        boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                      }}
                    />
                    <div
                      className="position-absolute bottom-0 end-0 bg-primary rounded-circle p-2"
                      style={{
                        width: "40px",
                        height: "40px",
                        cursor: "pointer",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
                      }}
                      title="Change photo"
                    >
                      <label htmlFor="photoUpload" style={{ cursor: "pointer", margin: 0 }}>
                        <span className="text-white">📷</span>
                      </label>
                      <input
                        id="photoUpload"
                        type="file"
                        className="d-none"
                        accept="image/*"
                        onChange={uploadPhoto}
                        disabled={uploadingPhoto}
                      />
                    </div>
                  </div>

                  {uploadingPhoto && (
                    <div className="mb-3">
                      <div className="spinner-border spinner-border-sm text-primary" role="status">
                        <span className="visually-hidden">Uploading...</span>
                      </div>
                      <small className="d-block text-muted mt-2">Uploading photo...</small>
                    </div>
                  )}

                  {/* Name & Email */}
                  <h4 className="fw-bold mb-1">{profile.name || "User Name"}</h4>
                  <p className="text-muted mb-4">
                    <small>
                      <span className="me-1">📧</span>
                      {profile.email || "email@example.com"}
                    </small>
                  </p>

                  <hr className="my-4" />

                  {/* Quick Stats */}
                  <div className="text-start">
                    <h6 className="fw-bold mb-3">Profile Completion</h6>
                    <div className="progress mb-2" style={{ height: "8px" }}>
                      <div
                        className="progress-bar"
                        role="progressbar"
                        style={{
                          width: `${
                            [bio, skills, experience, profile.photo_path].filter(Boolean).length * 25
                          }%`,
                          background: "linear-gradient(90deg, #667eea 0%, #764ba2 100%)",
                        }}
                      ></div>
                    </div>
                    <small className="text-muted">
                      {[bio, skills, experience, profile.photo_path].filter(Boolean).length} of 4 fields completed
                    </small>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Profile Details */}
            <div className="col-lg-8">
              {/* Alerts */}
              {error && (
                <div className="alert alert-danger alert-dismissible fade show d-flex align-items-center mb-4">
                  <span className="me-2 fs-5">⚠️</span>
                  <div className="flex-grow-1">{error}</div>
                  <button type="button" className="btn-close" onClick={() => setError("")}></button>
                </div>
              )}

              {success && (
                <div className="alert alert-success alert-dismissible fade show d-flex align-items-center mb-4">
                  <span className="me-2 fs-5">✓</span>
                  <div className="flex-grow-1">{success}</div>
                  <button type="button" className="btn-close" onClick={() => setSuccess("")}></button>
                </div>
              )}

              {/* Personal Information Card */}
              <div className="card border-0 shadow-sm mb-4">
                <div
                  className="card-header bg-white border-0 py-3"
                  style={{
                    background: "linear-gradient(to right, rgba(102, 126, 234, 0.05), rgba(118, 75, 162, 0.05))",
                  }}
                >
                  <div className="d-flex align-items-center">
                    <div
                      className="rounded-circle bg-primary bg-opacity-10 p-2 me-3"
                      style={{ width: "40px", height: "40px" }}
                    >
                      <span className="fs-5">ℹ️</span>
                    </div>
                    <div>
                      <h5 className="fw-bold mb-0">Personal Information</h5>
                      <small className="text-muted">Basic details about you</small>
                    </div>
                  </div>
                </div>

                <div className="card-body p-4">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label htmlFor="name" className="form-label fw-semibold">
                        Full Name
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0">👤</span>
                        <input
                          id="name"
                          type="text"
                          className="form-control border-start-0 ps-0 bg-light"
                          value={profile.name || ""}
                          disabled
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="email" className="form-label fw-semibold">
                        Email Address
                      </label>
                      <div className="input-group">
                        <span className="input-group-text bg-light border-end-0">📧</span>
                        <input
                          id="email"
                          type="email"
                          className="form-control border-start-0 ps-0 bg-light"
                          value={profile.email || ""}
                          disabled
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Professional Details Card */}
              <div className="card border-0 shadow-sm mb-4">
                <div
                  className="card-header bg-white border-0 py-3"
                  style={{
                    background: "linear-gradient(to right, rgba(102, 126, 234, 0.05), rgba(118, 75, 162, 0.05))",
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
                      <h5 className="fw-bold mb-0">Professional Details</h5>
                      <small className="text-muted">Your career information</small>
                    </div>
                  </div>
                </div>

                <div className="card-body p-4">
                  <div className="mb-4">
                    <label htmlFor="bio" className="form-label fw-semibold">
                      Professional Bio
                    </label>
                    <textarea
                      id="bio"
                      className="form-control"
                      rows="4"
                      placeholder="Tell us about yourself, your career goals, and what makes you unique..."
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      style={{ resize: "none" }}
                    />
                    <small className="text-muted">
                      {bio.length}/500 characters
                    </small>
                  </div>

                  <div className="mb-4">
                    <label htmlFor="skills" className="form-label fw-semibold">
                      Skills & Technologies
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">🛠️</span>
                      <input
                        id="skills"
                        type="text"
                        className="form-control border-start-0 ps-0"
                        placeholder="e.g., React, Python, Node.js, SQL, AWS"
                        value={skills}
                        onChange={(e) => setSkills(e.target.value)}
                      />
                    </div>
                    <small className="text-muted">Separate skills with commas</small>
                  </div>

                  <div className="mb-4">
                    <label htmlFor="experience" className="form-label fw-semibold">
                      Years of Experience
                    </label>
                    <div className="input-group">
                      <span className="input-group-text bg-light border-end-0">📊</span>
                      <input
                        id="experience"
                        type="text"
                        className="form-control border-start-0 ps-0"
                        placeholder="e.g., 3 years, 5+ years"
                        value={experience}
                        onChange={(e) => setExperience(e.target.value)}
                      />
                    </div>
                  </div>

                  <button
                    className="btn btn-lg w-100 text-white fw-semibold py-3"
                    onClick={updateProfile}
                    disabled={updating}
                    style={{
                      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      border: "none",
                      transition: "all 0.3s ease",
                    }}
                    onMouseEnter={(e) => {
                      if (!updating) {
                        e.target.style.transform = "translateY(-2px)";
                        e.target.style.boxShadow = "0 6px 20px rgba(102, 126, 234, 0.4)";
                      }
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.transform = "translateY(0)";
                      e.target.style.boxShadow = "none";
                    }}
                  >
                    {updating ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Updating Profile...
                      </>
                    ) : (
                      <>
                        <span className="me-2">💾</span>
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Resume Upload Card */}
              <div className="card border-0 shadow-sm">
                <div
                  className="card-header bg-white border-0 py-3"
                  style={{
                    background: "linear-gradient(to right, rgba(102, 126, 234, 0.05), rgba(118, 75, 162, 0.05))",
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
                      <h5 className="fw-bold mb-0">Resume</h5>
                      <small className="text-muted">Upload your latest resume (PDF only)</small>
                    </div>
                  </div>
                </div>

                <div className="card-body p-4">
                  {profile.resume_path && (
                    <div className="alert alert-info d-flex align-items-center mb-3">
                      <span className="me-2 fs-5">📎</span>
                      <div className="flex-grow-1">
                        <strong>Current Resume:</strong>{" "}
                        <a
                          href={`http://localhost:5000/${profile.resume_path}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-decoration-none"
                        >
                          View Resume
                        </a>
                      </div>
                    </div>
                  )}

                  <div className="mb-3">
                    <label htmlFor="resumeUpload" className="form-label fw-semibold">
                      Upload New Resume
                    </label>
                    <input
                      id="resumeUpload"
                      type="file"
                      className="form-control"
                      accept=".pdf"
                      onChange={uploadResume}
                      disabled={uploadingResume}
                    />
                    <small className="text-muted">
                      Maximum file size: 5MB | Accepted format: PDF
                    </small>
                  </div>

                  {uploadingResume && (
                    <div className="text-center py-3">
                      <div className="spinner-border text-primary mb-2"></div>
                      <p className="text-muted mb-0">Uploading resume...</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />

      {/* Custom Styles */}
      <style jsx>{`
        .form-control:focus,
        .form-select:focus {
          border-color: #667eea;
          box-shadow: 0 0 0 0.25rem rgba(102, 126, 234, 0.15);
        }

        .input-group-text {
          font-size: 1.1rem;
        }

        textarea.form-control {
          min-height: 100px;
        }
      `}</style>
    </>
  );
}

export default Profile;