import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";
import API from "../services/api";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Dashboard() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    fetchJobs();
    checkReminders();
  }, []);

  const fetchJobs = async () => {
    try {
      const res = await API.get("/jobs/");
      setJobs(res.data);
    } catch (error) {
      console.error("Error fetching jobs:", error);
    }
  };

  const checkReminders = async () => {
    try {
      await API.get("/jobs/check-reminders");
    } catch (error) {
      console.error("Reminder check failed:", error);
    }
  };

  // =========================
  // ANALYTICS CALCULATIONS
  // =========================
  const total = jobs.length;
  const interviews = jobs.filter(j => j.status === "Interview").length;
  const offers = jobs.filter(j => j.status === "Offer").length;
  const rejected = jobs.filter(j => j.status === "Rejected").length;
  const applied = jobs.filter(j => j.status === "Applied").length;

  const statusData = [
    { name: "Applied", value: applied },
    { name: "Interview", value: interviews },
    { name: "Offer", value: offers },
    { name: "Rejected", value: rejected },
  ];

  const COLORS = ["#0d6efd", "#ffc107", "#198754", "#dc3545"];

  // Monthly applications
  const monthlyData = {};
  jobs.forEach(job => {
    if (job.applied_date) {
      const month = new Date(job.applied_date).toLocaleString("default", {
        month: "short",
      });
      monthlyData[month] = (monthlyData[month] || 0) + 1;
    }
  });

  const monthlyChartData = Object.keys(monthlyData).map(key => ({
    month: key,
    applications: monthlyData[key],
  }));

  return (
    <>
      <Navbar />

      <div className="container py-5">

        {/* HEADER */}
        <div className="text-center mb-4">
          <h2>📊 Dashboard Analytics</h2>
          <p className="text-muted">Track your job application performance</p>

          <button
            className="btn btn-success mt-3 px-4"
            onClick={() => navigate("/add-job")}
          >
            ➕ Add New Job
          </button>
        </div>

        {/* STATS CARDS */}
        <div className="row text-center mb-5">
          <div className="col-md-3">
            <div className="card shadow-sm p-3">
              <h4>{total}</h4>
              <p>Total Applications</p>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card shadow-sm p-3">
              <h4>{interviews}</h4>
              <p>Interviews</p>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card shadow-sm p-3">
              <h4>{offers}</h4>
              <p>Offers</p>
            </div>
          </div>
          <div className="col-md-3">
            <div className="card shadow-sm p-3">
              <h4>{rejected}</h4>
              <p>Rejected</p>
            </div>
          </div>
        </div>

        <div className="row">

          {/* PIE CHART */}
          <div className="col-md-6">
            <div className="card shadow-sm p-4">
              <h5 className="text-center mb-3">Applications by Status</h5>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="value"
                    nameKey="name"
                    outerRadius={100}
                    label
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={index} fill={COLORS[index]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* BAR CHART */}
          <div className="col-md-6">
            <div className="card shadow-sm p-4">
              <h5 className="text-center mb-3">Monthly Applications</h5>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="applications" fill="#0d6efd" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

        </div>

        {/* NAVIGATION BUTTONS */}
        <div className="text-center mt-5">
          <button
            className="btn btn-primary me-3"
            onClick={() => navigate("/applied")}
          >
            View Applied Jobs
          </button>

          <button
            className="btn btn-warning"
            onClick={() => navigate("/wishlist")}
          >
            View Wishlist
          </button>
        </div>

      </div>

      <Footer />
    </>
  );
}

export default Dashboard;
