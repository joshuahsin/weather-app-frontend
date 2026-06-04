import { useState, useEffect } from "react";
import './Home.css';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { fas } from '@fortawesome/free-solid-svg-icons'
import { far } from '@fortawesome/free-regular-svg-icons'
import { fab } from '@fortawesome/free-brands-svg-icons'
import { library } from '@fortawesome/fontawesome-svg-core'
import React from "react";

const Home = () => {
    //add icons to the library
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

    //wind direction options
    //const windDirectionOptions = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW", "N"];

    //weather data to display
    const [degreesF, setDegreesF] = useState(0);
    const [feelsLike, setFeelsLike] = useState(0);
    const [windGust, setWindGust] = useState(0);
    const [humidity, setHumidity] = useState(0);
    const [pressure, setPressure] = useState(0);
    const [precipitation, setPrecipitation] = useState(0);
    const [cloudCoverage, setCloudCoverage] = useState(0);

    //wind data to display
    const [windSpeed, setWindSpeed] = useState(0);
    //const [windDirection, setWindDirection] = useState("");
    const [windAngle, setWindAngle] = useState(0);

    //city, state, and country data to display
    const [city, setCity] = useState("");
    const [state, setState] = useState("");
    const [country, setCountry] = useState("");

    //forecast data to display
    const [forecast, setForecast] = useState([]);

    //weather picture to display
    const [weatherPicture, setWeatherPicture] = useState("fa-solid fa-sun");

    //save/remove icon to display to save/remove city from weatherCities table
    const [saveRemoveIcon, setSaveRemoveIcon] = useState("fa-solid fa-bookmark");

    //city id from the master cities list, used for savedCity operations
    const [cityId, setCityId] = useState(null);

    //expanded rows to display for forecast table
    const [expandedRows, setExpandedRows] = useState({});

    //function to toggle expanded rows for forecast table
    const toggleRowExpansion = (index) => {
        setExpandedRows(prev => ({
            ...prev,
            [index]: !prev[index]
        }));
    };

    //useEffect to get current location and weather data
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(showPosition);
        }
        else {
            console.log("Unable to retrieve location")
        }

        function showPosition(position) {
            //fetch city, state, and country data from geolocation API
            fetch(`http://localhost:8080/weatherCities/geolocation/locate?lat=${position.coords.latitude}&lon=${position.coords.longitude}`)
                .then(response => response.json())
                .then(data => {
                    setCity(data.city);
                    setState(data.state);
                    setCountry(data.country);
                })
                .catch(error => console.log(error));

            // Make API call to OpenWeatherMap to get current weather data
            fetch(`http://localhost:8080/weatherCities/weather/current?lat=${position.coords.latitude}&lon=${position.coords.longitude}`)
                .then(response => response.json())
                .then(data => {
                    //get weather and wind data from response
                    const weather = data.weather;
                    const wind = data.wind;

                    //set weather data to display
                    setDegreesF(Math.round(weather.temp));
                    setFeelsLike(Math.round(weather.feels_like));
                    setHumidity(weather.humidity);
                    setPressure(weather.pressure);

                    //set wind and precipitation data to display
                    setWindSpeed(wind.speed);
                    setWindAngle(wind.deg);
                    setPrecipitation(weather.rain);
                    
                    if(wind.gust) {
                        setWindGust(wind.gust);
                    }
                    else {
                        setWindGust("N/A");
                    }
                    //setWindDirection(windDirectionOptions[Math.round(wind.deg/22.5)]);

                    // Set cloud coverage
                    setCloudCoverage(weather.cloud_coverage || 0);

                    //set weather picture to display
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
                            setWeatherPicture("fa-solid fa-cloud-sun-rain");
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
                }
            )
            .catch(error => console.log(error));

            //fetch and set forecast data from OpenWeatherMap
            fetch(`http://localhost:8080/weatherCities/weather/forecast?lat=${position.coords.latitude}&lon=${position.coords.longitude}`)
                .then(response => response.json())
                .then(data => {
                    setForecast(data.forecast);
                })
                .catch(error => console.log(error));

        }
    }, []); // Empty dependency array to run only once on mount

    // Separate useEffect for the save/remove icon check
    useEffect(() => {
        if(city && state) {
            const user = JSON.parse(localStorage.getItem('user'));
            fetch(`http://localhost:8080/weatherCities/savedCities/${user?.id}`)
                .then(response => response.json())
                .then(data => {
                    const found = data.find(sc => sc.city.city === city && sc.city.state === state);
                    if(found) {
                        setSaveRemoveIcon("fa-solid fa-minus");
                        setCityId(found.city.id);
                    }
                })
                .catch(error => console.log(error));
        }
    }, [city, state]);

    //div style for forecast table
    const divStyle = {
        borderSpacing: "50px"
    };

    //function to handle save/remove click
    const handleSaveRemoveClick = () => {
        const user = JSON.parse(localStorage.getItem('user'));
        const userId = user?.id;

        if(saveRemoveIcon === 'fa-solid fa-bookmark') {
            fetch('http://localhost:8080/weatherCities/cities')
                .then(r => r.json())
                .then(data => {
                    const found = data.find(c => c.city === city && c.state === state);
                    const saveCity = (cityId) => {
                        fetch(`http://localhost:8080/weatherCities/savedCity?userId=${userId}&cityId=${cityId}`, {method: 'POST'})
                            .then(() => {
                                setCityId(cityId);
                                setSaveRemoveIcon("fa-solid fa-minus");
                            })
                            .catch(error => console.log(error));
                    };
                    if(found) {
                        saveCity(found.id);
                    } else {
                        fetch('http://localhost:8080/weatherCities/city', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ city, state, country })
                        })
                            .then(r => r.json())
                            .then(newCity => saveCity(newCity.id))
                            .catch(error => console.log(error));
                    }
                })
                .catch(error => console.log(error));
        }
        else {
            fetch(`http://localhost:8080/weatherCities/savedCityByUserAndCity?userId=${userId}&cityId=${cityId}`, {method: 'DELETE'})
                .then(() => setSaveRemoveIcon("fa-solid fa-bookmark"))
                .catch(error => console.log(error))
        }
    }

    //function to get weather color
    const getWeatherColor = (weatherType) => {
        switch(weatherType) {
            case "fa-solid fa-sun": return "#FFD700"; // Gold for sun
            case "fa-solid fa-cloud": return "#87CEEB"; // Sky blue for clouds
            case "fa-solid fa-cloud-rain": return "#4682B4"; // Steel blue for rain
            case "fa-solid fa-bolt-lightning": return "#FFD700"; // Gold for lightning
            default: return "#333"; // Dark gray default
        }
    }

    //function to get forecast image
    const getForecastImage = (weather) => {
        if(weather.main === "Clouds") {
            if(weather.id === 801) {
                return "fa-solid fa-cloud-sun";
            }
            else {
                return "fa-solid fa-cloud";
            }
        }
        else if(weather.main === "Rain") {
            if(weather.id >= 500 && weather.id <= 504) {
                return "fa-solid fa-cloud-sun-rain";
            }
            else if(weather.id === 511) {
                return "fa-solid snowflake";
            }
            else {
                return "fa-solid fa-cloud-rain";
            }
        }
        else {
            //console.log(weather.main);
            return weatherIcons[weather.main];
        }
    }

    // Function to determine what weather information to display
    const getWeatherDisplayInfo = () => {
        if (precipitation > 0) {
            return {
                type: 'precipitation',
                value: precipitation,
                unit: 'in',
                label: 'Precipitation',
                emoji: '🌧️'
            };
        } else {
            return {
                type: 'clouds',
                value: cloudCoverage,
                unit: '%',
                label: 'Cloud Coverage',
                emoji: '☁️'
            };
        }
    };

    return (
        <div className="App">
            <center>
                <h1 style={{
                    fontSize: "2.5em",
                    fontWeight: "bold",
                    color: "#212529",
                    textShadow: "2px 2px 4px rgba(0,0,0,0.1)",
                    marginBottom: "10px",
                    textAlign: "center"
                }}>
                    {city}, {state}, {country} 
                    <button 
                        onClick={() => handleSaveRemoveClick()}
                        style={{
                            marginLeft: "15px",
                            padding: "8px 12px",
                            border: "none !important",
                            borderRadius: "8px",
                            backgroundColor: saveRemoveIcon === 'fa-solid fa-bookmark' ? "#538200" : "#e52207",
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
                            icon={saveRemoveIcon} 
                            fontSize={"25px"}
                        />
                    </button>
                </h1>
                <br></br>
                <table style = {{paddingBottom: "50px"}}>
                    <tbody>
                        <tr>
                        <td style={{ paddingRight: '100px' }}>
                                <center>
                                    <FontAwesomeIcon 
                                    icon={weatherPicture} 
                                    fontSize={"150px"} 
                                    color={getWeatherColor(weatherPicture)}
                                    style={{
                                        filter: "drop-shadow(2px 2px 0px black) drop-shadow(-2px 2px 0px black) drop-shadow(2px -2px 0px black) drop-shadow(-2px -2px 0px black)"
                                    }}/>
                                </center>
                            </td>
                            <td style={{ paddingLeft: '100px' }}>
                                <center>
                                    <h1>{degreesF}F</h1>
                                    <h4>Feels Like: {feelsLike}F</h4>
                                </center>
                            </td>
                        </tr>
                    </tbody>
                </table>
                <table style = {{...divStyle, margin: "0 auto", borderCollapse: "separate", borderSpacing: "0", borderRadius: "10px", overflow: "hidden", boxShadow: "0 15px 15px rgba(0,0,0,0.1)", backgroundColor: "white", border: "3px solid black"}}>
                    <tbody>
                        <tr style={{backgroundColor: "#f8f9fa"}}>
                            <td style={{textAlign: "center", padding: "20px", borderRight: "1px solid black", borderBottom: "1px solid black"}}>
                                <h2 style={{margin: "0", color: "#495057", fontSize: "1.2em"}}>Wind Speed</h2>
                                <p style={{margin: "5px 0 0 0", fontSize: "1.5em", fontWeight: "bold", color: "#212529"}}>{windSpeed} MPH</p>
                            </td>
                            <td style={{textAlign: "center", padding: "20px", borderRight: "1px solid black", borderBottom: "1px solid black"}}>
                                <h2 style={{margin: "0", color: "#495057", fontSize: "1.2em"}}>Wind Gust</h2>
                                <p style={{margin: "5px 0 0 0", fontSize: "1.5em", fontWeight: "bold", color: "#212529"}}>{windGust} MPH</p>
                            </td>
                            <td style={{textAlign: "center", padding: "20px", borderBottom: "1px solid black"}}>
                                <h2 style={{margin: "0", color: "#495057", fontSize: "1.2em", marginBottom: "5px"}}>Wind Direction</h2>
                                <div className="arrow" style={{"transform": `rotate(${windAngle - 135}deg)`, "WebkitTransform": `rotate(${windAngle - 135}deg)`, fontSize: "2em", color: "#6c757d", margin: "5px 0 0 0"}}>
                                </div>
                            </td>
                        </tr>
                        <tr style={{backgroundColor: "#f8f9fa"}}>
                            <td style={{textAlign: "center", padding: "20px", borderRight: "1px solid black"}}>
                                <h2 style={{margin: "0", color: "#495057", fontSize: "1.2em"}}>{getWeatherDisplayInfo().emoji} {getWeatherDisplayInfo().label}</h2>
                                <p style={{margin: "5px 0 0 0", fontSize: "1.5em", fontWeight: "bold", color: "#212529"}}>
                                    {getWeatherDisplayInfo().type === 'precipitation' ? getWeatherDisplayInfo().value.toFixed(2) : getWeatherDisplayInfo().value}{getWeatherDisplayInfo().unit}
                                </p>
                            </td>
                            <td style={{textAlign: "center", padding: "20px", borderRight: "1px solid black"}}>
                                <h2 style={{margin: "0", color: "#495057", fontSize: "1.2em"}}>💧 Humidity</h2>
                                <p style={{margin: "5px 0 0 0", fontSize: "1.5em", fontWeight: "bold", color: "#212529"}}>{humidity}%</p>
                            </td>
                            <td style={{textAlign: "center", padding: "20px"}}>
                                <h2 style={{margin: "0", color: "#495057", fontSize: "1.2em"}}>📊 Pressure</h2>
                                <p style={{margin: "5px 0 0 0", fontSize: "1.5em", fontWeight: "bold", color: "#212529"}}>{pressure} hPa</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
                <div style={{display: "flex", justifyContent: "center", paddingTop: "50px"}}>
                    <table style={{borderSpacing: "0", borderCollapse: "collapse", border: "2px solid #333"}}>
                        <thead style={{textAlign: "center"}}>
                            <tr>
                                <th colSpan="4" style={{textAlign: "center", padding: "10px", borderBottom: "2px solid #333"}}>
                                    <h1>Forecast</h1>
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {forecast?.map((item, index) => (
                                <React.Fragment key={index}>
                                    <tr style={{borderBottom: "2px solid #333"}}>
                                        <td style={{padding: "20px"}}>
                                            {new Date(item.dt * 1000).toLocaleDateString('en-US', {
                                                month: 'numeric',
                                                day: 'numeric',
                                                hour: '2-digit',
                                                minute: '2-digit',
                                                second: '2-digit',
                                                hour12: true, // or false for 24-hour format
                                            })}
                                        </td>
                                        <td style={{padding: "20px"}}>
                                            <FontAwesomeIcon 
                                                icon={getForecastImage(item.weather[0])} 
                                                color={getWeatherColor(getForecastImage(item.weather[0]))} 
                                                fontSize={"50px"}
                                                style={{
                                                    filter: "drop-shadow(1px 1px 0px black) drop-shadow(-1px 1px 0px black) drop-shadow(1px -1px 0px black) drop-shadow(-1px -1px 0px black)"
                                                }}
                                            />
                                        </td>
                                        <td style={{padding: "20px"}}>
                                            <h2>{item.main.temp}F</h2>
                                        </td>
                                        <td style={{padding: "20px"}}>
                                            <FontAwesomeIcon 
                                                icon="fa-solid fa-caret-down" 
                                                fontSize={"25px"} 
                                                style={{
                                                    cursor: "pointer",
                                                    transform: expandedRows[index] ? "rotate(180deg)" : "rotate(0deg)",
                                                    transition: "transform 0.3s ease"
                                                }}
                                                onClick={() => toggleRowExpansion(index)}
                                            />
                                        </td>
                                    </tr>
                                    {expandedRows[index] && (
                                        <tr>
                                            <td colSpan="4" style={{
                                                padding: "25px",
                                                backgroundColor: "#f8f9fa",
                                                borderBottom: "2px solid #333"
                                            }}>
                                                <div style={{
                                                    textAlign: "center",
                                                    maxWidth: "600px",
                                                    margin: "0 auto"
                                                }}>
                                                    <h3 style={{
                                                        margin: "0 0 20px 0",
                                                        color: "#000000",
                                                        fontSize: "1.4em",
                                                        fontWeight: "bold",
                                                        borderBottom: "2px solid #dee2e6",
                                                        paddingBottom: "10px"
                                                    }}>
                                                        Detailed Forecast
                                                    </h3>
                                                    <div style={{
                                                        marginTop: "20px",
                                                        padding: "15px",
                                                        backgroundColor: "white",
                                                        borderRadius: "8px",
                                                        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                                                        border: "1px solid #dee2e6"
                                                    }}>
                                                        <h4 style={{margin: "0 0 10px 0", color: "#000000", fontSize: "1.1em"}}> Description</h4>
                                                        <p style={{
                                                            margin: "0",
                                                            fontSize: "1.2em",
                                                            color: "#000000",
                                                            textTransform: "capitalize",
                                                            fontStyle: "italic"
                                                        }}>
                                                            {item.weather[0].description}
                                                        </p>
                                                    </div>
                                                    <div style={{
                                                        display: "grid",
                                                        gridTemplateColumns: "repeat(2, 1fr)",
                                                        gap: "20px",
                                                        marginTop: "15px"
                                                    }}>
                                                        <div style={{
                                                            backgroundColor: "white",
                                                            padding: "15px",
                                                            borderRadius: "8px",
                                                            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                                                            border: "1px solid #dee2e6"
                                                        }}>
                                                            <h4 style={{margin: "0 0 8px 0", color: "#000000", fontSize: "1em"}}>🌡️ Feels Like</h4>
                                                            <p style={{margin: "0", fontSize: "1.3em", fontWeight: "bold", color: "#000000"}}>{Math.round(item.main.feels_like)}°F</p>
                                                        </div>
                                                        <div style={{
                                                            backgroundColor: "white",
                                                            padding: "15px",
                                                            borderRadius: "8px",
                                                            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                                                            border: "1px solid #dee2e6"
                                                        }}>
                                                            <h4 style={{margin: "0 0 8px 0", color: "#000000", fontSize: "1em"}}>💧 Humidity</h4>
                                                            <p style={{margin: "0", fontSize: "1.3em", fontWeight: "bold", color: "#000000"}}>{item.main.humidity}%</p>
                                                        </div>
                                                        <div style={{
                                                            backgroundColor: "white",
                                                            padding: "15px",
                                                            borderRadius: "8px",
                                                            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                                                            border: "1px solid #dee2e6"
                                                        }}>
                                                            <h4 style={{margin: "0 0 8px 0", color: "#000000", fontSize: "1em"}}>📊 Pressure</h4>
                                                            <p style={{margin: "0", fontSize: "1.3em", fontWeight: "bold", color: "#000000"}}>{item.main.pressure} hPa</p>
                                                        </div>
                                                        <div style={{
                                                            backgroundColor: "white",
                                                            padding: "15px",
                                                            borderRadius: "8px",
                                                            boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                                                            border: "1px solid #dee2e6"
                                                        }}>
                                                            <h4 style={{margin: "0 0 8px 0", color: "#000000", fontSize: "1em"}}>🍃 Wind Speed</h4>
                                                            <p style={{margin: "0", fontSize: "1.3em", fontWeight: "bold", color: "#000000"}}>{item.wind.speed} MPH</p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </React.Fragment>
                            ))}     
                        </tbody>
                    </table>
                </div>
            </center>
        </div>
    );
}

export default Home;