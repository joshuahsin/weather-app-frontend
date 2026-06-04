import { Route, Routes, Navigate } from "react-router-dom";
import Home from "./Home.js";
import Search from "./Search.js";
import MyCities from "./MyCities.js";
import Map from "./Map.js";
import ItineraryGenerator from "./ItineraryGenerator.js";
import Login from "./Login.js";
import Signup from "./Signup.js";
import VerifyEmail from "./VerifyEmail.js";
import ChangePassword from "./ChangePassword.js";

const ProtectedRoute = ({ element }) => {
    const user = localStorage.getItem('user');
    return user ? element : <Navigate to="/login" replace />;
};

const Router = () => (
    <Routes>
        <Route path='/login' element={<Login />} />
        <Route path='/signup' element={<Signup />} />
        <Route path='/verifyEmail' element={<VerifyEmail />} />
        <Route path='/changePassword' element={<ChangePassword />} />
        <Route path='/' element={<ProtectedRoute element={<Home />} />} />
        <Route path='/myCities' element={<ProtectedRoute element={<MyCities />} />} />
        <Route path='/search' element={<ProtectedRoute element={<Search />} />} />
        <Route path='/map' element={<ProtectedRoute element={<Map />} />} />
        <Route path='/itinerary' element={<ProtectedRoute element={<ItineraryGenerator />} />} />
    </Routes>
);

export default Router;