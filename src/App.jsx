
import { useEffect, useState } from "react";
import { GoogleGenAI } from "@google/genai";
import "./App.css";

function App() {
  // Gemini AI
  const ai = new GoogleGenAI({
    apiKey: import.meta.env.VITE_GEMINI_API_KEY,
  });

  // LocalStorage se jobs load karo
  const [jobs, setJobs] = useState(() => {
    const savedJobs = localStorage.getItem("jobs");

    return savedJobs ? JSON.parse(savedJobs) : [];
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

  // Jobs ko LocalStorage mein save karo
  useEffect(() => {
    localStorage.setItem("jobs", JSON.stringify(jobs));
  }, [jobs]);

  // Input change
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

    setJobs([...jobs, newJob]);

    setFormData({
      company: "",
      position: "",
      status: "Applied",
      date: "",
      description: "",
    });

    setShowForm(false);
  };

  // Update status
  const updateStatus = (id, newStatus) => {
    setJobs(
      jobs.map((job) =>
        job.id === id
          ? { ...job, status: newStatus }
          : job
      )
    );
  };

  // Delete job
  const deleteJob = (id) => {
    setJobs(
      jobs.filter((job) => job.id !== id)
    );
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

Do not use markdown.
Do not use code fences.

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

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
    });

    const text = response.text
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const result = JSON.parse(text);

    setAiResult(result);

  } catch (error) {
    console.error("Gemini API Error:", error);

    alert(
      "AI analysis failed. Please try again."
    );
  } finally {
    setAiLoading(false);
  }
};
  return (
    <div className="app">

      {/* Navbar */}
      <nav className="navbar">
        <h1> AI Job Tracker</h1>

        <button
          className="add-btn"
          onClick={() => setShowForm(true)}
        >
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
            <h3>
              {
                jobs.filter(
                  (job) => job.status === "Interview"
                ).length
              }
            </h3>
            <p>Interviews</p>
          </div>

          <div className="card">
            <h3>
              {
                jobs.filter(
                  (job) => job.status === "Selected"
                ).length
              }
            </h3>
            <p>Selected</p>
          </div>

          <div className="card">
            <h3>
              {
                jobs.filter(
                  (job) => job.status === "Rejected"
                ).length
              }
            </h3>
            <p>Rejected</p>
          </div>

        </div>

        {/* Add Job Form */}
        {showForm && (
          <form
            className="job-form"
            onSubmit={handleSubmit}
          >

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
              {aiLoading
                ? "🤖 Analyzing..."
                : "🤖 Analyze with AI"}
            </button>

           {aiResult && (
  <div className="ai-result">

    <h2>AI Job Analysis</h2>

    {/* Skills */}
    <div className="ai-card">
      <h3> Required Skills</h3>

      <div className="skill-list">
        {aiResult.skills.map((skill, index) => (
          <span key={index}>
            {skill}
          </span>
        ))}
      </div>
    </div>

    {/* Keywords */}
    <div className="ai-card">
      <h3>Important Keywords</h3>

      <div className="skill-list">
        {aiResult.keywords.map((keyword, index) => (
          <span key={index}>
            {keyword}
          </span>
        ))}
      </div>
    </div>

    {/* Experience */}
    <div className="ai-card">
      <h3>Experience Level</h3>

      <p>{aiResult.experienceLevel}</p>
    </div>

    {/* Interview Questions */}
    <div className="ai-card">
      <h3>💬 Interview Questions</h3>

      <ol>
        {aiResult.interviewQuestions.map(
          (question, index) => (
            <li key={index}>
              {question}
            </li>
          )
        )}
      </ol>
    </div>

    {/* Roadmap */}
    <div className="ai-card">
      <h3> Preparation Roadmap</h3>

      <ol>
        {aiResult.roadmap.map(
          (step, index) => (
            <li key={index}>
              {step}
            </li>
          )
        )}
      </ol>
    </div>

  </div>
)}

            <div className="form-buttons">

              <button type="submit">
                Save Job
              </button>

              <button
                type="button"
                className="cancel-btn"
                onClick={() => setShowForm(false)}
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
              No jobs added yet.
              Click "+ Add Job" to get started.
            </p>

          ) : (

            jobs.map((job) => (

              <div
                className="job-card"
                key={job.id}
              >

                <div className="job-info">

                  <h3>{job.position}</h3>

                  <p>{job.company}</p>

                  <small>
                    Applied on: {job.date}
                  </small>

                </div>

                <div className="job-actions">

                  {/* Status */}
                  <select
                    className="status-select"
                    value={job.status}
                    onChange={(e) =>
                      updateStatus(
                        job.id,
                        e.target.value
                      )
                    }
                  >

                    <option value="Applied">
                      Applied
                    </option>

                    <option value="Interview">
                      Interview
                    </option>

                    <option value="Selected">
                      Selected
                    </option>

                    <option value="Rejected">
                      Rejected
                    </option>

                  </select>

                  {/* Delete */}
                  <button
                    className="delete"
                    onClick={() =>
                      deleteJob(job.id)
                    }
                  >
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