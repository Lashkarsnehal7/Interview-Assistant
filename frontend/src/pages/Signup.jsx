import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

function Signup() {
  const navigate = useNavigate();

  const [username, setUsername] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const handleSignup = async () => {
    if (!username.trim() || !password) {
      alert(
        "Please fill in all fields."
      );

      return;
    }

    if (password.length < 4) {
      alert(
        "Password must contain at least 4 characters."
      );

      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://127.0.0.1:5000/signup",
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json"
          },

          body: JSON.stringify({
            username: username.trim(),
            password: password
          })
        }
      );

      const data =
        await response.json();

      alert(
        data.message ||
          "Signup completed."
      );

      if (data.success) {
        navigate("/");
      }

    } catch (error) {
      console.error(
        "Signup Error:",
        error
      );

      alert(
        "Server Error. Make sure your Flask backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-blue-950 flex justify-center items-center px-6">

      <div className="bg-white/10 backdrop-blur-lg p-10 rounded-3xl border border-white/10 shadow-2xl w-full max-w-md">

        <h1 className="text-4xl font-bold text-center text-blue-400 mb-2">
          Create Account
        </h1>

        <p className="text-center text-gray-300 mb-8">
          Join IntervueX AI
        </p>

        {/* Username */}

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(event) =>
            setUsername(event.target.value)
          }
          className="w-full p-3 rounded-xl bg-gray-800 text-white mb-4 outline-none"
        />

        {/* Password */}

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(event) =>
            setPassword(event.target.value)
          }
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              handleSignup();
            }
          }}
          className="w-full p-3 rounded-xl bg-gray-800 text-white mb-6 outline-none"
        />

        {/* Signup */}

        <button
          onClick={handleSignup}
          disabled={loading}
          className="w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-600 py-3 rounded-xl font-semibold transition"
        >
          {loading
            ? "Creating Account..."
            : "Create Account"}
        </button>

        {/* Login */}

        <p className="text-center text-gray-300 mt-6">

          Already have an account?{" "}

          <Link
            to="/"
            className="text-blue-400 hover:text-blue-300"
          >
            Login
          </Link>

        </p>

      </div>

    </div>
  );
}

export default Signup;