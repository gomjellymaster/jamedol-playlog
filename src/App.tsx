import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AuthGate from './components/AuthGate';
import AppShell from './components/AppShell';
import Home from './pages/Home';
import Games from './pages/Games';
import GameDetail from './pages/GameDetail';
import AddGame from './pages/AddGame';
import MyRecord from './pages/MyRecord';
import './App.css';

function App() {
  return (
    <Router>
      <AuthGate>
        <Routes>
          <Route element={<AppShell />}>
            <Route path="/" element={<Home />} />
            <Route path="/library" element={<Games />} />
            <Route path="/games" element={<Navigate to="/library" replace />} />
            <Route path="/games/:id" element={<GameDetail />} />
            <Route path="/records" element={<MyRecord />} />
            <Route path="/add" element={<AddGame />} />
            <Route path="/about" element={<Navigate to="/records" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </AuthGate>
    </Router>
  );
}

export default App;
