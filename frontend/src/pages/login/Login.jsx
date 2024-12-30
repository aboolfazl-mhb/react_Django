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
			const response = await axios.post("auth/jwt/login/", {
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
					<h2 className="text-xl font-bold text-gray-700">
						خوش آمدید
					</h2>
					<p className="text-sm text-gray-500">
						با حساب خود وارد شوید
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
						placeholder="نام کاربری"
						value={userName}
						onChange={(e) => setUserName(e.target.value)}
						className="w-full p-3 border rounded-md bg-gray-50 text-right placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>

				{/* Password Field */}
				<div className="mb-4 relative">
					<input
						type={isPasswordVisible ? "text" : "password"}
						id="password"
						placeholder="رمز عبور"
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						className="w-full p-3 border rounded-md bg-gray-50 text-right placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
					<button
						type="button"
						onClick={() => setIsPasswordVisible(!isPasswordVisible)}
						className="absolute top-4 left-3 text-gray-500"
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
					{isLoading ? "در حال ورود..." : "ورود"}
				</button>

				{/* Links */}
				<div className="flex justify-between items-center mt-4">
					<a
						href="https://apiweb.flashcardleitner.com/password-reset/"
						className="text-sm text-blue-600 hover:underline cursor-pointer"
					>
						رمز عبور خود را فراموش کرده اید؟
					</a>
					<button
						onClick={() => navigate("/signup")}
						className="text-sm text-blue-600 hover:underline"
					>
						ثبت نام
					</button>
				</div>
			</div>
		</div>
	);
};

export default Login;
