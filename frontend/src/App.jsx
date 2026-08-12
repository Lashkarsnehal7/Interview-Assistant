import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import ResumeUpload from "./pages/ResumeUpload";
import Interview from "./pages/Interview";
import Dashboard from "./pages/Dashboard";
import Summary from "./pages/Summary";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import JobDescription from "./pages/JobDescription";

function App() {
  return (
    <BrowserRouter>

      <Routes>

        <Route
          path="/"
          element={<Login />}
        />

        <Route
          path="/signup"
          element={<Signup />}
        />

        <Route
          path="/home"
          element={<Home />}
        />

        <Route
          path="/upload"
          element={<ResumeUpload />}
        />

        <Route
          path="/job-description"
          element={<JobDescription />}
        />

        <Route
          path="/interview"
          element={<Interview />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/summary"
          element={<Summary />}
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;