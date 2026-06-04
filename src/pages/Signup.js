import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const Signup = () => {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleSignup = async (e) => {
        e.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        setIsLoading(true);

        try {
            const res = await fetch('http://localhost:8080/weatherCities/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, password, role: 'USER' })
            });

            if (res.ok) {
                navigate('/verifyEmail', { state: { email } });
            } else {
                const errorData = await res.json().catch(() => ({}));
                const detail = errorData.detail || errorData.message || "";
                if (res.status === 409) {
                    setError(detail || "Username or email is already in use.");
                } else {
                    setError(detail || "Registration failed. Please try again.");
                }
            }
        } catch (err) {
            setError("Unable to connect to server.");
        } finally {
            setIsLoading(false);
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
                    Sign Up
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

                <form onSubmit={handleSignup}>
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

                    <div style={{ marginBottom: "20px" }}>
                        <label style={labelStyle}>Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            style={inputStyle}
                            onFocus={(e) => e.target.style.borderColor = '#007bff'}
                            onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                        />
                    </div>

                    <div style={{ marginBottom: "20px" }}>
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

                    <div style={{ marginBottom: "28px" }}>
                        <label style={labelStyle}>Confirm Password</label>
                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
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
                        {isLoading ? "Signing up..." : "Sign Up"}
                    </button>
                </form>

                <p style={{ textAlign: "center", marginTop: "24px", color: "#6c757d", fontSize: "15px" }}>
                    Already have an account?{' '}
                    <Link to="/login" style={{ color: "#007bff", textDecoration: "none", fontWeight: "bold" }}>
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Signup;
