import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import axios from "axios";

function Interview() {
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);

  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);

  const [feedback, setFeedback] = useState("");
  const [score, setScore] = useState(null);

  const [finished, setFinished] = useState(false);
  const [overallScore, setOverallScore] = useState(null);

  const [sessionId, setSessionId] = useState(null);

  // ==================================================
  // LOAD INTERVIEW
  // ==================================================

  useEffect(() => {
    const username = localStorage.getItem("username");
    const userId = localStorage.getItem("user_id");

    const savedQuestions =
      localStorage.getItem("interviewQuestions");

    const savedSessionId =
      localStorage.getItem("session_id");

    if (!username || !userId) {
      alert("User session not found. Please login again.");
      navigate("/");
      return;
    }

    if (!savedQuestions || !savedSessionId) {
      alert(
        "No active interview found. Please start an interview first."
      );

      navigate("/job-description");
      return;
    }

    try {
      const parsedQuestions =
        JSON.parse(savedQuestions);

      if (
        !Array.isArray(parsedQuestions) ||
        parsedQuestions.length === 0
      ) {
        alert("No interview questions found.");
        navigate("/job-description");
        return;
      }

      setQuestions(parsedQuestions);
      setSessionId(savedSessionId);

    } catch (error) {
      console.error(
        "Question loading error:",
        error
      );

      alert("Could not load interview questions.");
      navigate("/job-description");
    }
  }, [navigate]);

  // ==================================================
  // SUBMIT ANSWER
  // ==================================================

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) {
      alert("Please enter your answer.");
      return;
    }

    if (!sessionId) {
      alert("Interview session not found.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "http://127.0.0.1:5000/evaluate",
        {
          question: questions[currentQuestion],
          answer: answer.trim(),
          session_id: Number(sessionId),
        }
      );

      if (!response.data.success) {
        alert(
          response.data.message ||
          "Answer evaluation failed."
        );

        setLoading(false);
        return;
      }

      setFeedback(response.data.feedback);
      setScore(response.data.score);

      setLoading(false);

    } catch (error) {
      console.error(
        "Answer evaluation error:",
        error
      );

      setLoading(false);

      if (error.response) {
        alert(
          error.response.data?.message ||
          "Evaluation failed."
        );
      } else {
        alert(
          "Could not connect to the backend."
        );
      }
    }
  };

  // ==================================================
  // NEXT QUESTION
  // ==================================================

  const handleNextQuestion = () => {
    if (currentQuestion < questions.length - 1) {

      setCurrentQuestion(
        currentQuestion + 1
      );

      setAnswer("");
      setFeedback("");
      setScore(null);

    } else {

      handleCompleteInterview();

    }
  };

  // ==================================================
  // COMPLETE INTERVIEW
  // ==================================================

  const handleCompleteInterview = async () => {
    if (!sessionId) {
      alert("Interview session not found.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "http://127.0.0.1:5000/complete-interview",
        {
          session_id: Number(sessionId),
        }
      );

      if (!response.data.success) {
        alert(
          response.data.message ||
          "Could not complete interview."
        );

        setLoading(false);
        return;
      }

      const finalScore =
        response.data.overall_score;

      setOverallScore(finalScore);
      setFinished(true);

      setLoading(false);

    } catch (error) {
      console.error(
        "Interview completion error:",
        error
      );

      setLoading(false);

      if (error.response) {
        alert(
          error.response.data?.message ||
          "Could not complete interview."
        );
      } else {
        alert(
          "Could not connect to the backend."
        );
      }
    }
  };

  // ==================================================
  // LOADING
  // ==================================================

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-blue-950 text-white">

        <Navbar />

        <div className="flex justify-center items-center min-h-screen">

          <div className="text-2xl text-gray-300">
            Loading interview...
          </div>

        </div>

      </div>
    );
  }

  // ==================================================
  // FINISHED
  // ==================================================

  if (finished) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-blue-950 text-white">

        <Navbar />

        <div className="pt-32 px-6 pb-20 flex justify-center">

          <div className="w-full max-w-4xl bg-white/10 backdrop-blur-lg p-10 rounded-3xl border border-white/10 shadow-2xl text-center">

            <h1 className="text-5xl font-bold text-blue-400 mb-6">
              Interview Completed 🎉
            </h1>

            <p className="text-gray-300 text-xl mb-8">
              You have completed all {questions.length} questions.
            </p>

            <div className="bg-white/10 rounded-3xl p-8 mb-8">

              <h2 className="text-2xl text-gray-300 mb-3">
                Overall Score
              </h2>

              <p className="text-6xl font-bold text-green-400">
                {overallScore}/10
              </p>

            </div>

            <div className="flex justify-center gap-5">

              <button
                onClick={() => navigate("/dashboard")}
                className="bg-blue-500 hover:bg-blue-600 px-8 py-4 rounded-2xl text-lg font-semibold transition"
              >
                View Dashboard
              </button>

              <button
                onClick={() => navigate("/job-description")}
                className="border border-gray-500 hover:bg-gray-800 px-8 py-4 rounded-2xl text-lg font-semibold transition"
              >
                New Interview
              </button>

            </div>

          </div>

        </div>

      </div>
    );
  }

  // ==================================================
  // INTERVIEW UI
  // ==================================================

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-blue-950 text-white">

      <Navbar />

      <div className="pt-32 px-6 pb-20 flex justify-center">

        <div className="w-full max-w-4xl">

          <div className="bg-white/10 backdrop-blur-lg p-10 rounded-3xl border border-white/10 shadow-2xl">

            {/* Progress */}

            <div className="flex justify-between items-center mb-8">

              <h1 className="text-3xl font-bold text-blue-400">
                AI Interview
              </h1>

              <span className="text-gray-300 text-lg">
                Question {currentQuestion + 1} of {questions.length}
              </span>

            </div>

            {/* Question */}

            <div className="bg-white/5 p-8 rounded-2xl mb-8">

              <h2 className="text-2xl font-semibold leading-9">
                {questions[currentQuestion]}
              </h2>

            </div>

            {/* Answer */}

            <label className="block text-xl font-semibold mb-3 text-blue-400">
              Your Answer
            </label>

            <textarea
              value={answer}
              onChange={(e) =>
                setAnswer(e.target.value)
              }
              placeholder="Type your answer here..."
              rows={8}
              className="w-full p-5 rounded-2xl text-black text-lg outline-none resize-none"
            />

            {/* Evaluate */}

            {!feedback && (

              <button
                onClick={handleSubmitAnswer}
                disabled={loading}
                className="w-full mt-6 bg-blue-500 hover:bg-blue-600 disabled:bg-gray-600 py-4 rounded-2xl text-xl font-semibold transition"
              >
                {loading
                  ? "AI is evaluating..."
                  : "Submit Answer"}
              </button>

            )}

            {/* Feedback */}

            {feedback && (

              <div className="mt-8">

                <div className="bg-white/5 p-6 rounded-2xl">

                  <h2 className="text-2xl font-bold text-green-400 mb-4">
                    AI Feedback
                  </h2>

                  <p className="text-gray-200 whitespace-pre-line leading-7">
                    {feedback}
                  </p>

                </div>

                <div className="bg-white/5 p-6 rounded-2xl mt-5">

                  <h2 className="text-xl font-bold text-yellow-400">
                    Score
                  </h2>

                  <p className="text-5xl font-bold mt-3">
                    {score}/10
                  </p>

                </div>

                <button
                  onClick={handleNextQuestion}
                  className="w-full mt-6 bg-green-500 hover:bg-green-600 py-4 rounded-2xl text-xl font-semibold transition"
                >
                  {currentQuestion === questions.length - 1
                    ? "Complete Interview"
                    : "Next Question"}
                </button>

              </div>

            )}

          </div>

        </div>

      </div>

    </div>
  );
}

export default Interview;