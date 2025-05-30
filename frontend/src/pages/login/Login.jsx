import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { MdVisibility, MdVisibilityOff } from "react-icons/md";
import { FaVideo, FaQuestionCircle } from "react-icons/fa"; // اضافه کردن FaVideo و FaQuestionCircle
// files
import { postData, getData } from "../../services/api"; // اضافه کردن getData

// VideoTutorialModal Component
const VideoTutorialModal = ({
	isOpen,
	videoUrl,
	videoId,
	onClose,
	onReplay,
	onUnderstand,
}) => {
	const videoRef = useRef(null);
	const [videoEnded, setVideoEnded] = useState(false);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		// وقتی مودال باز می‌شود، فیلم را از اول پخش کنید
		if (isOpen && videoRef.current) {
			setIsLoading(true);
			videoRef.current.currentTime = 0;
			videoRef.current
				.play()
				.catch((err) => console.error("خطا در پخش ویدیو:", err));
		}
	}, [isOpen]);

	const handleVideoEnd = () => {
		setVideoEnded(true);
	};

	const handleReplay = () => {
		setVideoEnded(false);
		if (videoRef.current) {
			videoRef.current.currentTime = 0;
			videoRef.current
				.play()
				.catch((err) => console.error("خطا در پخش ویدیو:", err));
		}
		onReplay();
	};

	const handleVideoLoaded = () => {
		setIsLoading(false);
	};

	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
			<div className="bg-white rounded-lg overflow-hidden w-full max-w-md shadow-xl">
				<div className="relative">
					<div className="flex justify-between items-center p-3 bg-gray-800 text-white">
						{!videoEnded && (
							<button
								onClick={onClose}
								className="text-white hover:text-gray-300 text-2xl font-bold"
							>
								×
							</button>
						)}
						<h3 className="text-lg font-bold">راهنمای ورود</h3>
					</div>

					<div className="relative aspect-video bg-black">
						{isLoading && (
							<div className="absolute inset-0 flex items-center justify-center">
								<div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
							</div>
						)}
						<video
							ref={videoRef}
							className="w-full h-full object-contain"
							controls
							onEnded={handleVideoEnd}
							onLoadedData={handleVideoLoaded}
							onCanPlay={handleVideoLoaded}
							src={videoUrl}
						/>
					</div>

					{videoEnded && (
						<div className="p-4 flex flex-col gap-3">
							<button
								onClick={onUnderstand}
								className="px-6 py-3 bg-blue-500 text-white rounded-md hover:bg-blue-600 font-bold transition-colors"
							>
								متوجه شدم
							</button>
							<button
								onClick={handleReplay}
								className="px-6 py-3 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 font-bold transition-colors"
							>
								پخش مجدد
							</button>
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

const Login = () => {
	const navigate = useNavigate();

	// State management
	const [userName, setUserName] = useState("");
	const [password, setPassword] = useState("");
	const [isPasswordVisible, setIsPasswordVisible] = useState(false);
	const [errorMessage, setErrorMessage] = useState("");
	const [isLoading, setIsLoading] = useState(false);

	// State for video tutorial
	const [videoData, setVideoData] = useState(null);
	const [showVideoModal, setShowVideoModal] = useState(false);

	// دریافت ویدیوی آموزشی صفحه ورود
	const fetchLoginVideo = async () => {
		try {
			const response = await getData("videos/video-auth/login/");
			console.log("Login video response:", response);

			if (response && response.id) {
				setVideoData(response);
			}
		} catch (error) {
			console.error("Error fetching login tutorial video:", error);
		}
	};

	// دریافت ویدیوی آموزشی هنگام بارگذاری صفحه
	useEffect(() => {
		fetchLoginVideo();
	}, []);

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

				{/* Help Button */}
				<div className="text-center mt-4">
					<button
						onClick={() => videoData && setShowVideoModal(true)}
						className="flex items-center justify-center mx-auto text-blue-600 hover:text-blue-800 transition-colors"
					>
						<FaQuestionCircle className="mr-1" />
						<span>راهنمای ورود به سیستم</span>
					</button>
				</div>
			</div>

			{/* مودال ویدیوی آموزشی */}
			{videoData && (
				<VideoTutorialModal
					isOpen={showVideoModal}
					videoUrl={videoData.url_link}
					videoId={videoData.id}
					onClose={() => setShowVideoModal(false)}
					onReplay={() => console.log("ویدیو مجدداً پخش شد")}
					onUnderstand={() => setShowVideoModal(false)}
				/>
			)}
		</div>
	);
};

export default Login;
