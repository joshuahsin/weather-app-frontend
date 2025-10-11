import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const Appbar = () => {
  const storedUser = localStorage.getItem('user');
  const user = storedUser ? JSON.parse(storedUser) : null;

  //handle logout and redirect to login page
  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/login');
  };
  //list of cities
  const [citiesList, setCitiesList] = useState([]);

  //search query
  const [searchQuery, setSearchQuery] = useState("");

  //loading state for search
  const [isLoading, setIsLoading] = useState(true);

  //show dropdown for search
  const [showDropdown, setShowDropdown] = useState(false);

  //navigate to other pages
  const navigate = useNavigate();
  
  //authentication
  const { user, logout } = useAuth();

  //fetch all cities and set the cities list
  useEffect(() => {
    setIsLoading(true);
    fetch("http://localhost:8080/weatherCities/cities")
        .then(response => response.json())
        .then(city_data => {
          setCitiesList(city_data);
          setIsLoading(false);
        })
        .catch(error => {
          console.log(error);
          setIsLoading(false);
        });
  }, []);

  //handle search submit and navigate to city weather page
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search/?city_query=${encodeURIComponent(searchQuery)}`);
    }
  };

  //handle input click and show dropdown
  const handleInputClick = () => {
    setShowDropdown(true);
  };

  //handle city select and navigate to city weather page
  const handleCitySelect = (cityString) => {
    setSearchQuery(cityString);
    setShowDropdown(false);
  };

  //handle input blur and hide dropdown
  const handleInputBlur = () => {
    // Delay hiding dropdown to allow for clicks on dropdown items
    setTimeout(() => setShowDropdown(false), 200);
  };

  //handle input change and show dropdown
  const handleInputChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    setShowDropdown(true); // Show dropdown when typing
  };

  // Filter cities based on search query
  const filteredCities = citiesList.filter(city => {
    const cityString = `${city.city},${city.state},${city.country}`.toLowerCase();
    const searchLower = searchQuery.toLowerCase();
    return cityString.includes(searchLower);
  });

  //limit the number of records to show in the dropdown
  const getRecordLimit = () => {
    return searchQuery.trim() === "" ? 8 : 5;
  };

  //handle logout
  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div style={{
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center", 
        padding: "20px 40px",
        backgroundColor: "white",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        borderBottom: "2px solid #dee2e6",
        minHeight: "40px"
    }}>
        <div style={{
            display: "flex",
            justifyContent: "space-around",
            alignItems: "center",
            flex: "1"
        }}>
            <Link style={{ 
                textDecoration: 'none', 
                fontSize: '22px',
                fontWeight: 'bold',
                color: '#212529',
                transition: 'color 0.3s ease',
                padding: '10px 15px',
                borderRadius: '6px'
            }} 
            to="/"
            onMouseEnter={(e) => e.target.style.color = '#007bff'}
            onMouseLeave={(e) => e.target.style.color = '#212529'}
            >Home</Link>
            <Link style={{ 
                textDecoration: 'none', 
                fontSize: '22px',
                fontWeight: 'bold',
                color: '#212529',
                transition: 'color 0.3s ease',
                padding: '10px 15px',
                borderRadius: '6px'
            }} 
            to="/myCities"
            onMouseEnter={(e) => e.target.style.color = '#007bff'}
            onMouseLeave={(e) => e.target.style.color = '#212529'}
            >My Cities</Link>
            <Link style={{ 
                textDecoration: 'none', 
                fontSize: '22px',
                fontWeight: 'bold',
                color: '#212529',
                transition: 'color 0.3s ease',
                padding: '10px 15px',
                borderRadius: '6px'
            }} 
            to="/map"
            onMouseEnter={(e) => e.target.style.color = '#007bff'}
            onMouseLeave={(e) => e.target.style.color = '#212529'}
            >Attractions</Link>
            <Link style={{ 
                textDecoration: 'none', 
                fontSize: '22px',
                fontWeight: 'bold',
                color: '#212529',
                transition: 'color 0.3s ease',
                padding: '10px 15px',
                borderRadius: '6px'
            }} 
            to="/itinerary"
            onMouseEnter={(e) => e.target.style.color = '#007bff'}
            onMouseLeave={(e) => e.target.style.color = '#212529'}
            >Itinerary</Link>
        </div>
        
        {/* Authentication Section */}
        <div style={{
            display: "flex",
            alignItems: "center",
            gap: "16px",
            marginRight: "20px"
        }}>
            {user ? (
                <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px"
                }}>
                    <span style={{
                        fontSize: '16px',
                        color: '#495057',
                        fontWeight: '500'
                    }}>
                        Welcome, {user.firstName || user.email}
                    </span>
                    <button
                        onClick={handleLogout}
                        style={{
                            background: 'transparent',
                            border: '2px solid #dc3545',
                            color: '#dc3545',
                            padding: '8px 16px',
                            borderRadius: '6px',
                            fontSize: '14px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.backgroundColor = '#dc3545';
                            e.target.style.color = 'white';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.backgroundColor = 'transparent';
                            e.target.style.color = '#dc3545';
                        }}
                    >
                        Logout
                    </button>
                </div>
            ) : (
                <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px"
                }}>
                    <Link 
                        to="/login"
                        style={{
                            textDecoration: 'none',
                            fontSize: '16px',
                            fontWeight: '600',
                            color: '#007bff',
                            padding: '8px 16px',
                            borderRadius: '6px',
                            border: '2px solid #007bff',
                            transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.backgroundColor = '#007bff';
                            e.target.style.color = 'white';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.backgroundColor = 'transparent';
                            e.target.style.color = '#007bff';
                        }}
                    >
                        Login
                    </Link>
                    <Link 
                        to="/signup"
                        style={{
                            textDecoration: 'none',
                            fontSize: '16px',
                            fontWeight: '600',
                            color: 'white',
                            backgroundColor: '#007bff',
                            padding: '8px 16px',
                            borderRadius: '6px',
                            transition: 'all 0.3s ease'
                        }}
                        onMouseEnter={(e) => {
                            e.target.style.backgroundColor = '#0056b3';
                            e.target.style.transform = 'translateY(-1px)';
                        }}
                        onMouseLeave={(e) => {
                            e.target.style.backgroundColor = '#007bff';
                            e.target.style.transform = 'translateY(0)';
                        }}
                    >
                        Sign Up
                    </Link>
                </div>
            )}
        </div>
        
        <form onSubmit={handleSearchSubmit} style={{position: 'relative'}}>
            <input 
                type="search" 
                name="city_query" 
                placeholder={isLoading ? "Loading cities..." : "Search cities..."}
                value={searchQuery}
                onChange={handleInputChange}
                onClick={handleInputClick}
                autoComplete="off"
                disabled={isLoading}
                style={{
                    fontSize: '18px',
                    padding: '12px 16px',
                    border: '2px solid #dee2e6',
                    borderRadius: '8px',
                    width: '300px',
                    outline: 'none',
                    transition: 'border-color 0.3s ease'
                }}
                onFocus={(e) => e.target.style.borderColor = '#007bff'}
                onBlur={(e) => {
                    e.target.style.borderColor = '#dee2e6';
                    handleInputBlur();
                }}
            />
            {showDropdown && !isLoading && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                backgroundColor: 'white',
                border: '2px solid #dee2e6',
                borderRadius: '8px',
                maxHeight: '250px',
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
                      padding: '12px 16px',
                      cursor: 'pointer',
                      borderBottom: '1px solid #eee',
                      fontSize: '16px',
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
                disabled={isLoading}
                style={{
                    fontSize: '18px',
                    padding: '12px 20px',
                    marginLeft: '10px',
                    border: 'none',
                    borderRadius: '8px',
                    backgroundColor: '#007bff',
                    color: 'white',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease',
                    fontWeight: 'bold'
                }}
                onMouseEnter={(e) => {
                    if (!isLoading) {
                        e.target.style.backgroundColor = '#0056b3';
                        e.target.style.transform = 'scale(1.05)';
                    }
                }}
                onMouseLeave={(e) => {
                    if (!isLoading) {
                        e.target.style.backgroundColor = '#007bff';
                        e.target.style.transform = 'scale(1)';
                    }
                }}
            >Search</button>
        </form>
        {user && (
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginLeft: "24px" }}>
                <span style={{ fontSize: "16px", fontWeight: "bold", color: "#212529" }}>
                    {user.username}
                </span>
                <button
                    onClick={() => navigate('/changePassword')}
                    style={{
                        fontSize: "16px",
                        padding: "10px 16px",
                        border: "none",
                        borderRadius: "8px",
                        backgroundColor: "#6c757d",
                        color: "white",
                        cursor: "pointer",
                        fontWeight: "bold",
                        transition: "all 0.3s ease",
                        boxShadow: "0 2px 4px rgba(0,0,0,0.2)"
                    }}
                    onMouseEnter={(e) => { e.target.style.backgroundColor = '#545b62'; e.target.style.transform = 'scale(1.05)'; }}
                    onMouseLeave={(e) => { e.target.style.backgroundColor = '#6c757d'; e.target.style.transform = 'scale(1)'; }}
                >
                    Change Password
                </button>
                <button
                    onClick={handleLogout}
                    style={{
                        fontSize: "16px",
                        padding: "10px 16px",
                        border: "none",
                        borderRadius: "8px",
                        backgroundColor: "#e52207",
                        color: "white",
                        cursor: "pointer",
                        fontWeight: "bold",
                        transition: "all 0.3s ease",
                        boxShadow: "0 2px 4px rgba(0,0,0,0.2)"
                    }}
                    onMouseEnter={(e) => { e.target.style.backgroundColor = '#b51a06'; e.target.style.transform = 'scale(1.05)'; }}
                    onMouseLeave={(e) => { e.target.style.backgroundColor = '#e52207'; e.target.style.transform = 'scale(1)'; }}
                >
                    Logout
                </button>
            </div>
        )}
     </div>
  );
};

export default Appbar;