import { useEffect, useState } from 'react'
import './App.css'
import 'react-toastify/dist/ReactToastify.css';
import Home from './components/Home'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Login from './components/Login'
import Logout from './components/Logout'
import Signin from './components/Signin'
import Navbar from './components/Navbar'
import CitizenForm from './components/CitizenForm'
import {AuthProvider} from './components/AuthContext';
import DepartmentForm from './components/DepartmentForm'
import AdminDashboard from './components/AdminDashboard';
import { API } from "./api";
function App() {
  const [user, setUser] = useState(null)

  useEffect(() => {
    // Fetch user on app load
    const checkAuth = async () => {
      try {
        const res = await fetch(`${API}/users/api/me`, {
          credentials: 'include' // <--- important for cookies!
        });
        if (res.ok) {
          const data = await res.json();
          setUser(data);
        } else {
          setUser(null);
        }
      } catch (err) {
        console.log(err);
        setUser(null);
      }
    }

    checkAuth();
  }, []);

  const router = createBrowserRouter([
    {
      path: "/",
      element:
        <div>
          <Navbar user={user} />
          <Home user={user} />
        </div>
    },
    {
      path: "/login",
      element:
        <div>
          <Navbar user={user} />
          <Login />
        </div>
    },
    {
      path: "/logout",
      element:
        <div>
          <Navbar user={user} />
          <Logout />
        </div>
    },
    {
      path: "/signin",
      element:
        <div>
          <Navbar user={user} />
          <Signin />
        </div>
    },
    {
      path: "/citizen-form/:id",
      element:
        <div>
          <Navbar user={user} />
          <CitizenForm />
        </div>
    },
     {
      path: "/department-form/:id",
      element:
        <div>
          <Navbar user={user} />
          <DepartmentForm />
        </div>
    },
    {
      path: "/admin",
      element:
      <div>
        <Navbar/>
        <AdminDashboard/>
      </div>
    }
    
  ])

  return (
    <>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </>
  )
}

export default App