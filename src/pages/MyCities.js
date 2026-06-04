import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { fas } from '@fortawesome/free-solid-svg-icons'
import { far } from '@fortawesome/free-regular-svg-icons'
import { fab } from '@fortawesome/free-brands-svg-icons'
import { library } from '@fortawesome/fontawesome-svg-core'
import './MyCities.css'

const MyCities = () => {
    //Add font awesome icons to the library
    library.add(fas, far, fab)

    //availiable weather icons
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

    //my cities data
    const [myCities, setMyCities] = useState([]);

    //navigate to other pages
    const navigate = useNavigate();

    //show pop up weatherdata for saved cities (when the user hovers over a city)
    const [showPopup, setShowPopup] = useState(false);

    //hovered row index to show the weather data for the city
    const [hoveredRow, setHoveredRow] = useState(0);

    //weather temperature data to display in the pop up
    const [weatherPopup, setWeatherPopup] = useState(0);

    //weather picture to display in the pop up
    const [weatherPicture, setWeatherPicture] = useState("fa-solid fa-sun");

    //search input to search for cities to add to my cities
    const [searchInput, setSearchInput] = useState("");

    //show dropdown for search to add to my cities
    const [showDropdown, setShowDropdown] = useState(false);

    //show delete button to delete cities from my cities
    const [showDelete, setShowDelete] = useState(false)

    //show edit text on edit/save changes button to edit my cities
    const [showEditText, setShowEditText] = useState("Edit My Cities")

    //show search button to search for cities to add to my cities
    const [showSearch, setShowSearch] = useState(false);

    //show edit updates when the user edits or deletes cities
    const [editUpdates, setEditUpdates] = useState("");

    //all cities data
    const [allCities, setAllCities] = useState([]);

    //fetch all cities and set the cities list
    useEffect(() => {
        fetch("http://localhost:8080/weatherCities/cities")
            .then(response => response.json())
            .then(city_data => {
                setAllCities(city_data);
            })
            .catch(error => console.log(error));
    }, []);

    //fetch my cities and set the my cities search results when the user searches for cities to add to my cities
    useEffect(() => {
        const user = JSON.parse(localStorage.getItem('user'));
        fetch(`http://localhost:8080/weatherCities/savedCities/${user?.id}`)
            .then(response => response.json())
            .then(city_data => {
                setMyCities(city_data);
            })
            .catch(error => console.log(error));
    }, [showDelete, editUpdates]);

    //handle row click and navigate to city weather page
    const handleRowClick = (city) => {
        navigate(`/search/?city_query=${city.city},${city.state},${city.country}`)
    }

    //handle mouse enter and show the weather data for the city
    const handleMouseEnter = (city, index) => {
        //show the weather data for the city
        setShowPopup(true);
        setHoveredRow(index);

        //fetch weather data for the city
        fetch(`http://localhost:8080/weatherCities/weather/currentByCityState?city=${city.city}&state=${city.state}&country=${city.country}`)
            .then(response => response.json())
            .then(data => {
                //set weather temperature data to display in the pop up
                setWeatherPopup(Math.round(data.weather.temp));

                const weather = data.weather;

                //set weather picture to display in the pop up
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

    //handle mouse leave and hide the weather data for the city
    const handleMouseLeave = () => {
        setShowPopup(false);
    };

    //handle edit click and show the edit/save changes button
    const handleEditClick = () => {
        //if the delete buttons are not shown, set the list into edit mode
        if(showDelete === false) {
            //show the delete buttons
            setShowDelete(true);
            //show the save changes button to save the changes
            setShowEditText("Save Changes");
        }
        else {
            //hide the delete buttons, set the list into non-editing mode, and hide the search button for adding cities
            setEditUpdates("");
            setShowDelete(false);
            setShowEditText("Edit My Cities");
            setShowSearch(false);
        }
    }

    //handle delete click and delete the city from the my cities list, set the edit updates to show the deleted city
    const deleteCity = (savedCityId, city, state) => {
        fetch(`http://localhost:8080/weatherCities/savedCity/${savedCityId}`, {method: 'DELETE'})
            .then(setEditUpdates(editUpdates + "\n" + `Deleted ${city}, ${state}`))
            .catch(error => console.log(error))
    }

    //handle add click and show the search button to search for cities to add to my cities
    const handleAddClick = () => {
        setShowSearch(true);
    }

    //handle add city click and add the city to the my cities list, set the edit updates to show the added city
    const handleAddCity = (event) => {
        event.preventDefault();
        const array = event.target[0].value.split(',');
        const foundCity = allCities.find(c => c.city === array[0].trim() && c.state === array[1].trim());
        if(foundCity) {
            const user = JSON.parse(localStorage.getItem('user'));
            fetch(`http://localhost:8080/weatherCities/savedCity?userId=${user?.id}&cityId=${foundCity.id}`, {method: 'POST'})
                .then(setEditUpdates(editUpdates + "\n" + `Added ${array[0]}, ${array[1]}`))
                .catch(error => console.log(error));
        }
    }

    //handle input click and show the dropdown for search for cities to add to my cities
    const handleInputClick = () => {
        setShowDropdown(true);
    };

    //handle city select and set the search input to the selected city
    const handleCitySelect = (cityString) => {
        setSearchInput(cityString);
        setShowDropdown(false);
    };

    //handle input blur and hide the dropdown for search for cities to add to my cities
    const handleInputBlur = () => {
        // Delay hiding dropdown to allow for clicks on dropdown items
        setTimeout(() => setShowDropdown(false), 200);
    };

    //handle input change and show the dropdown for search for cities to add to my cities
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
                        {myCities?.map((savedCity, index) => (
                            <tr key={savedCity.id || index}>
                                <td className="hover-element" onClick={() => handleRowClick(savedCity.city)} style = {{borderRadius: "10px",border: "3px solid black", cursor: "pointer", position: 'relative', display:'inline-block', padding: "15px"}} onMouseEnter={() => handleMouseEnter(savedCity.city, index)} onMouseLeave={handleMouseLeave}>
                                    <h1>{savedCity.city.city}, {savedCity.city.state}</h1>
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
                                        <button onClick={() => deleteCity(savedCity.id, savedCity.city.city, savedCity.city.state)}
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
                                                key={city.id || index}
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