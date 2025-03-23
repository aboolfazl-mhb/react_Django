import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { MdVisibility, MdVisibilityOff, MdClose } from "react-icons/md";
import { postData } from "../../services/api"; // Import the postData function

const InstructionsModal = ({ isOpen, onClose }) => {
	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 z-50 overflow-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
			<div
				className="bg-white rounded-lg w-full max-w-2xl transform transition-all"
				style={{ direction: "rtl" }}
			>
				<div className="p-6">
					{/* Header */}
					<div className="flex items-center justify-between mb-4">
						<button
							onClick={onClose}
							className="text-gray-400 hover:text-gray-600"
						>
							<MdClose size={24} />
						</button>
						<h2 className="text-xl font-bold text-blue-600">
							توجه 🤚
						</h2>
					</div>

					<div className="border-b border-gray-200 mb-4" />

					{/* Content */}
					<div className="space-y-4 overflow-y-auto max-h-[60vh]">
						<h3 className="text-lg font-bold">زبان آموز گرامی:</h3>
						<p className="text-gray-600">
							لطفا، جهت ثبت نام راحت و بدون مشکل موارد زیر را
							رعایت کنید.
						</p>

						{/* Instructions */}
						<div className="space-y-3">
							{[
								"لطفا First Name - Last Name را با حروف انگلیسی وارد کنید",
								"از یک Email معتبر استفاده کنید که در صورت فراموشی رمز قابل دسترسی باشد",
								"پسورد شما باید حداقل 10 رقم باشد- متشکل از حروف بزرگ و کوچک و اعداد مثلا\n@123456wwWer$",
								"ترجیحا بدون فیلتر شکن با سیستم فلش کارت کار کنید.",
								"اگر Code دریافت نکردید - حتما فولدر Spam را در ایمیل خودتان بررسی کنید.",
								"بعد از ثبت نام و ورود به صفحه اولیه وبسایت، برای دسترسی به فلش کارت های آماده باید Email خودتان را برای من ارسال کنید تا تایید شود و دسترسی به فلش کارت های تهیه شده برای شما باز شود.",
								"حتما، ویدئوی آموزشی طریقه استفاده Flash Cards و سازوکار Leitner System و توضیحات Voice که بعد از تایید ایمیل برای شما ارسال می شود را با دقت بررسی و مطالعه کنید.",
							].map((instruction, index) => (
								<div
									key={index}
									className="flex items-start gap-2"
								>
									<span className="text-xl ml-2">🗯</span>
									<p className="text-gray-700 flex-1">
										{instruction}
									</p>
								</div>
							))}
						</div>
					</div>

					{/* Button */}
					<button
						onClick={onClose}
						className="w-full mt-6 bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
					>
						متوجه شدم
					</button>
				</div>
			</div>
		</div>
	);
};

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

	const [showInstructions, setShowInstructions] = useState(true);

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
			await postData("users/register/", requestData);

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
					<h2 className="text-xl font-bold text-gray-700">Join Us</h2>
					<p className="text-sm text-gray-500">
						Please enter your details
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
						placeholder="First Name"
						value={firstName}
						onChange={(e) => setFirstName(e.target.value)}
						className="w-full p-3 border rounded-md bg-gray-50 text-مثبف placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>
				<div className="mb-4">
					<input
						type="text"
						placeholder="Last Name"
						value={lastName}
						onChange={(e) => setLastName(e.target.value)}
						className="w-full p-3 border rounded-md bg-gray-50 text-مثبف placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>
				<div className="mb-4">
					<input
						type="email"
						placeholder="Email"
						value={email}
						onChange={(e) => setEmail(e.target.value)}
						className="w-full p-3 border rounded-md bg-gray-50 text-مثبف placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
				</div>
				{/* Password Field */}
				<div className="mb-4 relative">
					<input
						type={isPasswordVisible ? "text" : "password"}
						placeholder="Password"
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						className="w-full p-3 border rounded-md bg-gray-50 text-left placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
					<button
						type="button"
						onClick={() => setIsPasswordVisible(!isPasswordVisible)}
						className="absolute top-1/2 right-3 transform -translate-y-1/2 text-gray-500"
					>
						{isPasswordVisible ? (
							<MdVisibility />
						) : (
							<MdVisibilityOff />
						)}
					</button>
				</div>

				{/* Confirm Password Field */}
				<div className="mb-4 relative">
					<input
						type={isConfirmPasswordVisible ? "text" : "password"}
						placeholder="Confirm Password"
						value={confirmPassword}
						onChange={(e) => setConfirmPassword(e.target.value)}
						className="w-full p-3 border rounded-md bg-gray-50 text-left placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
					/>
					<button
						type="button"
						onClick={() =>
							setIsConfirmPasswordVisible(
								!isConfirmPasswordVisible
							)
						}
						className="absolute top-1/2 right-3 transform -translate-y-1/2 text-gray-500"
					>
						{isConfirmPasswordVisible ? (
							<MdVisibility />
						) : (
							<MdVisibilityOff />
						)}
					</button>
				</div>
				<p className="text-sm text-gray-500 mb-4 text-مثبف">
					Password must be at least 10 characters, includeing *
					uppercase, lowercase, and a number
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
					{isLoading ? "در حال ثبت نام..." : "Sign Up"}
				</button>

				{/* Links */}
				<div className="flex justify-center items-center mt-4 gap-x-2">
					<p className="text-sm text-gray-600">Already registered?</p>
					<button
						onClick={() => navigate("/login")}
						className="text-sm text-blue-600 hover:underline ml-2"
					>
						Login
					</button>
				</div>
			</div>

			<InstructionsModal
				isOpen={showInstructions}
				onClose={() => setShowInstructions(false)}
			/>
		</div>
	);
};

export default Signup;
