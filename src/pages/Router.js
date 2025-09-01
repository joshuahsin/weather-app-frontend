import { Route, Routes } from "react-router-dom";
import Home from "./Home.js";
import Search from "./Search.js";
import MyCities from "./MyCities.js";
import Map from "./Map.js";
import ItineraryGenerator from "./ItineraryGenerator.js";

const Router = () => (
    <Routes>
        <Route path='/' element={<Home />} />
        <Route path='/myCities' element={<MyCities />} />
        <Route path='/search' element={<Search />} />
        <Route path='/map' element={<Map />} />
        <Route path='/itinerary' element={<ItineraryGenerator />} />
    </Routes>
);

export default Router;