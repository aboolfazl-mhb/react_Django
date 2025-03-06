import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { MdVisibility, MdVisibilityOff } from "react-icons/md";
// files
import { postData } from "../../services/api";

const Login = () => {
	const navigate = useNavigate();

	// State management
	const [userName, setUserName] = useState("");
	const [password, setPassword] = useState("");
	const [isPasswordVisible, setIsPasswordVisible] = useState(false);
	const [errorMessage, setErrorMessage] = useState("");
	const [isLoading, setIsLoading] = useState(false);

	// Handle login
	const handleLogin = async () => {
		setIsLoading(true);
		setErrorMessage("");

		try {
			const response = await postData("auth/jwt/login/", {
				email: userName,
				password: password,
			});

			// Save the token in localStorage (or cookies)
			localStorage.setItem("authToken", response.access);

			// Navigate to the dashboard or home page
			navigate("/home");
		} catch (error) {
			console.error("Login failed:", error);
			setErrorMessage(".نام کاربری یا رمز عبور اشتباه است");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="font-Dana flex flex-col items-center justify-center min-h-screen bg-gray-100 p-6">
			{/* Main Content */}
			<div className="w-full max-w-md bg-white p-6 shadow rounded-lg">
				{/* Welcome Text */}
				<div className="text-center mb-6">
					<h2 className="text-xl font-bold text-gray-700">Welcome</h2>
					<p className="text-sm text-gray-500">
						Sign in to Your account
					</p>
				</div>

				{/* Error Message */}
				{errorMessage && (
					<div className="text-red-600 text-center mb-4">
						{errorMessage}
					</div>
				)}

				{/* Username Field */}
				<div className="mb-4">
					<input
						type="text"
						id="username"
						placeholder="Email"
						value={userName}
						onChange={(e) => setUserName(e.target.value)}
						className="w-full p-3 border rounded-md bg-gray-50 text-left placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>

				{/* Password Field */}
				<div className="mb-4 relative">
					<input
						type={isPasswordVisible ? "text" : "password"}
						id="password"
						placeholder="Password"
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						className="w-full p-3 pr-10 border rounded-md bg-gray-50 text-left placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
					<button
						type="button"
						onClick={() => setIsPasswordVisible(!isPasswordVisible)}
						className="absolute top-1/2 right-3 transform -translate-y-1/2 text-gray-500"
					>
						<span className="material-icons">
							{isPasswordVisible ? (
								<MdVisibility />
							) : (
								<MdVisibilityOff />
							)}
						</span>
					</button>
				</div>

				{/* Login Button */}
				<button
					onClick={handleLogin}
					disabled={!userName || !password || isLoading}
					className={`w-full py-3 text-white rounded-md ${
						userName && password && !isLoading
							? "bg-blue-600 hover:bg-blue-700"
							: "bg-gray-300 cursor-not-allowed"
					}`}
				>
					{isLoading ? "در حال ورود..." : "Login"}
				</button>

				{/* Links */}
				<div className="flex justify-between items-center mt-4">
					<a
						href="https://apiweb.flashcardleitner.com/password-reset/"
						className="text-sm text-blue-600 hover:underline cursor-pointer"
					>
						Forgot your password
					</a>
					<button
						onClick={() => navigate("/signup")}
						className="text-sm text-blue-600 hover:underline"
					>
						Sign Up
					</button>
				</div>
			</div>
		</div>
	);
};

export default Login;
