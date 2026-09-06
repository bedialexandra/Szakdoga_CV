import React from 'react'
import { Routes, Route, useLocation} from 'react-router-dom'
import Login from './pages/Login'
import MainPage from './pages/MainPage'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'
import './App.css'
import NewCV from './pages/NewCV'
import EditCV from './pages/EditCV'
import SelectTemplate from './pages/SelectTemplate'
import { useEffect, useCallback } from "react"
import { useNavigate } from "react-router-dom"

const INACTIVITY_TIME = 10*60*1000;

function App() {
  const location=useLocation();
  const navigate = useNavigate();
  

  const logout = useCallback(() => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("role")
    navigate("/login");
  }, [navigate]);

  useEffect(() => {

    const token = sessionStorage.getItem("token");
    if (!token) return;

    let timer;

    

    const resetTimer = () => {
      if (timer) clearTimeout(timer);
      // Újraindítja az időzítőt minden interakciónál
      timer = setTimeout(logout, INACTIVITY_TIME);
    };

    // Események, amik aktivitásnak számítanak
    window.addEventListener("keypress", resetTimer);
    window.addEventListener("click", resetTimer);
    window.addEventListener("scroll", resetTimer);

    // Kezdeti időzítő indítása
    resetTimer();

    // Takarítás a komponens bezárásakor
    return () => {
      if (timer) clearTimeout(timer);
      window.removeEventListener("keypress", resetTimer);
      window.removeEventListener("click", resetTimer);
      window.removeEventListener("scroll", resetTimer);
    };
  }, [logout]);

  return(
    
      <Routes>
        <Route path="/login" element={<Login/>}/>
        <Route path="/" element={<Layout/>}>
          <Route index element={<Dashboard/>}/>
          <Route path="admin" element={<AdminDashboard/>}/>
          <Route path ="newcv" element={<NewCV/>}/>
          {/*<Route index element={<MainPage/>}/>*/}
          <Route path="editcv/:id" element={<EditCV />} />
          <Route path="select-template" element={<SelectTemplate/>}/>
          <Route path="teacher/dashboard/:id" element={<Dashboard />} />
        </Route> 
      </Routes>
  
  );
}

export default App;
