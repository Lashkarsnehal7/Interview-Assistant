import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useEffect, useState } from "react";

function Summary() {
  const navigate = useNavigate();

  const username =
    localStorage.getItem("username");

  const [summary, setSummary] =
    useState("");

  useEffect(() => {
    if (!username) {
      navigate("/");
      return;
    }

    const storedSummary =
      localStorage.getItem(
        "resumeSummary"
      );

    if (storedSummary) {
      setSummary(storedSummary);
    }
  }, [username, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-blue-950 text-white">

      <Navbar />

      <div className="flex justify-center items-center pt-32 px-6 pb-16">

        <div className="bg-white/10 backdrop-blur-lg p-10 rounded-3xl w-full max-w-5xl border border-white/10 shadow-2xl">

          {/* Heading */}

          <h1 className="text-5xl font-bold text-center mb-8">
            Resume Analysis
          </h1>

          <p className="text-center text-gray-300 mb-10">
            AI-generated analysis of your uploaded resume.
          </p>

          {/* Summary */}

          <div className="bg-white/10 p-8 rounded-2xl border border-white/10">

            <h2 className="text-3xl font-bold text-blue-400 mb-5">
              AI Resume Analysis
            </h2>

            {summary ? (
              <p className="text-lg text-gray-200 leading-9 whitespace-pre-wrap">
                {summary}
              </p>
            ) : (
              <div>

                <p className="text-gray-400 text-lg">
                  No resume analysis is available yet.
                </p>

                <Link
                  to="/upload"
                  className="inline-block mt-5 bg-blue-500 hover:bg-blue-600 px-7 py-3 rounded-xl transition"
                >
                  Upload Resume
                </Link>

              </div>
            )}

          </div>

          {/* Skills / Areas */}

          {summary && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">

              <div className="bg-blue-500/20 p-6 rounded-2xl text-center border border-blue-400/20">

                <h2 className="text-2xl font-bold">
                  Resume
                </h2>

                <p className="text-gray-300 mt-2">
                  AI Analyzed
                </p>

              </div>

              <div className="bg-green-500/20 p-6 rounded-2xl text-center border border-green-400/20">

                <h2 className="text-2xl font-bold">
                  Profile
                </h2>

                <p className="text-gray-300 mt-2">
                  Personalized
                </p>

              </div>

              <div className="bg-pink-500/20 p-6 rounded-2xl text-center border border-pink-400/20">

                <h2 className="text-2xl font-bold">
                  Interview
                </h2>

                <p className="text-gray-300 mt-2">
                  Ready
                </p>

              </div>

            </div>
          )}

          {/* Start Interview */}

          <div className="flex justify-center mt-10">

            <Link
              to="/interview"
              className="bg-blue-500 hover:bg-blue-600 px-10 py-4 rounded-2xl text-xl font-semibold transition"
            >
              Start AI Interview
            </Link>

          </div>

        </div>

      </div>

    </div>
  );
}

export default Summary;