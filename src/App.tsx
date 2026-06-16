import { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import CreateVote from "@/pages/CreateVote";
import VoteDetail from "@/pages/VoteDetail";
import Archive from "@/pages/Archive";
import Settings from "@/pages/Settings";
import Sidebar from "@/components/Sidebar";
import NotificationCenter from "@/components/NotificationCenter";
import { useAutoCloseVotes } from "@/hooks/useAutoCloseVotes";

export default function App() {
  useAutoCloseVotes();
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <Router>
      <div className="flex min-h-screen bg-slate-950">
        <Sidebar onOpenNotifications={() => setNotifOpen(true)} />
        <main className="min-h-screen flex-1 overflow-auto bg-slate-900 p-8">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/create" element={<CreateVote />} />
            <Route path="/vote/:id" element={<VoteDetail />} />
            <Route path="/archive" element={<Archive />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
        <NotificationCenter
          open={notifOpen}
          onClose={() => setNotifOpen(false)}
        />
      </div>
    </Router>
  );
}
