import { Routes, Route, useLocation } from "react-router-dom";
import { Layout } from "./components/layout.jsx";
import Home from "./pages/Home.jsx";
import NoteViewer from "./pages/NoteViewer.jsx";
import ClipboardRoom from "./pages/ClipboardRoom.jsx";
import SavrMode from "./pages/SavrMode.jsx";
import { Privacy, Terms } from "./pages/Legal.jsx";
import Admin from "./pages/Admin.jsx";
const AppRoutes = () => (
  <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/n/:slug" element={<NoteViewer />} />
      <Route path="/clip" element={<ClipboardRoom />} />
      <Route path="/clip/:roomCode" element={<ClipboardRoom />} />
      <Route path="/savr" element={<SavrMode />} />
      <Route path="/savr/:roomCode" element={<SavrMode />} />
      <Route path="/privacy" element={<Privacy />} />
      <Route path="/terms" element={<Terms />} />
      <Route path="/admin" element={<Admin />} />
      <Route
        path="*"
        element={
          <section className="panel">
            <h1>Page not found</h1>
          </section>
        }
      />
  </Routes>
);

export default function App() {
  const location = useLocation();
  const routes = <AppRoutes />;
  return location.pathname === "/admin" ? routes : <Layout>{routes}</Layout>;
}
