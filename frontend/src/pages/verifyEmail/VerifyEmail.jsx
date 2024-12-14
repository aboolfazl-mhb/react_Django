import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { postData } from "../../services/api"; // Import the postData function

const VerifyEmail = () => {
	const navigate = useNavigate();
	const location = useLocation();

	// Get the email from the location state
	const email = location.state?.email;

	// State management for the verification code
	const [verificationCode, setVerificationCode] = useState("");
	const [errorMessage, setErrorMessage] = useState("");

	useEffect(() => {
		// Redirect back to Signup if email is missing
		if (!email) {
			setErrorMessage(
				"ایمیل نامعتبر است. لطفاً ثبت نام را دوباره انجام دهید."
			);
			setTimeout(() => navigate("/signup"), 3000); // Redirect to signup after 3 seconds
		}
	}, [email, navigate]);

	const handleVerify = async () => {
		if (!email) return;

		try {
			// Send verification request to the backend
			const requestData = {
				email,
				verification_code: verificationCode,
			};

			await postData("users/verify-email/", requestData);

			// If successful, navigate to the home page
			alert("ایمیل با موفقیت تایید شد!");
			navigate("/home");
		} catch (error) {
			console.error("Email verification failed:", error);
			setErrorMessage("کد تایید نامعتبر است یا مشکلی وجود دارد.");
		}
	};

	return (
		<div className="font-Dana flex flex-col items-center justify-center min-h-screen bg-gray-100 p-6">
			{/* Main Content */}
			<div className="w-full max-w-md bg-white p-6 shadow rounded-lg">
				{/* Title */}
				<div className="text-center mb-4">
					<h2 className="text-xl font-bold text-blue-600">
						تایید ایمیل
					</h2>
				</div>

				{/* Error Message */}
				{errorMessage && (
					<div className="text-red-600 text-center mb-4">
						{errorMessage}
					</div>
				)}

				{/* Verification Code Input */}
				{email && (
					<>
						<div className="text-center mb-6">
							<p className="text-sm text-gray-500">
								کد تایید ارسال‌شده به ایمیل{" "}
								<span className="font-bold">{email}</span> را
								وارد کنید.
							</p>
						</div>
						<div className="mb-4">
							<input
								type="text"
								placeholder="کد تأیید"
								value={verificationCode}
								onChange={(e) =>
									setVerificationCode(e.target.value)
								}
								className="w-full p-3 border rounded-md bg-gray-50 text-right placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>

						{/* Verify Button */}
						<button
							onClick={handleVerify}
							disabled={!verificationCode}
							className={`w-full py-3 text-white rounded-md ${
								verificationCode
									? "bg-blue-600 hover:bg-blue-700"
									: "bg-gray-300 cursor-not-allowed"
							}`}
						>
							تأیید ایمیل
						</button>
					</>
				)}
			</div>
		</div>
	);
};

export default VerifyEmail;
