import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import axios from "axios";

function Dashboard() {

  const navigate = useNavigate();

  const username =
    localStorage.getItem("username") || "User";

  const userId =
    localStorage.getItem("user_id");


  const [interviews, setInterviews] =
    useState([]);

  const [loading, setLoading] =
    useState(true);


  // =====================================================
  // FETCH INTERVIEW HISTORY
  // =====================================================

  useEffect(() => {

    const fetchInterviews = async () => {

      if (!userId) {

        setLoading(false);

        return;

      }


      try {

        const response = await axios.get(
          `http://127.0.0.1:5000/interviews/${userId}`
        );


        if (response.data.success) {

          setInterviews(
            response.data.interviews
          );

        }

      } catch (error) {

        console.error(
          "Failed to fetch interviews:",
          error
        );

      } finally {

        setLoading(false);

      }

    };


    fetchInterviews();

  }, [userId]);


  // =====================================================
  // CALCULATE SCORES
  // =====================================================

  const completedInterviews =
    interviews.filter(
      (interview) =>
        interview.status === "completed"
    );


  const scores =
    completedInterviews
      .map(
        (interview) =>
          Number(interview.overall_score)
      )
      .filter(
        (score) => !isNaN(score)
      );


  const averageScore =
    scores.length > 0
      ? (
          scores.reduce(
            (total, score) =>
              total + score,
            0
          ) / scores.length
        ).toFixed(2)
      : null;


  const latestScore =
    scores.length > 0
      ? scores[0].toFixed(2)
      : null;


  // =====================================================
  // FORMAT DATE
  // =====================================================

  const formatDate = (date) => {

    if (!date) return "Unknown date";

    return new Date(date).toLocaleString();

  };


  // =====================================================
  // PROTECT PAGE
  // =====================================================

  useEffect(() => {

    if (!localStorage.getItem("username")) {

      navigate("/");

    }

  }, [navigate]);


  // =====================================================
  // UI
  // =====================================================

  return (

    <div className="min-h-screen pt-24 bg-gradient-to-br from-black via-gray-900 to-blue-950 text-white">

      <Navbar />


      <div className="max-w-7xl mx-auto px-6 pb-20">


        {/* =================================================
            HEADER
        ================================================= */}

        <h1 className="text-5xl font-bold text-center mb-10">

          {username}'s Dashboard

        </h1>


        {/* =================================================
            PROFILE
        ================================================= */}

        <div className="bg-white/10 backdrop-blur-lg p-6 rounded-3xl border border-white/10 shadow-2xl mb-10">

          <h2 className="text-2xl font-bold text-blue-400 mb-4">

            Candidate Profile

          </h2>


          <p className="text-lg">

            Username: {username}

          </p>


          <p className="text-lg mt-2">

            Account Status: Active

          </p>

        </div>


        {/* =================================================
            STATISTICS
        ================================================= */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">


          {/* Interviews */}

          <div className="bg-white/10 backdrop-blur-lg p-8 rounded-3xl border border-white/10 shadow-2xl">

            <h2 className="text-2xl font-bold text-blue-400 mb-4">

              Interviews Completed

            </h2>


            <p className="text-6xl font-bold">

              {completedInterviews.length}

            </p>

          </div>


          {/* Average */}

          <div className="bg-white/10 backdrop-blur-lg p-8 rounded-3xl border border-white/10 shadow-2xl">

            <h2 className="text-2xl font-bold text-green-400 mb-4">

              Average Score

            </h2>


            <p className="text-6xl font-bold">

              {averageScore
                ? `${averageScore}/10`
                : "--"}

            </p>

          </div>


          {/* Latest */}

          <div className="bg-white/10 backdrop-blur-lg p-8 rounded-3xl border border-white/10 shadow-2xl">

            <h2 className="text-2xl font-bold text-yellow-400 mb-4">

              Latest Score

            </h2>


            <p className="text-6xl font-bold">

              {latestScore
                ? `${latestScore}/10`
                : "--"}

            </p>

          </div>


        </div>


        {/* =================================================
            HISTORY
        ================================================= */}

        <h2 className="text-3xl font-bold mb-6">

          Interview History

        </h2>


        {loading && (

          <div className="bg-white/10 p-8 rounded-3xl text-center">

            <p className="text-xl text-gray-300">

              Loading interview history...

            </p>

          </div>

        )}


        {!loading &&
          interviews.length === 0 && (

          <div className="bg-white/10 p-8 rounded-3xl text-center">

            <p className="text-xl text-gray-300">

              No interviews taken yet.

            </p>

            <p className="text-gray-400 mt-2">

              Start your first AI interview
              to see your results here.

            </p>

          </div>

        )}


        {!loading &&
          interviews.map((interview) => (

            <div
              key={interview.id}
              className="bg-white/10 backdrop-blur-lg p-8 rounded-3xl border border-white/10 shadow-2xl mb-6"
            >


              {/* Job Description */}

              <div className="mb-6">

                <h3 className="text-2xl font-bold text-blue-400 mb-3">

                  Job Description

                </h3>


                <p className="text-gray-300 whitespace-pre-wrap leading-7">

                  {interview.job_description}

                </p>

              </div>


              {/* Interview Information */}

              <div className="flex flex-wrap gap-6 mb-6">

                <div>

                  <p className="text-gray-400">

                    Date

                  </p>

                  <p className="font-semibold">

                    {formatDate(
                      interview.created_at
                    )}

                  </p>

                </div>


                <div>

                  <p className="text-gray-400">

                    Status

                  </p>

                  <p
                    className={
                      interview.status ===
                      "completed"
                        ? "text-green-400 font-semibold"
                        : "text-yellow-400 font-semibold"
                    }
                  >

                    {interview.status}

                  </p>

                </div>


                <div>

                  <p className="text-gray-400">

                    Overall Score

                  </p>

                  <p className="text-2xl font-bold text-green-400">

                    {interview.overall_score !== null
                      ? `${Number(
                          interview.overall_score
                        ).toFixed(2)}/10`
                      : "--"}

                  </p>

                </div>

              </div>


              {/* QUESTIONS */}

              <div>

                <h3 className="text-2xl font-bold text-pink-400 mb-4">

                  Interview Questions & Answers

                </h3>


                {interview.answers &&
                  interview.answers.map(
                    (item, index) => (

                      <div
                        key={index}
                        className="bg-black/20 p-6 rounded-2xl mb-4"
                      >

                        <p className="text-blue-300 font-semibold mb-3">

                          Question {index + 1}

                        </p>


                        <p className="text-lg font-semibold mb-4">

                          {item.question}

                        </p>


                        <p className="text-gray-400 mb-2">

                          Your Answer:

                        </p>


                        <p className="text-gray-200 whitespace-pre-wrap mb-4">

                          {item.answer}

                        </p>


                        <p className="text-gray-400 mb-2">

                          AI Evaluation:

                        </p>


                        <p className="text-gray-200 whitespace-pre-wrap leading-7">

                          {item.feedback}

                        </p>


                        <p className="text-green-400 font-bold mt-4">

                          Score: {item.score}/10

                        </p>

                      </div>

                    )
                  )}

              </div>

            </div>

          ))}

      </div>

    </div>

  );
}

export default Dashboard;