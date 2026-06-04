import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const Login = () => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [showForgot, setShowForgot] = useState(false);
    const [forgotEmail, setForgotEmail] = useState("");
    const [forgotError, setForgotError] = useState("");
    const [forgotLoading, setForgotLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const validRes = await fetch('http://localhost:8080/weatherCities/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const valid = await validRes.json();

            if (valid) {
                const userRes = await fetch(`http://localhost:8080/weatherCities/getUserByUsername?username=${encodeURIComponent(username)}`);
                const user = await userRes.json();
                localStorage.setItem('user', JSON.stringify({ id: user.id, username: user.username }));
                navigate('/');
            } else {
                setError("Invalid username or password.");
            }
        } catch (err) {
            setError("Unable to connect to server.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleForgotPassword = async (e) => {
        e.preventDefault();
        setForgotError("");
        setForgotLoading(true);

        try {
            const userRes = await fetch(`http://localhost:8080/weatherCities/getUserByEmail?email=${encodeURIComponent(forgotEmail)}`);
            if (!userRes.ok) {
                setForgotError("No account found with that email address.");
                setForgotLoading(false);
                return;
            }
            const user = await userRes.json();

            await fetch(`http://localhost:8080/weatherCities/forgotPassword?email=${encodeURIComponent(forgotEmail)}`, { method: 'POST' });

            navigate('/changePassword', { state: { username: user.username, fromForgotPassword: true } });
        } catch (err) {
            setForgotError("Unable to connect to server.");
        } finally {
            setForgotLoading(false);
        }
    };

    const inputStyle = {
        width: "100%",
        fontSize: "16px",
        padding: "12px",
        border: "2px solid #dee2e6",
        borderRadius: "8px",
        outline: "none",
        boxSizing: "border-box",
        transition: "border-color 0.3s ease"
    };

    const labelStyle = {
        display: "block",
        marginBottom: "6px",
        fontWeight: "bold",
        color: "#212529",
        fontSize: "15px"
    };

    return (
        <div style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "100vh",
            padding: "20px"
        }}>
            <div style={{
                backgroundColor: "white",
                padding: "40px",
                borderRadius: "12px",
                boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
                border: "2px solid #dee2e6",
                width: "100%",
                maxWidth: "420px"
            }}>
                <h1 style={{
                    fontSize: "2.5em",
                    fontWeight: "bold",
                    color: "#212529",
                    textShadow: "2px 2px 4px rgba(0,0,0,0.1)",
                    textAlign: "center",
                    marginBottom: "30px"
                }}>
                    Login
                </h1>

                {error && (
                    <div style={{
                        backgroundColor: "#f8d7da",
                        color: "#721c24",
                        padding: "12px 16px",
                        borderRadius: "8px",
                        marginBottom: "20px",
                        border: "1px solid #f5c6cb",
                        fontSize: "15px"
                    }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin}>
                    <div style={{ marginBottom: "20px" }}>
                        <label style={labelStyle}>Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            style={inputStyle}
                            onFocus={(e) => e.target.style.borderColor = '#007bff'}
                            onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                        />
                    </div>

                    <div style={{ marginBottom: "28px" }}>
                        <label style={labelStyle}>Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={inputStyle}
                            onFocus={(e) => e.target.style.borderColor = '#007bff'}
                            onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        style={{
                            width: "100%",
                            fontSize: "18px",
                            padding: "12px",
                            border: "none",
                            borderRadius: "8px",
                            backgroundColor: isLoading ? "#6c757d" : "#007bff",
                            color: "white",
                            cursor: isLoading ? "not-allowed" : "pointer",
                            fontWeight: "bold",
                            transition: "all 0.3s ease",
                            boxShadow: "0 2px 4px rgba(0,0,0,0.2)"
                        }}
                        onMouseEnter={(e) => { if (!isLoading) { e.target.style.backgroundColor = '#0056b3'; e.target.style.transform = 'scale(1.02)'; } }}
                        onMouseLeave={(e) => { if (!isLoading) { e.target.style.backgroundColor = '#007bff'; e.target.style.transform = 'scale(1)'; } }}
                    >
                        {isLoading ? "Logging in..." : "Login"}
                    </button>
                </form>

                <p style={{ textAlign: "center", marginTop: "24px", color: "#6c757d", fontSize: "15px" }}>
                    Don't have an account?{' '}
                    <Link to="/signup" style={{ color: "#007bff", textDecoration: "none", fontWeight: "bold" }}>
                        Sign Up
                    </Link>
                </p>

                <div style={{ borderTop: "1px solid #dee2e6", marginTop: "20px", paddingTop: "20px" }}>
                    <p style={{ textAlign: "center", margin: "0 0 12px 0", color: "#6c757d", fontSize: "15px" }}>
                        <button
                            type="button"
                            onClick={() => { setShowForgot(!showForgot); setForgotError(""); setForgotEmail(""); }}
                            style={{
                                background: "none",
                                border: "none",
                                color: "#007bff",
                                fontWeight: "bold",
                                fontSize: "15px",
                                cursor: "pointer",
                                padding: 0
                            }}
                        >
                            Forgot Password?
                        </button>
                    </p>

                    {showForgot && (
                        <form onSubmit={handleForgotPassword}>
                            {forgotError && (
                                <div style={{
                                    backgroundColor: "#f8d7da",
                                    color: "#721c24",
                                    padding: "10px 14px",
                                    borderRadius: "8px",
                                    marginBottom: "12px",
                                    border: "1px solid #f5c6cb",
                                    fontSize: "14px"
                                }}>
                                    {forgotError}
                                </div>
                            )}
                            <div style={{ marginBottom: "12px" }}>
                                <label style={{ display: "block", marginBottom: "6px", fontWeight: "bold", color: "#212529", fontSize: "14px" }}>
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    value={forgotEmail}
                                    onChange={(e) => setForgotEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    required
                                    style={{ width: "100%", fontSize: "15px", padding: "10px 12px", border: "2px solid #dee2e6", borderRadius: "8px", outline: "none", boxSizing: "border-box", transition: "border-color 0.3s ease" }}
                                    onFocus={(e) => e.target.style.borderColor = '#007bff'}
                                    onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                                />
                            </div>
                            <button
                                type="submit"
                                disabled={forgotLoading}
                                style={{
                                    width: "100%",
                                    fontSize: "16px",
                                    padding: "10px",
                                    border: "none",
                                    borderRadius: "8px",
                                    backgroundColor: forgotLoading ? "#6c757d" : "#538200",
                                    color: "white",
                                    cursor: forgotLoading ? "not-allowed" : "pointer",
                                    fontWeight: "bold",
                                    transition: "all 0.3s ease",
                                    boxShadow: "0 2px 4px rgba(0,0,0,0.2)"
                                }}
                                onMouseEnter={(e) => { if (!forgotLoading) { e.target.style.backgroundColor = '#3d6200'; e.target.style.transform = 'scale(1.02)'; } }}
                                onMouseLeave={(e) => { if (!forgotLoading) { e.target.style.backgroundColor = '#538200'; e.target.style.transform = 'scale(1)'; } }}
                            >
                                {forgotLoading ? "Sending..." : "Send Temporary Password"}
                            </button>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Login;
