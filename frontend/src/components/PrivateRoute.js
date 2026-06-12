import { Navigate } from "react-router-dom";

function PrivateRoute({ children }) {

  const user = localStorage.getItem("username");

  return user ? children : <Navigate to="/" />;
}

export default PrivateRoute;