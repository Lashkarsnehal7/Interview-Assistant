import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Navbar from "../components/Navbar";

function ResumeUpload() {
  const navigate = useNavigate();

  const username =
    localStorage.getItem("username");

  const [file, setFile] =
    useState(null);

  const [loading, setLoading] =
    useState(false);

  /*
   * Upload resume.
   */

  const handleUpload = async () => {
    if (!file) {
      alert(
        "Please select a PDF resume."
      );

      return;
    }

    if (file.type !== "application/pdf") {
      alert(
        "Only PDF files are supported."
      );

      return;
    }

    try {
      setLoading(true);

      const formData =
        new FormData();

      formData.append(
        "resume",
        file
      );

      const response =
        await axios.post(
          "http://127.0.0.1:5000/upload",
          formData,
          {
            headers: {
              "Content-Type":
                "multipart/form-data"
            }
          }
        );

      /*
       * Save resume analysis.
       */

      localStorage.setItem(
        "resumeSummary",
        response.data.summary
      );

      alert(
        "Resume analyzed successfully!"
      );

      navigate("/summary");

    } catch (error) {
      console.error(
        "Resume Upload Error:",
        error
      );

      if (error.response) {
        console.error(
          "Backend Response:",
          error.response.data
        );
      }

      alert(
        "Upload failed. Make sure your Flask backend and AI API are working."
      );
    } finally {
      setLoading(false);
    }
  };

  /*
   * Not logged in.
   */

  if (!username) {
    navigate("/");
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-blue-950 text-white">

      <Navbar />

      <div className="flex justify-center items-center pt-32 px-6 pb-16">

        <div className="bg-white/10 backdrop-blur-lg p-10 rounded-3xl w-full max-w-2xl border border-white/10 shadow-2xl">

          <h1 className="text-4xl font-bold text-center mb-8">
            Upload Resume
          </h1>

          <p className="text-center text-gray-300 mb-8">
            Upload your PDF resume and let IntervueX AI
            analyze your profile.
          </p>

          {/* File Input */}

          <input
            type="file"
            accept=".pdf,application/pdf"
            onChange={(event) =>
              setFile(
                event.target.files?.[0] ||
                  null
              )
            }
            disabled={loading}
            className="w-full bg-white text-black p-4 rounded-2xl cursor-pointer"
          />

          {/* Selected File */}

          {file && (
            <div className="mt-4 bg-white/10 p-4 rounded-xl">

              <p className="text-gray-300">
                Selected file:
              </p>

              <p className="text-blue-400 font-semibold mt-1">
                {file.name}
              </p>

            </div>
          )}

          {/* Upload Button */}

          <button
            onClick={handleUpload}
            disabled={loading}
            className="w-full mt-6 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-600 py-4 rounded-2xl text-lg font-semibold transition"
          >
            {loading
              ? "Analyzing Resume..."
              : "Generate Resume Analysis"}
          </button>

          {/* Loading */}

          {loading && (
            <div className="mt-8 bg-white/10 backdrop-blur-lg p-6 rounded-2xl border border-white/10 text-center">

              <h2 className="text-2xl font-bold text-blue-400">
                🤖 AI is Reading Your CV...
              </h2>

              <p className="text-gray-300 mt-3">
                Please hold on while IntervueX AI analyzes
                your resume and prepares your profile.
              </p>

            </div>
          )}

        </div>

      </div>

    </div>
  );
}

export default ResumeUpload;