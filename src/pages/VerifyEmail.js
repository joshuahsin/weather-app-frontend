import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";

const VerifyEmail = () => {
    const [code, setCode] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const email = location.state?.email;

    useEffect(() => {
        if (!email) {
            navigate('/signup', { replace: true });
        }
    }, [email, navigate]);

    if (!email) return null;

    const handleVerify = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const res = await fetch(
                `http://localhost:8080/weatherCities/verifyEmail?email=${encodeURIComponent(email)}&code=${encodeURIComponent(code)}`,
                { method: 'POST' }
            );

            if (res.ok) {
                navigate('/login');
            } else {
                const errorData = await res.json().catch(() => ({}));
                const detail = errorData.detail || errorData.message || "";

                if (res.status === 410) {
                    setError("Your verification code has expired. Please register again.");
                } else if (res.status === 400) {
                    setError("Invalid verification code. Please check and try again.");
                } else if (res.status === 404) {
                    setError("No pending registration found for this email. Please register again.");
                } else {
                    setError(detail || "Verification failed. Please try again.");
                }
            }
        } catch (err) {
            setError("Unable to connect to server.");
        } finally {
            setIsLoading(false);
        }
    };

    const isExpiredOrNotFound = error.includes("expired") || error.includes("No pending");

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
                    marginBottom: "10px"
                }}>
                    Verify Email
                </h1>

                <p style={{
                    textAlign: "center",
                    color: "#6c757d",
                    fontSize: "15px",
                    marginBottom: "30px"
                }}>
                    A 6-digit code was sent to<br />
                    <strong style={{ color: "#212529" }}>{email}</strong>
                </p>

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
                        {isExpiredOrNotFound && (
                            <div style={{ marginTop: "8px" }}>
                                <Link to="/signup" style={{ color: "#721c24", fontWeight: "bold" }}>
                                    Back to Sign Up
                                </Link>
                            </div>
                        )}
                    </div>
                )}

                <form onSubmit={handleVerify}>
                    <div style={{ marginBottom: "28px" }}>
                        <label style={{
                            display: "block",
                            marginBottom: "6px",
                            fontWeight: "bold",
                            color: "#212529",
                            fontSize: "15px"
                        }}>
                            Verification Code
                        </label>
                        <input
                            type="text"
                            value={code}
                            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="000000"
                            maxLength={6}
                            required
                            style={{
                                width: "100%",
                                fontSize: "28px",
                                padding: "12px",
                                border: "2px solid #dee2e6",
                                borderRadius: "8px",
                                outline: "none",
                                boxSizing: "border-box",
                                textAlign: "center",
                                letterSpacing: "12px",
                                fontWeight: "bold",
                                transition: "border-color 0.3s ease"
                            }}
                            onFocus={(e) => e.target.style.borderColor = '#007bff'}
                            onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading || code.length !== 6}
                        style={{
                            width: "100%",
                            fontSize: "18px",
                            padding: "12px",
                            border: "none",
                            borderRadius: "8px",
                            backgroundColor: (isLoading || code.length !== 6) ? "#6c757d" : "#007bff",
                            color: "white",
                            cursor: (isLoading || code.length !== 6) ? "not-allowed" : "pointer",
                            fontWeight: "bold",
                            transition: "all 0.3s ease",
                            boxShadow: "0 2px 4px rgba(0,0,0,0.2)"
                        }}
                        onMouseEnter={(e) => { if (!isLoading && code.length === 6) { e.target.style.backgroundColor = '#0056b3'; e.target.style.transform = 'scale(1.02)'; } }}
                        onMouseLeave={(e) => { if (!isLoading && code.length === 6) { e.target.style.backgroundColor = '#007bff'; e.target.style.transform = 'scale(1)'; } }}
                    >
                        {isLoading ? "Verifying..." : "Verify"}
                    </button>
                </form>

                <p style={{ textAlign: "center", marginTop: "24px", color: "#6c757d", fontSize: "15px" }}>
                    Wrong email?{' '}
                    <Link to="/signup" style={{ color: "#007bff", textDecoration: "none", fontWeight: "bold" }}>
                        Back to Sign Up
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default VerifyEmail;
