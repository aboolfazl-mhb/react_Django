// src/pages/auth/ForgotPassword.jsx

import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { postData } from "../../services/api";
import { MdVisibility, MdVisibilityOff } from "react-icons/md";

const ForgotPassword = () => {
	const navigate = useNavigate();

	// States
	const [step, setStep] = useState(1); // 1: email, 2: new password
	const [email, setEmail] = useState("");
	const [newPassword, setNewPassword] = useState("");
	const [confirmPassword, setConfirmPassword] = useState("");
	const [isPasswordVisible, setIsPasswordVisible] = useState(false);
	const [errorMessage, setErrorMessage] = useState("");
	const [isLoading, setIsLoading] = useState(false);

	// Handle email submission
	const handleEmailSubmit = async () => {
		setIsLoading(true);
		setErrorMessage("");

		try {
			// API call to send reset password email
			await postData("auth/forgot-password/", { email });
			setStep(2);
		} catch (error) {
			console.error("Email submission failed:", error);
			setErrorMessage("ایمیل وارد شده معتبر نیست");
		} finally {
			setIsLoading(false);
		}
	};

	// Handle password reset
	const handlePasswordReset = async () => {
		if (newPassword !== confirmPassword) {
			setErrorMessage("رمز عبور و تکرار آن یکسان نیستند");
			return;
		}

		setIsLoading(true);
		setErrorMessage("");

		try {
			// API call to reset password
			await postData("auth/reset-password/", {
				email,
				password: newPassword,
			});
			navigate("/login");
		} catch (error) {
			console.error("Password reset failed:", error);
			setErrorMessage("خطا در تغییر رمز عبور");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="font-Dana flex flex-col items-center justify-center min-h-screen bg-gray-100 p-6">
			<div className="w-full max-w-md bg-white p-6 shadow rounded-lg">
				{/* Header */}
				<div className="text-center mb-6">
					<h2 className="text-xl font-bold text-gray-700">
						{step === 1 ? "بازیابی رمز عبور" : "تغییر رمز عبور"}
					</h2>
					<p className="text-sm text-gray-500">
						{step === 1
							? "لطفا ایمیل خود را وارد کنید"
							: "رمز عبور جدید را وارد کنید"}
					</p>
				</div>

				{/* Error Message */}
				{errorMessage && (
					<div className="text-red-600 text-center mb-4">
						{errorMessage}
					</div>
				)}

				{step === 1 ? (
					// Email Step
					<>
						<div className="mb-4">
							<input
								type="email"
								placeholder="ایمیل"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								className="w-full p-3 border rounded-md bg-gray-50 text-right placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
						<button
							onClick={handleEmailSubmit}
							disabled={!email || isLoading}
							className={`w-full py-3 text-white rounded-md ${
								email && !isLoading
									? "bg-blue-600 hover:bg-blue-700"
									: "bg-gray-300 cursor-not-allowed"
							}`}
						>
							{isLoading ? "در حال ارسال..." : "ارسال"}
						</button>
					</>
				) : (
					// New Password Step
					<>
						<div className="mb-4 relative">
							<input
								type={isPasswordVisible ? "text" : "password"}
								placeholder="رمز عبور جدید"
								value={newPassword}
								onChange={(e) => setNewPassword(e.target.value)}
								className="w-full p-3 border rounded-md bg-gray-50 text-right placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
							/>
							<button
								type="button"
								onClick={() =>
									setIsPasswordVisible(!isPasswordVisible)
								}
								className="absolute top-4 left-3 text-gray-500"
							>
								{isPasswordVisible ? (
									<MdVisibility />
								) : (
									<MdVisibilityOff />
								)}
							</button>
						</div>
						<div className="mb-4">
							<input
								type={isPasswordVisible ? "text" : "password"}
								placeholder="تکرار رمز عبور جدید"
								value={confirmPassword}
								onChange={(e) =>
									setConfirmPassword(e.target.value)
								}
								className="w-full p-3 border rounded-md bg-gray-50 text-right placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
						<button
							onClick={handlePasswordReset}
							disabled={
								!newPassword ||
								!confirmPassword ||
								newPassword !== confirmPassword ||
								isLoading
							}
							className={`w-full py-3 text-white rounded-md ${
								newPassword &&
								confirmPassword &&
								newPassword === confirmPassword &&
								!isLoading
									? "bg-blue-600 hover:bg-blue-700"
									: "bg-gray-300 cursor-not-allowed"
							}`}
						>
							{isLoading ? "در حال ذخیره..." : "ذخیره رمز عبور"}
						</button>
					</>
				)}

				{/* Back to Login */}
				<div className="text-center mt-4">
					<button
						onClick={() => navigate("/login")}
						className="text-sm text-blue-600 hover:underline"
					>
						بازگشت به صفحه ورود
					</button>
				</div>
			</div>
		</div>
	);
};

export default ForgotPassword;
