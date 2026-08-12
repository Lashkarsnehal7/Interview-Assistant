import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";

function Login() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!username.trim() || !password.trim()) {
      alert("Please enter username and password.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "http://127.0.0.1:5000/login",
        {
          username: username.trim(),
          password: password,
        }
      );

      if (!response.data.success) {
        alert(response.data.message || "Login failed.");
        setLoading(false);
        return;
      }

      // ==================================================
      // SAVE USER SESSION
      // ==================================================

      localStorage.setItem(
        "username",
        response.data.username
      );

      localStorage.setItem(
        "user_id",
        response.data.user_id
      );

      // Clear old interview session data
      localStorage.removeItem("jobDescription");
      localStorage.removeItem("interviewQuestions");
      localStorage.removeItem("session_id");

      setLoading(false);

      navigate("/home");

    } catch (error) {
      console.error("Login error:", error);

      setLoading(false);

      if (error.response) {
        alert(
          error.response.data?.message ||
          "Invalid username or password."
        );
      } else {
        alert(
          "Could not connect to the backend. Make sure Flask is running."
        );
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-gray-900 to-blue-950 text-white px-6">

      <div className="w-full max-w-md bg-white/10 backdrop-blur-lg p-10 rounded-3xl border border-white/10 shadow-2xl">

        <h1 className="text-4xl font-bold text-center text-blue-400 mb-3">
          IntervueX AI
        </h1>

        <p className="text-gray-300 text-center mb-8">
          Login to continue your AI interview journey
        </p>

        <form onSubmit={handleLogin}>

          <label className="block text-lg font-semibold mb-2">
            Username
          </label>

          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your username"
            className="w-full p-4 rounded-xl text-black mb-6 outline-none"
          />

          <label className="block text-lg font-semibold mb-2">
            Password
          </label>

          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="w-full p-4 rounded-xl text-black mb-6 outline-none"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-600 py-4 rounded-xl text-lg font-semibold transition"
          >
            {loading ? "Logging in..." : "Login"}
          </button>

        </form>

        <p className="text-center text-gray-300 mt-6">

          Don't have an account?{" "}

          <Link
            to="/signup"
            className="text-blue-400 hover:text-blue-300"
          >
            Sign Up
          </Link>

        </p>

      </div>

    </div>
  );
}

export default Login;