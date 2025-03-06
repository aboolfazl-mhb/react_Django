import React from "react";
import { useNavigate } from "react-router-dom";

const LoginSignup = () => {
	const navigate = useNavigate();

	return (
		<div className="font-Dana flex items-center justify-center min-h-screen bg-gray-100 p-6">
			<div className="w-full max-w-md text-center">
				{/* Title */}
				<h1 className="text-2xl font-bold text-blue-600 mb-8">
					Leitner Box
				</h1>

				{/* Login Button */}
				<button
					onClick={() => navigate("/login")}
					className="w-full py-3 mb-4 text-lg font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
				>
					Login
				</button>

				{/* Signup Button */}
				<button
					onClick={() => navigate("/signup")}
					className="w-full py-3 text-lg font-bold text-blue-600 border-2 border-blue-600 rounded-lg hover:bg-blue-50"
				>
					Sign Up
				</button>
			</div>
		</div>
	);
};

export default LoginSignup;
