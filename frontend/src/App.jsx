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

function App() {
  const location=useLocation();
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
