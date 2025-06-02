import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { getData, postData } from "../../services/api"; // Your existing getData function
import { FaPlayCircle, FaVideo } from "react-icons/fa"; // اضافه کردن آیکون ویدیو

// TutorialButton Component - دکمه نمایش ویدیوی آموزشی
const TutorialButton = ({ onClick }) => {
	return (
		<button
			onClick={onClick}
			className="flex items-center justify-center w-10 h-10 rounded-full text-white transition-colors"
			aria-label="نمایش ویدیوی آموزشی"
		>
			<svg
				version="1.0"
				xmlns="http://www.w3.org/2000/svg"
				width="256.000000pt"
				height="256.000000pt"
				viewBox="0 0 256.000000 256.000000"
				preserveAspectRatio="xMidYMid meet"
			>
				<g
					transform="translate(0.000000,256.000000) scale(0.100000,-0.100000)"
					fill="#000000"
					stroke="none"
				>
					<path
						d="M453 2015 c-123 -34 -207 -124 -233 -251 -7 -34 -10 -178 -8 -411 l3
-358 27 -57 c35 -75 104 -141 174 -167 79 -30 250 -30 287 -1 38 30 52 80 33
123 -20 50 -59 67 -151 67 -85 0 -125 16 -144 57 -7 16 -11 145 -11 379 l0
356 29 29 29 29 516 0 c349 0 523 -3 539 -11 55 -25 57 -36 57 -419 l0 -352
-34 -34 c-31 -31 -39 -34 -92 -34 -74 0 -117 -24 -134 -75 -14 -44 -1 -85 38
-115 39 -31 169 -28 242 6 97 45 171 137 186 233 4 23 8 41 10 41 2 0 94 -45
204 -100 111 -55 209 -100 217 -100 33 0 82 33 97 65 14 28 16 93 16 469 0
480 -1 491 -59 520 -16 9 -41 16 -55 16 -18 0 -268 -119 -416 -197 -3 -2 -11
22 -18 53 -21 102 -86 179 -190 227 -46 22 -55 22 -577 24 -434 2 -539 0 -582
-12z m1673 -872 c-2 -2 -74 31 -160 74 l-156 78 0 92 0 93 158 79 157 79 3
-246 c1 -135 1 -247 -2 -249z"
					/>
					<path
						d="M925 1587 c-68 -23 -101 -44 -148 -97 -66 -73 -71 -123 -19 -182 20
-24 76 -33 111 -18 16 6 43 29 60 50 37 46 75 57 124 36 37 -15 67 -58 67 -96
0 -58 -60 -110 -125 -110 -16 0 -38 -12 -56 -29 -28 -28 -29 -33 -29 -124 0
-107 14 -137 74 -157 63 -20 136 33 136 99 0 13 12 26 34 36 55 26 109 79 141
136 27 49 30 62 30 149 0 106 -15 147 -81 220 -73 80 -218 120 -319 87z"
					/>
					<path
						d="M983 738 c-98 -26 -94 -181 6 -203 62 -13 131 43 131 107 0 19 -33
88 -42 88 -2 0 -17 4 -33 8 -17 5 -44 5 -62 0z"
					/>
				</g>
			</svg>
		</button>
	);
};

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
						<h3 className="text-lg font-bold">ویدیوی آموزشی</h3>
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
								باز پخش
							</button>
						</div>
					)}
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

	const [showVideoModal, setShowVideoModal] = useState(false);
	const [videoData, setVideoData] = useState(null);
	const [tutorialVideos, setTutorialVideos] = useState([]);
	const [currentVideo, setCurrentVideo] = useState(null);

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

	// دریافت ویدیوی آموزشی برای نمایش خودکار (فقط ویدیوهای مشاهده نشده)
	const fetchTutorialVideo = async () => {
		try {
			const response = await getData(
				"videos/video-unviewed/main-screen/"
			);

			console.log("Unviewed video API response:", response);

			// بررسی می‌کنیم که آیا پاسخ یک شیء با id است
			if (response && response.id) {
				setVideoData(response);
				setShowVideoModal(true);
			} else {
				console.log("No unviewed videos found");
			}
		} catch (error) {
			console.error("Error fetching tutorial video:", error);
		}
	};

	// دریافت تمام ویدیوهای آموزشی و فیلتر کردن برای این صفحه
	const fetchAllTutorialVideos = async () => {
		try {
			const response = await getData("videos/all-videos/");
			console.log("All tutorial videos:", response);

			if (Array.isArray(response) && response.length > 0) {
				// فیلتر کردن ویدیوها برای صفحه اصلی با استفاده از slug
				const mainScreenVideos = response.filter(
					(video) => video.slug === "main-screen"
				);
				setTutorialVideos(mainScreenVideos);

				console.log("Main screen videos:", mainScreenVideos);
			}
		} catch (error) {
			console.error("Error fetching all tutorial videos:", error);
		}
	};

	const markVideoAsViewed = async (videoId) => {
		try {
			await postData(`videos/video-is-viewed/main-screen/`, {
				video_id: videoId,
			});
			// بستن مودال پس از موفقیت
			setShowVideoModal(false);
			setCurrentVideo(null);
		} catch (error) {
			console.error("Error marking video as viewed:", error);
			// در صورت خطا نیز مودال را ببندیم
			setShowVideoModal(false);
			setCurrentVideo(null);
		}
	};

	// نمایش ویدیوی آموزشی به درخواست کاربر
	const handleShowTutorialVideo = () => {
		if (tutorialVideos.length > 0) {
			// نمایش اولین ویدیو از لیست ویدیوهای آموزشی
			setCurrentVideo(tutorialVideos[0]);
			setShowVideoModal(true);
		} else {
			alert("هیچ ویدیوی آموزشی برای این صفحه یافت نشد.");
		}
	};

	useEffect(() => {
		// چک کردن وضعیت ادمین
		checkUserAdminStatus();

		// دریافت ویدیوی آموزشی مشاهده نشده برای نمایش خودکار
		fetchTutorialVideo();

		// دریافت همه ویدیوهای آموزشی برای این صفحه
		fetchAllTutorialVideos();
	}, [navigate]);

	// Show loading state while checking admin status
	if (loading) {
		return (
			<div className="flex justify-center items-center h-screen">
				<div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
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
			{/* Header with Tutorial Button */}
			<div className="bg-white py-4 px-6 shadow-md flex justify-between items-center">
				<TutorialButton onClick={handleShowTutorialVideo} />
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

			{/* Modal ویدیوی آموزشی (برای نمایش خودکار) */}
			{videoData && showVideoModal && !currentVideo && (
				<VideoTutorialModal
					isOpen={showVideoModal}
					videoUrl={videoData.url_link}
					videoId={videoData.id}
					onClose={() => setShowVideoModal(false)}
					onReplay={() => console.log("ویدیو مجدداً پخش شد")}
					onUnderstand={() => markVideoAsViewed(videoData.id)}
				/>
			)}

			{/* Modal ویدیوی آموزشی (برای نمایش با کلیک کاربر) */}
			{currentVideo && showVideoModal && (
				<VideoTutorialModal
					isOpen={showVideoModal}
					videoUrl={currentVideo.url_link}
					videoId={currentVideo.id}
					onClose={() => {
						setShowVideoModal(false);
						setCurrentVideo(null);
					}}
					onReplay={() => console.log("ویدیو مجدداً پخش شد")}
					onUnderstand={() => markVideoAsViewed(currentVideo.id)}
				/>
			)}
		</div>
	);
};

export default Home;
