import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getData } from "../../services/api"; // Your existing getData function

// LogoutModal Component defined within the same file
const LogoutModal = ({ isOpen, onClose, onLogout }) => {
	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
			<div className="bg-white rounded-lg p-6 w-full max-w-md">
				<h2 className="text-xl font-bold text-gray-800 text-center mb-4">
					خروج از حساب کاربری
				</h2>
				<p className="text-gray-600 text-center mb-6">
					آیا مطمئن هستید که می‌خواهید از حساب کاربری خود خارج شوید؟
				</p>
				<div className="flex justify-center gap-4">
					<button
						onClick={onLogout}
						className="px-6 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
					>
						بله، می‌خواهم خارج شوم
					</button>
					<button
						onClick={onClose}
						className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
					>
						خیر، منصرف شدم
					</button>
				</div>
			</div>
		</div>
	);
};

const Home = () => {
	const navigate = useNavigate();

	const [isAdmin, setIsAdmin] = useState(false);
	const [loading, setLoading] = useState(true);

	const [showLogoutModal, setShowLogoutModal] = useState(false);

	const handleLogout = () => {
		// پاک کردن توکن از localStorage
		localStorage.removeItem("authToken");
		// انتقال کاربر به صفحه لاگین
		navigate("/login");
	};

	// Function to check if user is admin
	const checkUserAdminStatus = async () => {
		try {
			// Make the API call to check admin status
			const response = await getData("users/is-admin/");

			// If the response indicates the user is an admin, set the state to true
			if (response.is_admin) {
				setIsAdmin(true);
			} else {
				setIsAdmin(false);
			}
		} catch (error) {
			console.error("Error checking admin status:", error);
			setIsAdmin(false);
		} finally {
			setLoading(false); // Stop loading once the API call is completed
		}
	};

	useEffect(() => {
		checkUserAdminStatus();
		// We include navigate here if any side effects depend on navigation changes
	}, [navigate]);

	// Show loading state while checking admin status
	if (loading) {
		return (
			<div className="flex justify-center items-center h-screen">
				<p>در حال بارگذاری...</p>
			</div>
		);
	}

	// Function to handle opening Instagram in both mobile and desktop
	const handleInstagramClick = () => {
		const instagramUrl =
			"https://www.instagram.com/ielts_ghorbanian?igsh=cWN6czhxdDFqNnJq";
		const instagramAppUrl = `instagram://user?username=ielts_ghorbanian`;

		// Detect if the user is on a mobile device
		const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

		if (isMobile) {
			// Try opening the Instagram app
			window.location.href = instagramAppUrl;
			// If the app is not installed, open the web link after a short delay
			setTimeout(() => {
				window.location.href = instagramUrl;
			}, 2000);
		} else {
			// On desktop, open the web link in a new tab
			window.open(instagramUrl, "_blank");
		}
	};

	// Function to handle opening Telegram in both mobile and desktop
	const handleTelegramClick = () => {
		const telegramUrl = "https://t.me/+1NjakGyNo50yYjU0";
		const telegramAppUrl = "tg://resolve?domain=Cambridgeielts_13_18";

		// Detect if the user is on a mobile device
		const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

		if (isMobile) {
			// Try opening the Telegram app
			window.location.href = telegramAppUrl;
			// If the app is not installed, open the web link after a short delay
			setTimeout(() => {
				window.location.href = telegramUrl;
			}, 2000);
		} else {
			// On desktop, open the web link in a new tab
			window.open(telegramUrl, "_blank");
		}
	};

	// Define the list of buttons for normal users (Persian text)
	const items = [
		{
			name: "افزودن لغت",
			bgColor: "bg-red-100",
			textColor: "text-red-800",
			route: "/categories",
		},
		{
			name: "سیستم لایتنر",
			bgColor: "bg-emerald-100",
			textColor: "text-emerald-800",
			route: "/leitner-system",
		},
		{
			name: "تعیین سطح",
			bgColor: "bg-cyan-100",
			textColor: "text-cyan-800",
			route: "/level-check",
		},
		{
			name: "لینک اینستاگرام",
			bgColor: "bg-purple-100",
			textColor: "text-purple-800",
			route: "#",
			onClick: handleInstagramClick,
		},
		{
			name: "درباره برنامه",
			bgColor: "bg-gray-100",
			textColor: "text-gray-800",
			route: "/about",
		},
		{
			name: "سوالات متداول",
			bgColor: "bg-blue-100",
			textColor: "text-blue-800",
			route: "#",
			onClick: handleTelegramClick,
		},
		{
			name: "حساب کاربری",
			bgColor: "#EBF0FA",
			textColor: "#1E407C",
			onClick: () => setShowLogoutModal(true),
		},
	];

	return (
		<div className="font-Dana min-h-screen bg-gray-50 flex flex-col">
			{/* Header */}
			<div className="bg-white py-4 text-right px-6 shadow-md">
				<h1 className="text-gray-800 text-xl font-bold">جعبه لایتنر</h1>
			</div>

			{/* Button Section */}
			<div className="flex-grow flex flex-col gap-4 p-6">
				{items.map((item, index) => (
					<button
						key={index}
						className={`w-full py-3 rounded-lg font-bold ${item.bgColor} ${item.textColor} shadow-md hover:opacity-90`}
						onClick={() => {
							if (item.onClick) {
								item.onClick();
							} else {
								navigate(item.route);
							}
						}}
					>
						{item.name}
					</button>
				))}

				{/* Conditionally render the admin button if the user is an admin */}
				{isAdmin && (
					<button
						className="w-full py-3 rounded-lg font-bold bg-orange-100 text-orange-800 shadow-md hover:opacity-90"
						onClick={() => navigate("/admin")}
					>
						پنل ادمین
					</button>
				)}
			</div>

			{/* Modal خروج */}
			<LogoutModal
				isOpen={showLogoutModal}
				onClose={() => setShowLogoutModal(false)}
				onLogout={handleLogout}
			/>
		</div>
	);
};

export default Home;
