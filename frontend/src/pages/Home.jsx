import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import { useEffect } from "react";

function Home() {
  const username = localStorage.getItem("username") || "User";
  const navigate = useNavigate();

  useEffect(() => {
    const user = localStorage.getItem("username");

    if (!user) {
      navigate("/");
    }
  }, [navigate]);

  return (
    <div className="min-h-screen pt-24 bg-gradient-to-br from-black via-gray-900 to-blue-950 text-white overflow-hidden">

      <Navbar />

      {/* Hero Section */}

      <div className="flex flex-col items-center justify-center text-center mt-20 px-6">

        <h2 className="text-2xl text-gray-300 mb-4">
          Hello {username} 👋
        </h2>

        <h1 className="text-6xl font-extrabold leading-tight max-w-5xl">
          Welcome to
          <span className="text-blue-400">
            {" "}IntervueX AI
          </span>
        </h1>

        {/* Candidate Profile */}

        <div className="bg-white/10 backdrop-blur-lg p-6 rounded-3xl border border-white/10 shadow-2xl mt-8 w-full max-w-md">

          <h3 className="text-2xl font-bold text-blue-400 mb-4">
            Candidate Profile
          </h3>

          <p className="text-gray-300">
            Username: {username}
          </p>

          <p className="text-gray-300 mt-2">
            Interview History:{" "}

            <Link
              to="/dashboard"
              className="text-blue-400 ml-2 hover:text-blue-300 hover:underline transition"
            >
              View on Dashboard
            </Link>

          </p>

          <p className="text-green-400 mt-2">
            Status: Ready for Interview
          </p>

        </div>

        {/* Description */}

        <p className="text-gray-300 text-xl mt-8 max-w-2xl leading-8">
          Practice real interviews using artificial intelligence,
          voice interaction, resume analysis and smart AI feedback.
        </p>

        {/* Main Buttons */}

        <div className="flex gap-6 mt-10">

          <Link
            to="/upload"
            className="bg-blue-500 hover:bg-blue-600 px-8 py-4 rounded-2xl text-lg font-semibold transition"
          >
            Upload Resume
          </Link>

          {/* Start with Job Description */}

          <Link
            to="/job-description"
            className="border border-gray-500 px-8 py-4 rounded-2xl hover:bg-gray-800 transition"
          >
            Start AI Interview
          </Link>

        </div>

      </div>

      {/* Features */}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 px-10 mt-28 pb-20">

        {/* Resume Analysis */}

        <div className="bg-white/10 backdrop-blur-lg p-8 rounded-3xl border border-white/10 shadow-2xl">

          <h2 className="text-2xl font-bold mb-4 text-blue-400">
            Resume Analysis
          </h2>

          <p className="text-gray-300 leading-7">
            Upload your resume and let AI analyze your
            professional background, skills, education and
            projects.
          </p>

        </div>

        {/* Voice Interview */}

        <div className="bg-white/10 backdrop-blur-lg p-8 rounded-3xl border border-white/10 shadow-2xl">

          <h2 className="text-2xl font-bold mb-4 text-green-400">
            Voice Interview
          </h2>

          <p className="text-gray-300 leading-7">
            Answer interview questions using either typing
            or voice input through your microphone.
          </p>

        </div>

        {/* AI Evaluation */}

        <div className="bg-white/10 backdrop-blur-lg p-8 rounded-3xl border border-white/10 shadow-2xl">

          <h2 className="text-2xl font-bold mb-4 text-pink-400">
            AI Evaluation
          </h2>

          <p className="text-gray-300 leading-7">
            Receive AI-generated scores, feedback and
            improvement suggestions for your answers.
          </p>

        </div>

      </div>

    </div>
  );
}

export default Home;