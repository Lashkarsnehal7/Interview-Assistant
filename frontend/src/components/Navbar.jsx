import { Link, useNavigate } from "react-router-dom";

function Navbar() {

  const navigate = useNavigate();

  const handleLogout = () => {

    localStorage.removeItem("username");
    localStorage.removeItem("user_id");
    localStorage.removeItem("resumeSummary");

    navigate("/");

  };


  return (

    <nav className="fixed top-0 left-0 w-full z-50 bg-black/80 backdrop-blur-md flex justify-between items-center px-10 py-5 text-white">

      {/* Logo */}

      <Link
        to="/home"
        className="text-3xl font-bold text-blue-400 hover:text-blue-300 transition"
      >
        IntervueX AI
      </Link>


      {/* Navigation */}

      <div className="flex items-center gap-6 text-lg">

        <Link
          to="/home"
          className="hover:text-blue-400 transition"
        >
          Home
        </Link>


        <Link
          to="/upload"
          className="hover:text-blue-400 transition"
        >
          Upload
        </Link>


        <Link
          to="/interview"
          className="hover:text-blue-400 transition"
        >
          Interview
        </Link>


        <Link
          to="/dashboard"
          className="hover:text-blue-400 transition"
        >
          Dashboard
        </Link>


        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 px-5 py-2 rounded-xl transition"
        >
          Logout
        </button>

      </div>

    </nav>

  );
}

export default Navbar;