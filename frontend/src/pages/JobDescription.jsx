import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import axios from "axios";

function JobDescription() {
  const navigate = useNavigate();

  const [jobDescription, setJobDescription] = useState("");
  const [loading, setLoading] = useState(false);

  const handleGenerateInterview = async () => {
    if (!jobDescription.trim()) {
      alert("Please enter a job description.");
      return;
    }

    // ==================================================
    // GET USER SESSION
    // ==================================================

    const username = localStorage.getItem("username");
    const userId = localStorage.getItem("user_id");

    console.log("Username:", username);
    console.log("User ID:", userId);

    if (!username || !userId) {
      alert("User session not found. Please login again.");
      navigate("/");
      return;
    }

    setLoading(true);

    try {
      // ==================================================
      // GENERATE INTERVIEW
      // ==================================================

      const response = await axios.post(
        "http://127.0.0.1:5000/generate-interview",
        {
          username: username,
          user_id: Number(userId),
          job_description: jobDescription.trim(),
        }
      );

      console.log("Interview generation response:", response.data);

      if (!response.data.success) {
        alert(
          response.data.message ||
          "Interview generation failed."
        );

        setLoading(false);
        return;
      }

      // ==================================================
      // SAVE INTERVIEW DATA
      // ==================================================

      localStorage.setItem(
        "jobDescription",
        jobDescription.trim()
      );

      localStorage.setItem(
        "interviewQuestions",
        JSON.stringify(response.data.questions)
      );

      localStorage.setItem(
        "session_id",
        response.data.session_id
      );

      setLoading(false);

      alert(
        "AI generated your 10 interview questions successfully!"
      );

      navigate("/interview");

    } catch (error) {
      console.error(
        "Interview generation error:",
        error
      );

      setLoading(false);

      if (error.response) {
        alert(
          error.response.data?.message ||
          error.response.data?.error ||
          "Interview generation failed."
        );
      } else {
        alert(
          "Could not connect to the backend. Make sure Flask is running."
        );
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-blue-950 text-white">

      <Navbar />

      <div className="flex justify-center items-center pt-32 px-6 pb-20">

        <div className="bg-white/10 backdrop-blur-lg p-10 rounded-3xl w-full max-w-4xl border border-white/10 shadow-2xl">

          <h1 className="text-4xl font-bold text-center mb-4">
            Job Description
          </h1>

          <p className="text-gray-300 text-center mb-10">
            Enter the job description and IntervueX AI
            will generate a personalized 10-question interview.
          </p>

          <label className="block text-xl font-semibold mb-3 text-blue-400">
            Job Description
          </label>

          <textarea
            value={jobDescription}
            onChange={(e) =>
              setJobDescription(e.target.value)
            }
            placeholder="Paste the complete job description here..."
            rows={14}
            className="w-full p-5 rounded-2xl text-black text-lg outline-none resize-none"
          />

          <div className="mt-4 text-gray-400 text-sm">
            {jobDescription.length} characters
          </div>

          {loading && (
            <div className="mt-8 bg-yellow-500/20 border border-yellow-500 p-6 rounded-2xl text-center">

              <h2 className="text-2xl font-bold text-yellow-300">
                🤖 AI is generating your interview...
              </h2>

              <p className="text-gray-300 mt-3">
                Creating exactly 10 technical,
                practical, scenario-based and behavioral
                questions.
              </p>

            </div>
          )}

          <button
            onClick={handleGenerateInterview}
            disabled={loading}
            className="w-full mt-8 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-600 py-4 rounded-2xl text-xl font-semibold transition"
          >
            {loading
              ? "Generating Interview..."
              : "Generate 10 Interview Questions"}
          </button>

          <div className="mt-8 bg-white/5 p-6 rounded-2xl">

            <h2 className="text-xl font-bold text-green-400 mb-3">
              What AI will generate
            </h2>

            <ul className="text-gray-300 space-y-2">

              <li>✓ Exactly 10 questions</li>
              <li>✓ Job-specific technical questions</li>
              <li>✓ Practical problem-solving questions</li>
              <li>✓ Scenario-based questions</li>
              <li>✓ Behavioral questions</li>
              <li>✓ Different difficulty levels</li>

            </ul>

          </div>

        </div>

      </div>

    </div>
  );
}

export default JobDescription;