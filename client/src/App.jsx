import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Layout from "./components/Layout";
import { ErrorBoundary, Loading } from "./components/ui";
import Auth from "./pages/Auth";
import Home from "./pages/Home";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const Interview = lazy(() => import("./pages/Interview"));
const Report = lazy(() => import("./pages/Report"));
const Sessions = lazy(() => import("./pages/Sessions"));

export default function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <ErrorBoundary>
      <Suspense fallback={<Loading label="Opening the page" />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Auth key="login" mode="login" />} />
          <Route path="/signup" element={<Auth key="signup" mode="signup" />} />
          <Route element={<Layout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/interview" element={<Interview />} />
            <Route path="/sessions" element={<Sessions />} />
            <Route path="/sessions/:id" element={<Report />} />
          </Route>
          <Route path="/history" element={<Navigate to="/sessions" replace />} />
          <Route path="/analytics" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </ErrorBoundary>
  );
}
