import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { MdVisibility, MdVisibilityOff } from "react-icons/md";
import { postData } from "../../services/api"; // Import the postData function

const Signup = () => {
	const navigate = useNavigate();

	// State management for inputs
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [isPasswordVisible, setIsPasswordVisible] = useState(false);
	const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
		useState(false);
	const [errorMessage, setErrorMessage] = useState("");
	const [successMessage, setSuccessMessage] = useState("");
	const [isLoading, setIsLoading] = useState(false);

	// Validate input fields
	const validateInputs = () => {
		return (
			firstName &&
			lastName &&
			email &&
			password &&
			confirmPassword &&
			password === confirmPassword &&
			password.length >= 10 &&
			/[A-Z]/.test(password) &&
			/[a-z]/.test(password) &&
			/\d/.test(password)
		);
	};

	// Handle Signup
	const handleSignup = async () => {
		setIsLoading(true);
		setErrorMessage("");
		setSuccessMessage("");

		try {
			const requestData = {
				email,
				password,
				confirm_password: confirmPassword,
				name: firstName,
				last_name: lastName,
			};

			// Send the signup request to the backend
			await axios.post("users/register/", requestData);

			setSuccessMessage("ثبت نام با موفقیت انجام شد!");
			setTimeout(
				() => navigate("/verify-email", { state: { email } }),
				2000
			); // Pass email to VerifyEmail
		} catch (error) {
			console.error("Signup failed:", error);
			setErrorMessage("ثبت نام ناموفق بود. لطفاً اطلاعات را بررسی کنید.");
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
						به ما بپیوندید
					</h2>
					<p className="text-sm text-gray-500">
						لطفا اطلاعات خود را وارد کنید
					</p>
				</div>

				{/* Error Message */}
				{errorMessage && (
					<div className="text-red-600 text-center mb-4">
						{errorMessage}
					</div>
				)}

				{/* Success Message */}
				{successMessage && (
					<div className="text-green-600 text-center mb-4">
						{successMessage}
					</div>
				)}

				{/* Input Fields */}
				<div className="mb-4">
					<input
						type="text"
						placeholder="نام"
						value={firstName}
						onChange={(e) => setFirstName(e.target.value)}
						className="w-full p-3 border rounded-md bg-gray-50 text-right placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>
				<div className="mb-4">
					<input
						type="text"
						placeholder="نام خانوادگی"
						value={lastName}
						onChange={(e) => setLastName(e.target.value)}
						className="w-full p-3 border rounded-md bg-gray-50 text-right placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>
				<div className="mb-4">
					<input
						type="email"
						placeholder="ایمیل"
						value={email}
						onChange={(e) => setEmail(e.target.value)}
						className="w-full p-3 border rounded-md bg-gray-50 text-right placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>
				<div className="mb-4 relative">
					<input
						type={isPasswordVisible ? "text" : "password"}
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
						{isPasswordVisible ? (
							<MdVisibility />
						) : (
							<MdVisibilityOff />
						)}
					</button>
				</div>
				<div className="mb-4 relative">
					<input
						type={isConfirmPasswordVisible ? "text" : "password"}
						placeholder="تکرار رمز عبور"
						value={confirmPassword}
						onChange={(e) => setConfirmPassword(e.target.value)}
						className="w-full p-3 border rounded-md bg-gray-50 text-right placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
					<button
						type="button"
						onClick={() =>
							setIsConfirmPasswordVisible(
								!isConfirmPasswordVisible
							)
						}
						className="absolute top-4 left-3 text-gray-500"
					>
						{isConfirmPasswordVisible ? (
							<MdVisibility />
						) : (
							<MdVisibilityOff />
						)}
					</button>
				</div>
				<p className="text-sm text-gray-500 mb-4 text-right">
					* رمز عبور باید حداقل ۱۰ کاراکتر، شامل حروف بزرگ، حروف کوچک
					و عدد باشد.
				</p>

				{/* Signup Button */}
				<button
					onClick={handleSignup}
					disabled={!validateInputs() || isLoading}
					className={`w-full py-3 text-white rounded-md ${
						validateInputs() && !isLoading
							? "bg-blue-600 hover:bg-blue-700"
							: "bg-gray-300 cursor-not-allowed"
					}`}
				>
					{isLoading ? "در حال ثبت نام..." : "ثبت نام"}
				</button>

				{/* Links */}
				<div className="flex justify-center items-center mt-4 gap-x-2">
					<button
						onClick={() => navigate("/login")}
						className="text-sm text-blue-600 hover:underline ml-2"
					>
						ورود
					</button>
					<p className="text-sm text-gray-600">
						قبلاً ثبت نام کرده‌اید؟
					</p>
				</div>
			</div>
		</div>
	);
};

export default Signup;
