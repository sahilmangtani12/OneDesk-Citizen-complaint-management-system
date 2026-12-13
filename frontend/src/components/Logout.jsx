import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from './AuthContext';
import { API } from "../api";

const Logout = () => {
  const {setIsLoggedIn} = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API}/users/logout`, {
      method: 'POST',
      credentials: 'include'
    })
      .then(res => res.json())
      .then(data => {
        setIsLoggedIn(false);
        alert(data);
        navigate('/login');
      })
      .catch(err => console.error(err));
  }, []);

  return <div>Logging out...</div>;
}

export default Logout;
