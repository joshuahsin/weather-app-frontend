import { useState } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";

const ChangePassword = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const storedUser = JSON.parse(localStorage.getItem('user'));
    const [username, setUsername] = useState(location.state?.username || storedUser?.username || "");
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const fromForgotPassword = location.state?.fromForgotPassword || false;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (newPassword !== confirmPassword) {
            setError("New passwords do not match.");
            return;
        }

        if (newPassword === currentPassword) {
            setError("New password must be different from your current password.");
            return;
        }

        setIsLoading(true);

        try {
            // Step 1: verify current password
            const loginRes = await fetch('http://localhost:8080/weatherCities/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password: currentPassword })
            });
            const valid = await loginRes.json();

            if (!valid) {
                setError("Current password is incorrect.");
                setIsLoading(false);
                return;
            }

            // Step 2: get user ID
            const userRes = await fetch(`http://localhost:8080/weatherCities/getUserByUsername?username=${encodeURIComponent(username)}`);
            const user = await userRes.json();

            // Step 3: update password
            const updateRes = await fetch(`http://localhost:8080/weatherCities/changePassword/${user.id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ newPassword })
            });

            if (updateRes.ok) {
                localStorage.removeItem('user');
                navigate('/login');
            } else {
                setError("Failed to update password. Please try again.");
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
                    marginBottom: "10px"
                }}>
                    Change Password
                </h1>

                {fromForgotPassword && (
                    <div style={{
                        backgroundColor: "#d1ecf1",
                        color: "#0c5460",
                        padding: "12px 16px",
                        borderRadius: "8px",
                        marginBottom: "20px",
                        border: "1px solid #bee5eb",
                        fontSize: "14px"
                    }}>
                        A temporary password was sent to your email. Enter it as your current password below.
                    </div>
                )}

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

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: "20px" }}>
                        <label style={labelStyle}>Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            readOnly={!!storedUser}
                            style={{
                                ...inputStyle,
                                backgroundColor: storedUser ? "#f8f9fa" : "white",
                                cursor: storedUser ? "default" : "text"
                            }}
                            onFocus={(e) => { if (!storedUser) e.target.style.borderColor = '#007bff'; }}
                            onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                        />
                    </div>

                    <div style={{ marginBottom: "20px" }}>
                        <label style={labelStyle}>Current Password</label>
                        <input
                            type="password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            required
                            style={inputStyle}
                            onFocus={(e) => e.target.style.borderColor = '#007bff'}
                            onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                        />
                    </div>

                    <div style={{ marginBottom: "20px" }}>
                        <label style={labelStyle}>New Password</label>
                        <input
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            required
                            style={inputStyle}
                            onFocus={(e) => e.target.style.borderColor = '#007bff'}
                            onBlur={(e) => e.target.style.borderColor = '#dee2e6'}
                        />
                    </div>

                    <div style={{ marginBottom: "28px" }}>
                        <label style={labelStyle}>Confirm New Password</label>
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
                        {isLoading ? "Updating..." : "Update Password"}
                    </button>
                </form>

                <p style={{ textAlign: "center", marginTop: "24px", color: "#6c757d", fontSize: "15px" }}>
                    <Link
                        to={storedUser ? "/" : "/login"}
                        style={{ color: "#007bff", textDecoration: "none", fontWeight: "bold" }}
                    >
                        Cancel
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default ChangePassword;
