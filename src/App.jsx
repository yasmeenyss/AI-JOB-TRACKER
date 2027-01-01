
import { useEffect, useState } from "react";

import "./App.css";

function App() {
  // Load jobs from LocalStorage
  const [jobs, setJobs] = useState(() => {
    try {
      const savedJobs = localStorage.getItem("jobs");
      return savedJobs ? JSON.parse(savedJobs) : [];
    } catch {
      return [];
    }
  });

  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    company: "",
    position: "",
    status: "Applied",
    date: "",
    description: "",
  });

  // AI states
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);

  // Save jobs
  useEffect(() => {
    localStorage.setItem("jobs", JSON.stringify(jobs));
  }, [jobs]);

  // Handle input changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // Add new job
  const handleSubmit = (e) => {
    e.preventDefault();

    const newJob = {
      id: Date.now(),
      ...formData,
    };

    setJobs((previousJobs) => [...previousJobs, newJob]);

    setFormData({
      company: "",
      position: "",
      status: "Applied",
      date: "",
      description: "",
    });

    setAiResult(null);
    setShowForm(false);
  };

  // Update job status
  const updateStatus = (id, newStatus) => {
    setJobs((previousJobs) =>
      previousJobs.map((job) =>
        job.id === id ? { ...job, status: newStatus } : job,
      ),
    );
  };

  // Delete job
  const deleteJob = (id) => {
    setJobs((previousJobs) => previousJobs.filter((job) => job.id !== id));
  };

  // AI JOB ANALYSIS
  const analyzeJob = async () => {
    if (!formData.description.trim()) {
      alert("Please paste a job description first.");
      return;
    }

    try {
      setAiLoading(true);
      setAiResult(null);

      const prompt = `
Analyze this job description and return ONLY valid JSON.

Do not use markdown or code fences.

Use exactly this structure:

{
  "skills": [],
  "keywords": [],
  "experienceLevel": "",
  "interviewQuestions": [],
  "roadmap": []
}

Job Description:
${formData.description}
`;

      // Send request to our backend
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ prompt }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "AI analysis failed");
      }

      // Read AI response
      const text = data.result
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      const result = JSON.parse(text);

      setAiResult(result);
    } catch (error) {
      console.error("AI Analysis Error:", error);
      alert(error.message || "AI analysis failed. Please try again.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="app">

      {/* Navbar */}
      <nav className="navbar">
        <h1>AI Job Tracker</h1>

        <button className="add-btn" onClick={() => setShowForm(true)}>
          + Add Job
        </button>
      </nav>

      {/* Main */}
      <main className="container">

        <h2>Job Dashboard</h2>

        {/* Statistics */}
        <div className="stats">

          <div className="card">
            <h3>{jobs.length}</h3>
            <p>Total Applications</p>
          </div>

          <div className="card">
            <h3>{jobs.filter((job) => job.status === "Interview").length}</h3>
            <p>Interviews</p>
          </div>

          <div className="card">
            <h3>{jobs.filter((job) => job.status === "Selected").length}</h3>
            <p>Selected</p>
          </div>

          <div className="card">
            <h3>{jobs.filter((job) => job.status === "Rejected").length}</h3>
            <p>Rejected</p>
          </div>

        </div>

        {/* Add Job Form */}
        {showForm && (
          <form className="job-form" onSubmit={handleSubmit}>
            <h2>Add New Job</h2>

            <input
              type="text"
              name="company"
              placeholder="Company Name"
              value={formData.company}
              onChange={handleChange}
              required
            />

            <input
              type="text"
              name="position"
              placeholder="Job Position"
              value={formData.position}
              onChange={handleChange}
              required
            />

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="Applied">Applied</option>
              <option value="Interview">Interview</option>
              <option value="Selected">Selected</option>
              <option value="Rejected">Rejected</option>
            </select>

            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />

            <textarea
              name="description"
              placeholder="Paste Job Description..."
              value={formData.description}
              onChange={handleChange}
              rows="8"
            />

            {/* AI Analyze Button */}
            <button
              type="button"
              className="ai-btn"
              onClick={analyzeJob}
              disabled={aiLoading}
            >
              {aiLoading ? "🤖 Analyzing..." : "🤖 Analyze with AI"}
            </button>

            {/* AI Result */}
            {aiResult && (
              <div className="ai-result">
                <h2>AI Job Analysis</h2>

                <div className="ai-card">
                  <h3>Required Skills</h3>

                  <div className="skill-list">
                    {aiResult.skills.map((skill, index) => (
                      <span key={index}>{skill}</span>
                    ))}
                  </div>
                </div>

                <div className="ai-card">
                  <h3>Important Keywords</h3>

                  <div className="skill-list">
                    {aiResult.keywords.map((keyword, index) => (
                      <span key={index}>{keyword}</span>
                    ))}
                  </div>
                </div>

                <div className="ai-card">
                  <h3>Experience Level</h3>
                  <p>{aiResult.experienceLevel}</p>
                </div>

                <div className="ai-card">
                  <h3>💬 Interview Questions</h3>

                  <ol>
                    {aiResult.interviewQuestions.map((question, index) => (
                      <li key={index}>{question}</li>
                    ))}
                  </ol>
                </div>

                <div className="ai-card">
                  <h3>Preparation Roadmap</h3>

                  <ol>
                    {aiResult.roadmap.map((step, index) => (
                      <li key={index}>{step}</li>
                    ))}
                  </ol>
                </div>
              </div>
            )}

            {/* Form Buttons */}
            <div className="form-buttons">
              <button type="submit">Save Job</button>

              <button
                type="button"
                className="cancel-btn"
                onClick={() => {
                  setShowForm(false);
                  setAiResult(null);
                }}
              >
                Cancel
              </button>

            </div>

          </form>
        )}

        {/* Job List */}
        <section className="job-list">

          <h2>Your Applications</h2>

          {jobs.length === 0 ? (

            <p className="empty">
              No jobs added yet. Click "+ Add Job" to get started.
            </p>

          ) : (

            jobs.map((job) => (
              <div className="job-card" key={job.id}>
                <div className="job-info">

                  <h3>{job.position}</h3>

                  <p>{job.company}</p>
                  <small>Applied on: {job.date}</small>
                </div>

                <div className="job-actions">

                  {/* Status */}
                  <select
                    className="status-select"
                    value={job.status}
                    onChange={(e) => updateStatus(job.id, e.target.value)}
                  >
                    <option value="Applied">Applied</option>
                    <option value="Interview">Interview</option>
                    <option value="Selected">Selected</option>
                    <option value="Rejected">Rejected</option>
                  </select>

                  {/* Delete */}
                  <button className="delete" onClick={() => deleteJob(job.id)}>
                    Delete
                  </button>

                </div>

              </div>

            ))
          )}

        </section>

      </main>

    </div>
  );
}

export default App;
