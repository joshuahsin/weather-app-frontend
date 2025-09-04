import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { fas } from '@fortawesome/free-solid-svg-icons'
import { far } from '@fortawesome/free-regular-svg-icons'
import { fab } from '@fortawesome/free-brands-svg-icons'
import { library } from '@fortawesome/fontawesome-svg-core'
import './MyCities.css'

const MyCities = () => {
    library.add(fas, far, fab)
    
    const weatherIcons = {
        "Thunderstorm": "fa-solid fa-bolt-lightning",
        "Drizzle": "fa-solid fa-cloud-rain",
        "Snow": "fa-solid snowflake",
        "Clear": "fa-solid fa-sun",
        "Mist": "fa-solid fa-smog",
        "Smoke": "fa-solid fa-smog",
        "Haze": "fa-solid fa-smog",
        "Dust": "fa-solid fa-smog",
        "Fog": "fa-solid fa-smog",
        "Sand": "fa-solid fa-smog",
        "Ash": "fa-solid fa-smog",
        "Squall": "fa-solid fa-smog",
        "Tornado": "fa-solid fa-smog"
    }

    const [myCities, setMyCities] = useState([]);
    const navigate = useNavigate();

    const [showPopup, setShowPopup] = useState(false);
    const [hoveredRow, setHoveredRow] = useState(0);
    const [weatherPopup, setWeatherPopup] = useState(0);
    const [weatherPicture, setWeatherPicture] = useState("fa-solid fa-sun");
    const [searchInput, setSearchInput] = useState("");
    const [showDropdown, setShowDropdown] = useState(false);
    const [showDelete, setShowDelete] = useState(false)
    const [showEditText, setShowEditText] = useState("Edit My Cities")
    const [showSearch, setShowSearch] = useState(false);
    const [editUpdates, setEditUpdates] = useState("");
    const [allCities, setAllCities] = useState([]);

    useEffect(() => {
        fetch("http://localhost:8080/weatherCities/AllAllCities")
            .then(response => response.json())
            .then(city_data => {
                setAllCities(city_data);
            })
            .catch(error => console.log(error));
    }, []);

    useEffect(() => {
        fetch("http://localhost:8080/weatherCities/AllCities")
            .then(response => response.json())
            .then(city_data => {
                setMyCities(city_data);
            })
            .catch(error => console.log(error));
    }, [showDelete, editUpdates]);

    const handleRowClick = (city) => {
        navigate(`/search/?city_query=${city.city},${city.state},${city.country}`)
    }

    const handleMouseEnter = (city, index) => {
        setShowPopup(true);
        setHoveredRow(index);

        fetch(`http://localhost:3001/api/weather/currentByCityState?city=${city.city},${city.state},${city.country}`)
            .then(response => response.json())
            .then(data => {
                //console.log(data.data);
                setWeatherPopup(Math.round(data.data.weather.temp));
                
                const weather = data.data.weather;
                if(weather.main === "Clouds") {
                    if(weather.id === 801) {
                        setWeatherPicture("fa-solid fa-cloud-sun");
                    }
                    else {
                        setWeatherPicture("fa-solid fa-cloud");
                    }
                }
                else if(weather.main === "Rain") {
                    if(weather.id >= 500 && weather.id <= 504) {
                        setWeatherPicture("fa-solid fa-sun-rain");
                    }
                    else if(weather.id === 511) {
                        setWeatherPicture("fa-solid snowflake");
                    }
                    else {
                        setWeatherPicture("fa-solid fa-cloud-rain");
                    }
                }
                else {
                    setWeatherPicture(weatherIcons[weather.main]);
                }
            })
            .catch(error => console.log(error));
    };

    const handleMouseLeave = () => {
        setShowPopup(false);
    };

    const handleEditClick = () => {
        if(showDelete === false) {
            setShowDelete(true);
            setShowEditText("Save Changes");
        }
        else {
            setEditUpdates("");
            setShowDelete(false);
            setShowEditText("Edit My Cities");
            setShowSearch(false);
        }
    }

    const deleteCity = (city, state) => {
        fetch(`http://localhost:8080/weatherCities/deleteCityByCityState?city=${city}&state=${state}`, {method: 'DELETE'})
            .then(setEditUpdates(editUpdates + "\n" + `Deleted ${city}, ${state}`))
            .catch(error => console.log(error))
    }

    const handleAddClick = () => {
        setShowSearch(true);
    }

    const handleAddCity = (event) => {
        event.preventDefault();
        console.log(event.target[0].value);
        const array = event.target[0].value.split(',');
        fetch('http://localhost:8080/weatherCities/addCity', {method: 'POST', headers: {'Content-Type': 'application/json'},body: JSON.stringify({"city": array[0], "state": array[1], "country": array[2]})})
            .then(setEditUpdates(editUpdates + "\n" + `Added ${array[0]}, ${array[1]}`))
            .catch(error => console.log(error));
    }

    const handleInputClick = () => {
        setShowDropdown(true);
    };

    const handleCitySelect = (cityString) => {
        setSearchInput(cityString);
        setShowDropdown(false);
    };

    const handleInputBlur = () => {
        // Delay hiding dropdown to allow for clicks on dropdown items
        setTimeout(() => setShowDropdown(false), 200);
    };

    const handleInputChange = (e) => {
        const value = e.target.value;
        setSearchInput(value);
        setShowDropdown(true); // Show dropdown when typing
    };

    // Filter cities based on search input
    const filteredCities = allCities.filter(city => {
        const cityString = `${city.city},${city.state},${city.country}`.toLowerCase();
        const searchLower = searchInput.toLowerCase();
        return cityString.includes(searchLower);
    });

    // Determine how many records to show based on search input
    const getRecordLimit = () => {
        return searchInput.trim() === "" ? 8 : 5;
    };

    return(
        <div className="App">
            <div>
                <center>
                <h1 style={{
                    fontSize: "2.5em",
                    fontWeight: "bold",
                    color: "#212529",
                    textShadow: "2px 2px 4px rgba(0,0,0,0.1)",
                    marginBottom: "10px",
                    textAlign: "center",
                    paddingBottom: "20px"
                }}>
                    Saved Cities
                </h1>
                <button 
                    onClick={handleEditClick}
                    style={{
                        padding: "8px 12px",
                        border: "none !important",
                        borderRadius: "8px",
                        backgroundColor: showEditText === "Edit My Cities" ? "#007bff" : "#538200",
                        color: "white",
                        cursor: "pointer",
                        transition: "all 0.3s ease",
                        boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                        fontSize: "1em",
                        outline: "none !important",
                        marginBottom: "20px"
                    }}
                    onMouseEnter={(e) => {
                        e.target.style.transform = "scale(1.05)";
                        e.target.style.boxShadow = "0 4px 8px rgba(0,0,0,0.3)";
                    }}
                    onMouseLeave={(e) => {
                        e.target.style.transform = "scale(1)";
                        e.target.style.boxShadow = "0 2px 4px rgba(0,0,0,0.2)";
                    }}
                >
                    {showEditText}
                </button>
                <table style ={{textAlign: "center", borderSpacing: "15px", borderCollapse: "separate"}}>
                    <tbody>
                        {myCities?.map((city, index) => (
                            <tr key={city.id || index}>
                                <td className="hover-element" onClick={() => handleRowClick(city)} style = {{borderRadius: "10px",border: "3px solid black", cursor: "pointer", position: 'relative', display:'inline-block', padding: "15px"}} onMouseEnter={() => handleMouseEnter(city, index)} onMouseLeave={handleMouseLeave}>
                                    <h1>{city.city}, {city.state}</h1>
                                    {showPopup && (index === hoveredRow) && (
                                        <div 
                                        style={{
                                            position: 'absolute',
                                            top: '100%', // Position below the trigger element
                                            left: '100%',
                                            transform: 'translateX(-50%)',
                                            backgroundColor: '#f0f0f0',
                                            border: '1px solid #ccc',
                                            padding: '10px',
                                            zIndex: 100, // Ensure it appears on top
                                            width: '100px'
                                        }}
                                        >
                                            {weatherPopup} F
                                            <FontAwesomeIcon icon={weatherPicture} fontSize={"50px"} />
                                        </div>
                                    )}
                                </td>
                                {showDelete && (
                                    <td>
                                        <button onClick={() => deleteCity(city.city, city.state)}
                                            style={{
                                                marginLeft: "15px",
                                                padding: "8px 12px",
                                                border: "none !important",
                                                borderRadius: "8px",
                                                backgroundColor: "#e52207",
                                                color: "white",
                                                cursor: "pointer",
                                                transition: "all 0.3s ease",
                                                boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                                                fontSize: "0.4em",
                                                outline: "none !important"
                                        }}>
                                            <FontAwesomeIcon icon="fa-solid fa-minus" fontSize={"25px"} />
                                        </button>
                                    </td>
                                )}
                            </tr>
                        ))}
                        {showDelete &&
                            (<tr>
                                <td>
                                    {showSearch?  
                                    <form onSubmit={handleAddCity} style={{position: 'relative'}}>
                                        <input 
                                            type="search" 
                                            name="city_query" 
                                            placeholder="Search cities to add"
                                            value={searchInput}
                                            onChange={handleInputChange}
                                            onClick={handleInputClick}
                                            autoComplete="off"
                                            style={{
                                                fontSize: '16px',
                                                padding: '10px 14px',
                                                border: '2px solid #dee2e6',
                                                borderRadius: '8px',
                                                width: '250px',
                                                outline: 'none',
                                                transition: 'border-color 0.3s ease'
                                            }}
                                            onFocus={(e) => e.target.style.borderColor = '#007bff'}
                                            onBlur={(e) => {
                                                e.target.style.borderColor = '#dee2e6';
                                                handleInputBlur();
                                            }}
                                        />
                                        {showDropdown && (
                                          <div style={{
                                            position: 'absolute',
                                            top: '100%',
                                            left: 0,
                                            right: 0,
                                            backgroundColor: 'white',
                                            border: '2px solid #dee2e6',
                                            borderRadius: '8px',
                                            maxHeight: '200px',
                                            overflowY: 'auto',
                                            zIndex: 1000,
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                                            marginTop: '4px'
                                          }}>
                                            {filteredCities.slice(0, getRecordLimit()).map((city, index) => (
                                              <div 
                                                key={city.city_id || index} 
                                                onClick={() => handleCitySelect(`${city.city},${city.state},${city.country}`)}
                                                style={{
                                                  padding: '10px 14px',
                                                  cursor: 'pointer',
                                                  borderBottom: '1px solid #eee',
                                                  fontSize: '14px',
                                                  transition: 'background-color 0.2s ease'
                                                }}
                                                onMouseEnter={(e) => e.target.style.backgroundColor = '#f8f9fa'}
                                                onMouseLeave={(e) => e.target.style.backgroundColor = 'white'}
                                              >
                                                {city.city}, {city.state}, {city.country}
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                        <button 
                                            type="submit"
                                            style={{
                                                fontSize: '16px',
                                                padding: '10px 16px',
                                                marginLeft: '8px',
                                                border: 'none',
                                                borderRadius: '8px',
                                                backgroundColor: '#007bff',
                                                color: 'white',
                                                cursor: 'pointer',
                                                transition: 'all 0.3s ease',
                                                fontWeight: 'bold'
                                            }}
                                            onMouseEnter={(e) => {
                                                e.target.style.backgroundColor = '#0056b3';
                                                e.target.style.transform = 'scale(1.05)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.target.style.backgroundColor = '#007bff';
                                                e.target.style.transform = 'scale(1)';
                                            }}
                                        >Add</button>
                                    </form>: 
                                    <button 
                                        onClick={handleAddClick}
                                        style={{
                                            padding: "8px 12px",
                                            border: "none !important",
                                            borderRadius: "8px",
                                            backgroundColor: "#538200",
                                            color: "white",
                                            cursor: "pointer",
                                            transition: "all 0.3s ease",
                                            boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
                                            fontSize: "0.4em",
                                            outline: "none !important",
                                        }}
                                        onMouseEnter={(e) => {
                                            e.target.style.transform = "scale(1.05)";
                                            e.target.style.boxShadow = "0 4px 8px rgba(0,0,0,0.3)";
                                        }}
                                        onMouseLeave={(e) => {
                                            e.target.style.transform = "scale(1)";
                                            e.target.style.boxShadow = "0 2px 4px rgba(0,0,0,0.2)";
                                        }}
                                    >
                                        <FontAwesomeIcon 
                                            icon="fa-solid fa-circle-plus" 
                                            fontSize={"25px"}
                                        />
                                    </button>} 
                                </td>
                            </tr>)
                        }
                        <tr>
                            <td>
                                <p style={{whiteSpace: 'pre-line'}}>{editUpdates}</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
                </center>
            </div>
        </div>
    );
}

export default MyCities;