// اضافه کردن کامپوننت‌های مورد نیاز برای Header در WritingCard
import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
	BiArrowBack,
	BiDotsVerticalRounded,
	BiTrash,
	BiArrowFromLeft,
	BiCheck,
	BiX,
} from "react-icons/bi";
import {
	MdOutlineAddAPhoto,
	MdRecordVoiceOver,
	MdMic,
	MdStop,
	MdPlayArrow,
	MdPause,
	MdDelete,
} from "react-icons/md";
import { FaVideo } from "react-icons/fa";
import { GiTrophyCup } from "react-icons/gi";
import { postData, getData, deleteData } from "../../services/api";

// TutorialButton Component - دکمه نمایش ویدیوی آموزشی با آیکن جدید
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

// AudioPlayer component
const AudioPlayer = ({ audioUrl }) => {
	const [isPlaying, setIsPlaying] = useState(false);
	const audioRef = useRef(new Audio(audioUrl));

	const togglePlay = (e) => {
		e.stopPropagation(); // جلوگیری از چرخش کارت هنگام کلیک روی دکمه صدا

		if (isPlaying) {
			audioRef.current.pause();
		} else {
			audioRef.current.play();
		}
		setIsPlaying(!isPlaying);
	};

	useEffect(() => {
		audioRef.current.onended = () => setIsPlaying(false);
		return () => {
			audioRef.current.pause();
			audioRef.current.src = "";
		};
	}, []);

	return (
		<button
			onClick={togglePlay}
			className="p-5 rounded-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white transition-all shadow-lg flex items-center justify-center gap-2"
		>
			{isPlaying ? (
				<div className="flex items-center">
					<MdPause size={28} />
					<span className="mr-2 text-lg">توقف صدا</span>
				</div>
			) : (
				<div className="flex items-center">
					<MdPlayArrow size={28} />
					<span className="mr-2 text-lg">پخش صدا</span>
				</div>
			)}
		</button>
	);
};

// ProgressBar Component
const ProgressBar = ({ current, total }) => {
	const progress = total > 0 ? (current / total) * 100 : 0;

	return (
		<div className="w-full h-5 bg-gray-200 rounded-lg overflow-hidden relative">
			{/* Background */}
			<div className="w-full h-full bg-gray-200"></div>

			{/* Progress Bar */}
			<div
				className="absolute top-0 left-0 h-full bg-blue-600 transition-all duration-300"
				style={{ width: `${progress}%` }}
			></div>

			{/* Counter Text */}
			<div className="absolute top-0 left-0 w-full h-full flex items-center justify-center">
				<div className="bg-white bg-opacity-90 px-2 py-0.5 rounded-md text-xs font-medium text-blue-600 border border-blue-100">
					{current} of {total}
				</div>
			</div>
		</div>
	);
};

// کامپوننت ColorPicker برای انتخاب رنگ
const ColorPicker = ({ selectedColor, onColorSelect }) => {
	// لیست رنگ‌های پایه
	const baseColors = [
		"#FFFFFF",
		"#F5F5F5",
		"#EEEEEE",
		"#E0E0E0",
		"#BDBDBD",
		"#9E9E9E",
		"#757575",
		"#616161",
		"#424242",
		"#212121",
		"#FFEBEE",
		"#FFCDD2",
		"#EF9A9A",
		"#E57373",
		"#EF5350",
		"#F44336",
		"#E53935",
		"#D32F2F",
		"#C62828",
		"#B71C1C",
		"#FCE4EC",
		"#F8BBD0",
		"#F48FB1",
		"#F06292",
		"#EC407A",
		"#E91E63",
		"#D81B60",
		"#C2185B",
		"#AD1457",
		"#880E4F",
		"#F3E5F5",
		"#E1BEE7",
		"#CE93D8",
		"#BA68C8",
		"#AB47BC",
		"#9C27B0",
		"#8E24AA",
		"#7B1FA2",
		"#6A1B9A",
		"#4A148C",
		"#EDE7F6",
		"#D1C4E9",
		"#B39DDB",
		"#9575CD",
		"#7E57C2",
		"#673AB7",
		"#5E35B1",
		"#512DA8",
		"#4527A0",
		"#311B92",
		"#E3F2FD",
		"#BBDEFB",
		"#90CAF9",
		"#64B5F6",
		"#42A5F5",
		"#2196F3",
		"#1E88E5",
		"#1976D2",
		"#1565C0",
		"#0D47A1",
		"#E0F7FA",
		"#B2EBF2",
		"#80DEEA",
		"#4DD0E1",
		"#26C6DA",
		"#00BCD4",
		"#00ACC1",
		"#0097A7",
		"#00838F",
		"#006064",
		"#E0F2F1",
		"#B2DFDB",
		"#80CBC4",
		"#4DB6AC",
		"#26A69A",
		"#009688",
		"#00897B",
		"#00796B",
		"#00695C",
		"#004D40",
		"#F1F8E9",
		"#DCEDC8",
		"#C5E1A5",
		"#AED581",
		"#9CCC65",
		"#8BC34A",
		"#7CB342",
		"#689F38",
		"#558B2F",
		"#33691E",
		"#FFFDE7",
		"#FFF9C4",
		"#FFF59D",
		"#FFEE58",
		"#FFEB3B",
		"#FFC107",
		"#FFB300",
		"#FFA000",
		"#FF8F00",
		"#FF6F00",
	];

	return (
		<div className="p-2">
			<div className="grid grid-cols-10 gap-1">
				{baseColors.map((color, index) => (
					<div
						key={index}
						className={`w-6 h-6 rounded-md cursor-pointer border hover:scale-110 transition-transform ${
							selectedColor === color
								? "border-2 border-blue-500 shadow-md"
								: "border-gray-300"
						}`}
						style={{ backgroundColor: color }}
						onClick={() => onColorSelect(color)}
					>
						{selectedColor === color && (
							<div className="flex items-center justify-center h-full">
								<svg
									className="w-4 h-4 text-white"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
									xmlns="http://www.w3.org/2000/svg"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M5 13l4 4L19 7"
									/>
								</svg>
							</div>
						)}
					</div>
				))}
			</div>
		</div>
	);
};

// کامپوننت TextSizeSlider برای تنظیم اندازه متن
const TextSizeSlider = ({ title, value, onChange }) => {
	return (
		<div className="mb-4">
			<div className="flex justify-between items-center mb-2">
				<span className="text-sm font-medium text-gray-700">
					{title}
				</span>
				<span className="text-xs text-gray-500">
					{Math.round(value * 100)}%
				</span>
			</div>
			<div className="flex items-center">
				<span className="text-xs mr-2">A</span>
				<input
					type="range"
					min="0.7"
					max="1.5"
					step="0.05"
					value={value}
					onChange={(e) => onChange(parseFloat(e.target.value))}
					className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
				/>
				<span className="text-lg ml-2">A</span>
			</div>
		</div>
	);
};

// کامپوننت CardAppearanceModal برای تنظیمات ظاهری کارت
const CardAppearanceModal = ({ isOpen, onClose, onSave }) => {
	const [frontColor, setFrontColor] = useState(
		localStorage.getItem("cardFrontColor") || "#FFFFFF"
	);
	const [backColor, setBackColor] = useState(
		localStorage.getItem("cardBackColor") || "#FFFFFF"
	);
	const [frontTextSize, setFrontTextSize] = useState(
		parseFloat(localStorage.getItem("cardFrontTextSize")) || 1
	);
	const [backTextSize, setBackTextSize] = useState(
		parseFloat(localStorage.getItem("cardBackTextSize")) || 1
	);
	const [activeTab, setActiveTab] = useState("front"); // 'front' or 'back'
	const [isPreviewFlipped, setIsPreviewFlipped] = useState(false);

	// ذخیره تنظیمات
	const handleSave = () => {
		localStorage.setItem("cardFrontColor", frontColor);
		localStorage.setItem("cardBackColor", backColor);
		localStorage.setItem("cardFrontTextSize", frontTextSize.toString());
		localStorage.setItem("cardBackTextSize", backTextSize.toString());

		onSave({
			frontColor,
			backColor,
			frontTextSize,
			backTextSize,
		});

		onClose();
	};

	// بازنشانی به مقادیر پیش‌فرض
	const handleReset = () => {
		setFrontColor("#FFFFFF");
		setBackColor("#FFFFFF");
		setFrontTextSize(1);
		setBackTextSize(1);
	};

	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 z-50 overflow-auto bg-black bg-opacity-50 flex items-center justify-center p-4">
			<div className="bg-white rounded-lg w-full max-w-md mx-auto">
				<div className="p-4 border-b border-gray-200 flex justify-between items-center">
					<h2 className="text-xl font-bold">سفارشی‌سازی رنگ کارت</h2>
					<button
						onClick={onClose}
						className="text-gray-500 hover:text-gray-700"
					>
						<svg
							className="w-6 h-6"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
							xmlns="http://www.w3.org/2000/svg"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M6 18L18 6M6 6l12 12"
							/>
						</svg>
					</button>
				</div>

				<div className="p-4">
					{/* پیش‌نمایش کارت */}
					<div className="mb-6">
						<h3 className="text-lg font-medium text-center mb-2">
							پیش‌نمایش کارت
						</h3>
						<div
							className="h-40 w-full rounded-lg flex items-center justify-center shadow-md transition-all duration-500 transform"
							style={{
								backgroundColor: isPreviewFlipped
									? backColor
									: frontColor,
								transform: isPreviewFlipped
									? "rotateY(180deg)"
									: "rotateY(0)",
								fontSize: `${
									(isPreviewFlipped
										? backTextSize
										: frontTextSize) * 100
								}%`,
							}}
						>
							<div
								style={{
									transform: isPreviewFlipped
										? "rotateY(180deg)"
										: "rotateY(0)",
								}}
							>
								{isPreviewFlipped
									? "این متن پشت کارت است"
									: "این متن جلوی کارت است"}
							</div>
						</div>
						<div className="flex justify-center mt-2">
							<button
								onClick={() =>
									setIsPreviewFlipped(!isPreviewFlipped)
								}
								className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors flex items-center"
							>
								<svg
									className="w-5 h-5 mr-1"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
									xmlns="http://www.w3.org/2000/svg"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
									/>
								</svg>
								{isPreviewFlipped
									? "نمایش جلوی کارت"
									: "نمایش پشت کارت"}
							</button>
						</div>
					</div>

					{/* تب‌های انتخاب جلو/پشت کارت */}
					<div className="flex mb-4 border-b">
						<button
							className={`px-4 py-2 ${
								activeTab === "front"
									? "border-b-2 border-blue-500 text-blue-500"
									: "text-gray-500"
							}`}
							onClick={() => setActiveTab("front")}
						>
							جلوی کارت
						</button>
						<button
							className={`px-4 py-2 ${
								activeTab === "back"
									? "border-b-2 border-blue-500 text-blue-500"
									: "text-gray-500"
							}`}
							onClick={() => setActiveTab("back")}
						>
							پشت کارت
						</button>
					</div>

					{/* تنظیمات رنگ و اندازه متن */}
					{activeTab === "front" ? (
						<>
							<h3 className="text-md font-medium mb-2">
								رنگ جلوی کارت
							</h3>
							<ColorPicker
								selectedColor={frontColor}
								onColorSelect={setFrontColor}
							/>
							<div className="mt-4">
								<TextSizeSlider
									title="اندازه متن جلوی کارت"
									value={frontTextSize}
									onChange={setFrontTextSize}
								/>
							</div>
						</>
					) : (
						<>
							<h3 className="text-md font-medium mb-2">
								رنگ پشت کارت
							</h3>
							<ColorPicker
								selectedColor={backColor}
								onColorSelect={setBackColor}
							/>
							<div className="mt-4">
								<TextSizeSlider
									title="اندازه متن پشت کارت"
									value={backTextSize}
									onChange={setBackTextSize}
								/>
							</div>
						</>
					)}

					{/* دکمه‌های ذخیره و بازنشانی */}
					<div className="flex justify-between mt-6">
						<button
							onClick={handleReset}
							className="px-4 py-2 border border-red-500 text-red-500 rounded-md hover:bg-red-50"
						>
							بازنشانی
						</button>
						<button
							onClick={handleSave}
							className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
						>
							ذخیره تنظیمات
						</button>
					</div>
				</div>
			</div>
		</div>
	);
};

// کامپوننت AudioButton بهبود یافته با گزینه دانلود
const AudioButton = ({ audioUrl }) => {
	const [isPlaying, setIsPlaying] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [hasError, setHasError] = useState(false);
	const [showOptions, setShowOptions] = useState(false);
	const audioRef = useRef(null);
	const optionsRef = useRef(null);

	// مدیریت کلیک خارج از منوی گزینه‌ها
	useEffect(() => {
		const handleClickOutside = (event) => {
			if (
				optionsRef.current &&
				!optionsRef.current.contains(event.target)
			) {
				setShowOptions(false);
			}
		};

		document.addEventListener("mousedown", handleClickOutside);
		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, []);

	const togglePlay = (e) => {
		e.stopPropagation(); // جلوگیری از چرخش کارت هنگام کلیک روی دکمه صدا

		if (!audioUrl) {
			setHasError(true);
			return;
		}

		// نمایش منوی گزینه‌ها
		setShowOptions(!showOptions);
	};

	const tryPlayAudio = () => {
		setIsLoading(true);
		setHasError(false);
		setShowOptions(false);

		// تبدیل http به https برای جلوگیری از خطای mixed content
		const secureUrl = audioUrl.replace(/^http:/, "https:");

		// ایجاد یک المنت صوتی جدید اگر وجود نداشته باشد
		if (!audioRef.current) {
			audioRef.current = new Audio(secureUrl);

			// تنظیم event listeners
			audioRef.current.onended = () => setIsPlaying(false);
			audioRef.current.oncanplaythrough = () => setIsLoading(false);
			audioRef.current.onerror = () => {
				setIsLoading(false);
				setHasError(true);
				setIsPlaying(false);
				console.error("خطا در بارگذاری فایل صوتی");
			};
		}

		// پخش صدا
		audioRef.current
			.play()
			.then(() => {
				setIsPlaying(true);
				setIsLoading(false);
			})
			.catch((err) => {
				console.error("خطا در پخش صدا:", err);
				setIsLoading(false);
				setHasError(true);
				setIsPlaying(false);

				if (err.name === "NotAllowedError") {
					alert(
						"برای پخش صدا، ابتدا باید با صفحه تعامل داشته باشید. لطفاً دوباره روی دکمه پخش کلیک کنید."
					);
				}
			});
	};

	const handleDownload = () => {
		setShowOptions(false);

		// ایجاد یک لینک دانلود موقت
		const a = document.createElement("a");
		a.href = audioUrl;
		a.download = audioUrl.split("/").pop() || "audio.3gp";
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
	};

	// پاکسازی منابع هنگام unmount
	useEffect(() => {
		return () => {
			if (audioRef.current) {
				audioRef.current.pause();
				audioRef.current.src = "";
				audioRef.current = null;
			}
		};
	}, []);

	return (
		<div className="relative">
			<button
				onClick={togglePlay}
				className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 transition-colors ${
					hasError
						? "bg-red-200 hover:bg-red-300"
						: isPlaying
						? "bg-blue-500 hover:bg-blue-600 text-white"
						: "bg-gray-200 hover:bg-gray-300"
				}`}
				disabled={isLoading}
			>
				{isLoading ? (
					<div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
				) : hasError ? (
					<span className="text-red-500">!</span>
				) : isPlaying ? (
					<MdPause className="text-2xl" />
				) : (
					<MdPlayArrow className="text-2xl" />
				)}
			</button>

			{/* منوی گزینه‌های صوتی */}
			{showOptions && (
				<div
					ref={optionsRef}
					className="absolute bottom-14 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-lg p-2 z-10 w-40"
				>
					<button
						onClick={tryPlayAudio}
						className="w-full text-right py-2 px-3 hover:bg-gray-100 rounded flex items-center"
					>
						<MdPlayArrow className="ml-2" /> پخش صدا
					</button>
					<button
						onClick={handleDownload}
						className="w-full text-right py-2 px-3 hover:bg-gray-100 rounded flex items-center"
					>
						<svg
							className="ml-2 w-4 h-4"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
							xmlns="http://www.w3.org/2000/svg"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
							/>
						</svg>
						دانلود فایل
					</button>
				</div>
			)}
		</div>
	);
};

// اصلاح کامپوننت WritingCard با Header جدید
function WritingCard() {
	const navigate = useNavigate();
	const { encodedData } = useParams();
	const [currentIndex, setCurrentIndex] = useState(0);
	const [cards, setCards] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [stageNumber, setStageNumber] = useState(null);
	const [stageId, setStageId] = useState(null);
	const [userInput, setUserInput] = useState("");
	const [isFlipped, setIsFlipped] = useState(false);
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);
	const [showStageDialog, setShowStageDialog] = useState(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [stages, setStages] = useState([]);
	const [isAdmin, setIsAdmin] = useState(false);
	const [reviewedCards, setReviewedCards] = useState(0);
	const [progress, setProgress] = useState(0);
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const [showMasteryConfirm, setShowMasteryConfirm] = useState(false);
	const [showDeckModal, setShowDeckModal] = useState(false);
	const [decks, setDecks] = useState([]);
	const [selectedDeck, setSelectedDeck] = useState(null);
	const [showAppearanceModal, setShowAppearanceModal] = useState(false);
	const [cardAppearance, setCardAppearance] = useState({
		frontColor: localStorage.getItem("cardFrontColor") || "#FFFFFF",
		backColor: localStorage.getItem("cardBackColor") || "#FFFFFF",
		frontTextSize:
			parseFloat(localStorage.getItem("cardFrontTextSize")) || 1,
		backTextSize: parseFloat(localStorage.getItem("cardBackTextSize")) || 1,
	});

	// State برای ویدیوی آموزشی
	const [videoData, setVideoData] = useState(null);
	const [showVideoModal, setShowVideoModal] = useState(false);
	const [videoLoading, setVideoLoading] = useState(false);
	const [tutorialVideos, setTutorialVideos] = useState([]);
	const [currentVideo, setCurrentVideo] = useState(null);

	const inputRef = useRef(null);

	// دریافت ویدیوی آموزشی
	const fetchTutorialVideo = async () => {
		try {
			setVideoLoading(true);
			const response = await getData(
				"videos/video-unviewed/writing-card-screen/"
			);

			console.log("Video API response:", response);

			if (response && response.id) {
				setVideoData(response);
				setShowVideoModal(true);
			}
		} catch (error) {
			console.error("Error fetching tutorial video:", error);
		} finally {
			setVideoLoading(false);
		}
	};

	// دریافت تمام ویدیوهای آموزشی
	const fetchAllTutorialVideos = async () => {
		try {
			const response = await getData("videos/all-videos/");
			console.log("All tutorial videos:", response);

			if (Array.isArray(response) && response.length > 0) {
				// فیلتر کردن ویدیوها برای صفحه نوشتن کارت
				const writingCardVideos = response.filter(
					(video) => video.slug === "writing-card-screen"
				);
				setTutorialVideos(writingCardVideos);
			}
		} catch (error) {
			console.error("Error fetching all tutorial videos:", error);
		}
	};

	// نمایش ویدیوی آموزشی به درخواست کاربر
	const handleShowTutorialVideo = () => {
		if (tutorialVideos.length > 0) {
			// اگر فقط یک ویدیو وجود دارد، آن را نمایش دهید
			if (tutorialVideos.length === 1) {
				setCurrentVideo(tutorialVideos[0]);
				setShowVideoModal(true);
			} else {
				// اگر چندین ویدیو وجود دارد، اولین ویدیو را نمایش دهید
				setCurrentVideo(tutorialVideos[0]);
				setShowVideoModal(true);
			}
		} else {
			alert("هیچ ویدیوی آموزشی برای این صفحه یافت نشد.");
		}
	};

	// علامت‌گذاری ویدیو به عنوان مشاهده شده
	const markVideoAsViewed = async () => {
		try {
			if (videoData && videoData.id) {
				await postData(`videos/video-is-viewed/writing-card-screen/`, {
					video_id: videoData.id,
				});
				// بستن مودال پس از موفقیت
				setShowVideoModal(false);
			}
		} catch (error) {
			console.error("Error marking video as viewed:", error);
			setShowVideoModal(false);
		}
	};

	// دریافت فصل‌ها برای انتقال کارت
	const fetchDecks = async () => {
		try {
			const decks = await getData("leitner/decks/");
			setDecks(decks);
		} catch (error) {
			console.error("Failed to fetch decks");
		}
	};

	// Get the data from the URL parameter and fetch words from API
	useEffect(() => {
		try {
			if (encodedData) {
				const decodedJson = decodeURIComponent(atob(encodedData));
				const decodedData = JSON.parse(decodedJson);

				// Get stageId and stageNumber from decoded data
				setStageNumber(decodedData.stageNumber);
				setStageId(decodedData.stageId);

				// Fetch review words from API
				const fetchData = async () => {
					setIsLoading(true);
					try {
						const reviewWordsResponse = await getData(
							`leitner/lightner-boxes/${decodedData.stageId}/reviews/`
						);

						console.log("API Response:", reviewWordsResponse);

						// Filter words by stage number
						const filteredWords = reviewWordsResponse.filter(
							(word) => word.stage === decodedData.stageNumber
						);

						setCards(filteredWords);

						// Get admin status
						const userInfo = localStorage.getItem("userInfo");
						if (userInfo) {
							const parsedUserInfo = JSON.parse(userInfo);
							setIsAdmin(parsedUserInfo.isAdmin || false);
						}

						// دریافت ویدیوی آموزشی
						fetchTutorialVideo();
						fetchAllTutorialVideos();

						// دریافت فصل‌ها
						fetchDecks();
					} catch (error) {
						console.error("Error fetching data:", error);
					} finally {
						setIsLoading(false);
					}
				};

				fetchData();
			}
		} catch (error) {
			console.error("Error parsing data:", error);
			navigate("/");
		}
	}, [encodedData, navigate]);

	// Fetch available stages for moving cards
	useEffect(() => {
		if (stageId) {
			const fetchStages = async () => {
				try {
					const response = await getData(
						`leitner/lightner-boxes/${stageId}/`
					);
					if (response && response.stage_intervals) {
						setStages(
							response.stage_intervals.sort(
								(a, b) => a.stage - b.stage
							)
						);
					}
				} catch (error) {
					console.error("Error fetching stages:", error);
				}
			};

			fetchStages();
		}
	}, [stageId]);

	// Update progress when cards change or reviewedCards changes
	useEffect(() => {
		if (cards.length > 0) {
			setProgress((reviewedCards / cards.length) * 100);
		}
	}, [cards.length, reviewedCards]);

	// Focus on input when currentIndex changes
	useEffect(() => {
		if (inputRef.current && !isFlipped) {
			inputRef.current.focus();
		}
	}, [currentIndex, isFlipped]);

	// Handle submitting an answer
	const handleSubmitAnswer = () => {
		if (userInput.trim() === "") {
			return;
		}
		setIsFlipped(true);
	};

	// Handle audio play
	const handlePlayAudio = (url) => {
		if (!url) {
			console.error("URL صوتی معتبر نیست");
			return;
		}

		// تبدیل http به https برای جلوگیری از خطای mixed content
		const secureUrl = url.replace(/^http:/, "https:");

		// نمایش پیام در حال بارگذاری
		console.log("در حال بارگذاری فایل صوتی:", secureUrl);

		// ایجاد یک المنت صوتی جدید
		const audio = new Audio();

		// اضافه کردن event listener برای خطاها
		audio.onerror = (e) => {
			console.error("خطا در پخش فایل صوتی:", e);
			alert(
				"خطا در پخش فایل صوتی. ممکن است فرمت فایل پشتیبانی نشود یا فایل در دسترس نباشد."
			);
		};

		// اضافه کردن event listener برای زمانی که صدا آماده پخش است
		audio.oncanplay = () => {
			console.log("فایل صوتی آماده پخش است");
		};

		// تنظیم منبع صوتی
		audio.src = secureUrl;

		// پخش صدا
		audio
			.play()
			.then(() => {
				console.log("پخش فایل صوتی شروع شد");
			})
			.catch((err) => {
				console.error("خطا در پخش صدا:", err);

				// اگر خطای تعاملی کاربر بود (در بعضی مرورگرها نیاز به تعامل کاربر قبل از پخش خودکار است)
				if (err.name === "NotAllowedError") {
					alert(
						"برای پخش صدا، ابتدا باید با صفحه تعامل داشته باشید. لطفاً دوباره روی دکمه پخش کلیک کنید."
					);
				} else {
					alert("خطا در پخش فایل صوتی. لطفاً دوباره تلاش کنید.");
				}
			});
	};

	// Move to the next card
	const moveToNextCard = () => {
		setReviewedCards((prev) => prev + 1);
		setUserInput("");
		setIsFlipped(false);

		if (currentIndex < cards.length - 1) {
			setCurrentIndex(currentIndex + 1);
		} else {
			// Navigate to results page or back to spelling box
			navigate(`/spelling-box/${stageId}/false/${isAdmin}/Deck/true`);
		}
	};

	// Handle moving a card to a specific stage
	const handleMoveToStage = async (nextStage) => {
		if (!cards[currentIndex]) return;

		setIsSubmitting(true);
		try {
			await postData(`leitner/lightner-boxes/${stageId}/reviews/`, {
				lightner_box_card_id: cards[currentIndex].id,
				action: "stage",
				stage: nextStage,
			});

			setIsSubmitting(false);
			moveToNextCard();
			setShowStageDialog(false);
		} catch (error) {
			console.error("Error moving card to stage:", error);
			setIsSubmitting(false);
		}
	};

	// Handle marking a card as correct
	const handleMarkAsCorrect = async () => {
		if (!cards[currentIndex]) return;

		setIsSubmitting(true);
		try {
			// Get the next stage number
			const currentStageIndex = stages.findIndex(
				(s) => s.stage === stageNumber
			);
			const nextStage =
				currentStageIndex < stages.length - 1
					? stages[currentStageIndex + 1].stage
					: stageNumber;

			await postData(`leitner/lightner-boxes/${stageId}/reviews/`, {
				lightner_box_card_id: cards[currentIndex].id,
				action: "stage",
				stage: nextStage,
			});

			setIsSubmitting(false);
			moveToNextCard();
		} catch (error) {
			console.error("Error marking card as correct:", error);
			setIsSubmitting(false);
		}
	};

	// Handle marking a card as incorrect
	const handleMarkAsIncorrect = async () => {
		if (!cards[currentIndex]) return;

		setIsSubmitting(true);
		try {
			await postData(`leitner/lightner-boxes/${stageId}/reviews/`, {
				lightner_box_card_id: cards[currentIndex].id,
				action: "disapprove",
			});

			setIsSubmitting(false);
			moveToNextCard();
		} catch (error) {
			console.error("Error marking card as incorrect:", error);
			setIsSubmitting(false);
		}
	};

	// Handle deleting a card
	const handleDeleteCard = async () => {
		if (!cards[currentIndex]) return;

		try {
			await postData(
				`leitner/cards/${cards[currentIndex].card.id}/delete/`,
				{}
			);

			// Remove the card from the list
			const newCards = [...cards];
			newCards.splice(currentIndex, 1);
			setCards(newCards);

			// If this was the last card, navigate back
			if (newCards.length === 0 || currentIndex >= newCards.length) {
				navigate(`/spelling-box/${stageId}/false/${isAdmin}/Deck/true`);
				return;
			}

			// If we deleted the last card in the list, go back one
			if (currentIndex >= newCards.length) {
				setCurrentIndex(currentIndex - 1);
			}

			setShowDeleteDialog(false);
		} catch (error) {
			console.error("Error deleting card:", error);
			alert("خطا در حذف کارت");
			setShowDeleteDialog(false);
		}
	};

	// Handle transfer card to another deck
	const handleTransferCard = async () => {
		if (!selectedDeck || !cards[currentIndex]) return;

		try {
			const formData = new FormData();
			formData.append("deckId", selectedDeck.toString());
			formData.append("deck", selectedDeck.toString());
			formData.append(
				"front_grammar",
				cards[currentIndex].card.front_grammar
			);
			formData.append(
				"back_grammar",
				cards[currentIndex].card.back_grammar
			);

			if (cards[currentIndex].card.front_photo)
				formData.append(
					"front_photo",
					cards[currentIndex].card.front_photo
				);
			if (cards[currentIndex].card.front_voice)
				formData.append(
					"front_voice",
					cards[currentIndex].card.front_voice
				);
			if (cards[currentIndex].card.front_video)
				formData.append(
					"front_video",
					cards[currentIndex].card.front_video
				);

			if (cards[currentIndex].card.back_photo)
				formData.append(
					"back_photo",
					cards[currentIndex].card.back_photo
				);
			if (cards[currentIndex].card.back_voice)
				formData.append(
					"back_voice",
					cards[currentIndex].card.back_voice
				);
			if (cards[currentIndex].card.back_video)
				formData.append(
					"back_video",
					cards[currentIndex].card.back_video
				);

			const response = await axios.post(
				`https://apiweb.flashcardleitner.com/api/leitner/decks/${selectedDeck}/cards/`,
				formData,
				{
					headers: {
						Authorization: `Bearer ${localStorage.getItem(
							"authToken"
						)}`,
						"Content-Type": "multipart/form-data",
					},
				}
			);

			if (response.status === 201) {
				alert("کارت با موفقیت منتقل شد");
				setShowDeckModal(false);
				setSelectedDeck(null);
				moveToNextCard();
			}
		} catch (error) {
			console.error("Error transferring card:", error);
			alert("خطا در انتقال کارت");
		}
	};

	// User claims mastery (move card to highest stage)
	const handleTrophyClick = () => {
		setShowMasteryConfirm(true);
	};

	const handleMasteryConfirm = async () => {
		try {
			const highestStage = Math.max(
				...stages.map((stage) => stage.stage)
			);

			if (!highestStage) {
				console.error("No stages available");
				return;
			}

			await postData(`leitner/lightner-boxes/${stageId}/reviews/`, {
				lightner_box_card_id: cards[currentIndex].id,
				action: "stage",
				stage: highestStage,
			});

			moveToNextCard();
		} catch (error) {
			console.error("Error updating card stage:", error);
			alert("خطا در بروزرسانی مرحله کارت");
		} finally {
			setShowMasteryConfirm(false);
		}
	};

	// Go to previous card
	const handlePreviousCard = () => {
		if (currentIndex > 0) {
			setCurrentIndex((prev) => prev - 1);
			setUserInput("");
			setIsFlipped(false);
		} else {
			alert("این اولین کارت است");
		}
	};

	// Calculate the accuracy of the user's input
	const calculateAccuracy = () => {
		if (!isFlipped || !cards[currentIndex])
			return { accuracy: 0, correctChars: 0, totalChars: 0 };

		const backText = stripHtml(cards[currentIndex].card.back_grammar || "");
		const targetWord = backText.toLowerCase();
		const userInputLower = userInput.toLowerCase();

		let correctChars = 0;
		const minLength = Math.min(targetWord.length, userInputLower.length);

		for (let i = 0; i < minLength; i++) {
			if (targetWord[i] === userInputLower[i]) {
				correctChars++;
			}
		}

		const accuracy =
			targetWord.length > 0
				? Math.round((correctChars / targetWord.length) * 100)
				: 0;

		return {
			accuracy,
			correctChars,
			totalChars: targetWord.length,
		};
	};

	// Strips HTML tags to plain text
	const stripHtml = (html) => {
		if (!html) return "";
		return html.replace(/<\/?[^>]+(>|$)/g, "").trim();
	};

	// Show loading indicator
	if (isLoading) {
		return (
			<div className="flex justify-center items-center h-screen">
				<div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
			</div>
		);
	}

	// Show empty state if no cards
	if (cards.length === 0) {
		return (
			<div className="flex flex-col items-center justify-center h-screen p-4">
				<h2 className="text-xl mb-4">
					هیچ کارتی برای نمایش وجود ندارد
				</h2>
				<button
					onClick={() =>
						navigate(
							`/spelling-box/${stageId}/false/${isAdmin}/Deck/true`
						)
					}
					className="px-4 py-2 bg-blue-500 text-white rounded-lg"
				>
					بازگشت به مراحل املا
				</button>
			</div>
		);
	}

	const currentCard = cards[currentIndex];
	const frontGrammar = stripHtml(currentCard.card.front_grammar || "");
	const backGrammar = stripHtml(currentCard.card.back_grammar || "");
	const accuracyData = calculateAccuracy();

	return (
		<div className="min-h-screen flex flex-col bg-gray-100 font-Dana">
			{/* Header - مشابه ReviewCard */}
			<div className="bg-white shadow px-4 py-2">
				<div className="flex flex-col">
					{/* Progress Bar */}
					<div className="w-full mb-2">
						<ProgressBar
							current={currentIndex + 1}
							total={cards.length}
						/>
					</div>

					{/* Buttons and Title */}
					<div className="flex items-center justify-between">
						{/* Left Section (buttons) */}
						<div className="flex items-center">
							<div className="relative">
								<button
									className="p-2"
									onClick={() => setIsMenuOpen(!isMenuOpen)}
								>
									<BiDotsVerticalRounded className="text-xl text-gray-800" />
								</button>
								{/* Menu Dropdown */}
								{isMenuOpen && (
									<div className="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10">
										<button
											className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-right"
											onClick={() => {
												fetchDecks();
												setShowDeckModal(true);
												setIsMenuOpen(false);
											}}
										>
											ارسال به فصل‌های دیگر
										</button>
										<button
											className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-right"
											onClick={() => {
												localStorage.setItem(
													"lastCardIndex",
													currentIndex.toString()
												);
												navigate(
													`/edit-card/${currentCard?.card?.id}`
												);
												setIsMenuOpen(false);
											}}
										>
											ویرایش کلمه
										</button>
										<button
											className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-right"
											onClick={() => {
												setShowAppearanceModal(true);
												setIsMenuOpen(false);
											}}
										>
											تغییر ظاهر کارت
										</button>
									</div>
								)}
							</div>

							<button
								className="p-2 text-yellow-600 hover:text-yellow-700 transition-colors"
								onClick={handleTrophyClick}
							>
								<GiTrophyCup className="text-xl" />
							</button>

							<button
								className={`p-2 transition-colors ${
									currentIndex === 0
										? "text-gray-400 cursor-not-allowed"
										: "text-gray-600 hover:text-gray-800"
								}`}
								onClick={handlePreviousCard}
								disabled={currentIndex === 0}
							>
								<BiArrowFromLeft className="text-xl" />
							</button>

							{isAdmin && (
								<button
									className="p-2 text-red-500 hover:text-red-700 transition-colors"
									onClick={() => setShowDeleteDialog(true)}
								>
									<BiTrash className="text-xl" />
								</button>
							)}

							{/* دکمه نمایش ویدیوی آموزشی */}
							<TutorialButton onClick={handleShowTutorialVideo} />
						</div>

						{/* Title */}
						<div className="flex items-center">
							<h1 className="text-xl text-gray-800">
								Spelling Practice Card
							</h1>
						</div>
					</div>
				</div>
			</div>

			{/* بخش اصلی کارت با استفاده از تنظیمات ظاهری */}
			<main className="flex-1 p-4 flex items-center justify-center">
				<div
					className="rounded-xl shadow-lg p-6 max-w-md w-full"
					style={{
						backgroundColor: isFlipped
							? cardAppearance.backColor
							: cardAppearance.frontColor,
					}}
				>
					{!isFlipped ? (
						// Front side of the card - با استفاده از تنظیمات اندازه متن
						<div className="flex flex-col items-center">
							{/* Persian word */}
							<div
								className="text-2xl font-bold mb-4 text-center"
								style={{
									fontSize: `${
										cardAppearance.frontTextSize * 2
									}rem`,
								}}
							>
								{frontGrammar}
							</div>

							{/* Photo */}
							{currentCard.card.front_photo && (
								<div className="rounded-lg overflow-hidden mb-4 w-36 h-36">
									<img
										src={currentCard.card.front_photo.replace(
											/^http:/,
											"https:"
										)}
										alt={frontGrammar}
										className="w-full h-full object-cover"
									/>
								</div>
							)}

							{console.log(currentCard.card.front_voice)}

							{/* Audio button - استفاده از کامپوننت جدید */}
							{currentCard.card.front_voice && (
								<AudioButton
									audioUrl={currentCard.card.front_voice}
								/>
							)}

							{/* Input field */}
							<input
								ref={inputRef}
								type="text"
								placeholder="Enter English word here..."
								value={userInput}
								onChange={(e) => setUserInput(e.target.value)}
								className="w-full p-3 border border-gray-300 rounded-lg mb-4 text-center"
								onKeyPress={(e) =>
									e.key === "Enter" && handleSubmitAnswer()
								}
							/>

							{/* Submit button */}
							<button
								onClick={handleSubmitAnswer}
								className="w-full py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
							>
								تایید پاسخ
							</button>
						</div>
					) : (
						// Results view - با استفاده از تنظیمات اندازه متن
						<div className="flex flex-col items-center">
							<div className="mb-6 w-full">
								<div className="bg-gray-100 rounded-lg p-3 text-center mb-4">
									<p className="text-gray-700">
										<span
											className="font-bold"
											style={{
												fontSize: `${
													cardAppearance.backTextSize *
													1.2
												}rem`,
											}}
										>
											{backGrammar}
										</span>
									</p>
									<p className="text-gray-700">
										<span
											className="font-bold"
											style={{
												fontSize: `${
													cardAppearance.frontTextSize *
													1.2
												}rem`,
											}}
										>
											{frontGrammar}
										</span>
									</p>
								</div>

								<p className="text-center mb-3">
									Character by Character Comparison
								</p>

								<div className="flex justify-center gap-2 mb-6 flex-wrap">
									{backGrammar
										.split("")
										.map((char, index) => (
											<div
												key={index}
												className="relative animate-scaleIn"
												style={{
													animationDelay: `${
														index * 50
													}ms`,
												}}
											>
												<div
													className={`w-12 h-12 rounded-md flex items-center justify-center text-xl font-bold relative border-2
                              ${
									!userInput[index]
										? "bg-gray-100 border-gray-300"
										: userInput[index]?.toLowerCase() ===
										  char.toLowerCase()
										? "bg-green-100 border-green-300"
										: "bg-red-100 border-red-300"
								}`}
												>
													{userInput[index] || ""}

													{/* Display the correct character below if incorrect */}
													{userInput[index] &&
														userInput[
															index
														]?.toLowerCase() !==
															char.toLowerCase() && (
															<div className="absolute -bottom-5 text-xs text-red-500 font-medium">
																{char}
															</div>
														)}

													{/* Icon indicator in top-right corner */}
													{userInput[index] && (
														<div
															className={`absolute -top-2 -right-2 w-5 h-5 rounded-full flex items-center justify-center
                                  ${
										userInput[index]?.toLowerCase() ===
										char.toLowerCase()
											? "bg-green-500"
											: "bg-red-500"
									}`}
														>
															{userInput[
																index
															]?.toLowerCase() ===
															char.toLowerCase() ? (
																<BiCheck className="text-white text-xs" />
															) : (
																<BiX className="text-white text-xs" />
															)}
														</div>
													)}
												</div>
											</div>
										))}
								</div>

								<div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-center">
									<p className="font-bold mb-1">
										Accuracy: {accuracyData.accuracy}%
									</p>
									<p className="text-sm">
										{accuracyData.correctChars} of{" "}
										{accuracyData.totalChars} characters
										correct
										{accuracyData.accuracy >= 100 ? (
											<span className="block mt-1">
												Excellent! 🎉
											</span>
										) : accuracyData.accuracy >= 80 ? (
											<span className="block mt-1">
												Good! Almost perfect 👍
											</span>
										) : accuracyData.accuracy >= 60 ? (
											<span className="block mt-1">
												Not acceptable 🥲
											</span>
										) : (
											<span className="block mt-1">
												Need more practice 💪
											</span>
										)}
									</p>
								</div>
							</div>
						</div>
					)}
				</div>
			</main>

			{/* Footer/bottom actions */}
			{isFlipped && (
				<footer className="bg-white p-4 shadow-lg flex justify-around">
					<button
						onClick={handleMarkAsCorrect}
						disabled={isSubmitting}
						className={`w-16 h-16 rounded-full flex items-center justify-center ${
							isSubmitting ? "bg-gray-300" : "bg-green-500"
						}`}
					>
						<BiCheck size={24} className="text-white" />
					</button>

					<button
						onClick={() => setShowStageDialog(true)}
						disabled={isSubmitting}
						className={`px-6 py-2 rounded-lg ${
							isSubmitting ? "bg-gray-300" : "bg-blue-500"
						} text-white`}
					>
						برو به
					</button>

					<button
						onClick={handleMarkAsIncorrect}
						disabled={isSubmitting}
						className={`w-16 h-16 rounded-full flex items-center justify-center ${
							isSubmitting ? "bg-gray-300" : "bg-red-500"
						}`}
					>
						<BiX size={24} className="text-white" />
					</button>
				</footer>
			)}

			{/* Delete confirmation dialog */}
			{showDeleteDialog && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<div className="bg-white rounded-lg p-6 w-[90%] max-w-md">
						<h2 className="text-lg font-bold text-right mb-4">
							حذف کلمه
						</h2>
						<p className="text-right mb-6">
							آیا از حذف این کلمه مطمئن هستید؟
						</p>

						<div className="flex justify-between">
							<button
								onClick={handleDeleteCard}
								className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
							>
								تایید
							</button>
							<button
								onClick={() => setShowDeleteDialog(false)}
								className="px-6 py-2 text-gray-700 border border-gray-500 rounded-lg hover:bg-gray-100"
							>
								لغو
							</button>
						</div>
					</div>
				</div>
			)}

			{/* Stage selection dialog */}
			{showStageDialog && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<div className="bg-white rounded-lg p-6 w-[90%] max-w-md max-h-[80vh] overflow-y-auto">
						<h2 className="text-lg font-bold text-right mb-4">
							انتخاب استیج
						</h2>

						<div className="flex flex-col space-y-2">
							{stages.map((stage) => {
								const stageName =
									stage.stage === 1
										? "storage"
										: stage.stage === 2
										? "free"
										: `مرحله ${stage.stage - 2}`;

								return (
									<button
										key={stage.stage}
										onClick={() =>
											handleMoveToStage(stage.stage)
										}
										disabled={isSubmitting}
										className="text-right p-4 border border-gray-300 rounded-lg hover:bg-gray-100"
									>
										{stageName}
									</button>
								);
							})}
						</div>

						<button
							onClick={() => setShowStageDialog(false)}
							className="mt-6 w-full px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
						>
							بستن
						</button>
					</div>
				</div>
			)}

			{/* Mastery confirmation dialog */}
			{showMasteryConfirm && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<div className="bg-white rounded-lg p-6 w-[90%] max-w-md">
						<h2 className="text-lg font-bold text-right mb-4">
							تسلط بر کلمه
						</h2>
						<p className="text-right mb-6">
							آیا مطمئن هستید که این کلمه را به خاطر سپرده‌اید؟
						</p>

						<div className="flex justify-between">
							<button
								onClick={handleMasteryConfirm}
								className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600"
							>
								بلدم
							</button>
							<button
								onClick={() => setShowMasteryConfirm(false)}
								className="px-6 py-2 text-gray-700 border border-gray-500 rounded-lg hover:bg-gray-100"
							>
								بلد نیستم
							</button>
						</div>
					</div>
				</div>
			)}

			{/* Deck selection modal */}
			{showDeckModal && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<div className="bg-white rounded-lg p-6 w-[90%] max-w-md max-h-[80vh] overflow-y-auto">
						<h2 className="text-lg font-bold text-right mb-4">
							انتخاب فصل
						</h2>

						<div className="flex flex-col space-y-2 mb-4">
							{decks.map((deck) => (
								<button
									key={deck.id}
									onClick={() => setSelectedDeck(deck.id)}
									className={`text-right p-4 border rounded-lg ${
										selectedDeck === deck.id
											? "border-blue-500 bg-blue-50"
											: "border-gray-300 hover:bg-gray-100"
									}`}
								>
									{deck.name}
								</button>
							))}
						</div>

						<div className="flex justify-between mt-4">
							<button
								onClick={handleTransferCard}
								disabled={!selectedDeck}
								className={`px-6 py-2 rounded-lg ${
									!selectedDeck
										? "bg-gray-300 text-gray-500 cursor-not-allowed"
										: "bg-blue-500 text-white hover:bg-blue-600"
								}`}
							>
								انتقال
							</button>
							<button
								onClick={() => {
									setShowDeckModal(false);
									setSelectedDeck(null);
								}}
								className="px-6 py-2 text-gray-700 border border-gray-500 rounded-lg hover:bg-gray-100"
							>
								لغو
							</button>
						</div>
					</div>
				</div>
			)}

			{/* Card appearance modal */}
			<CardAppearanceModal
				isOpen={showAppearanceModal}
				onClose={() => setShowAppearanceModal(false)}
				onSave={(appearance) => {
					setCardAppearance(appearance);
					setShowAppearanceModal(false);
				}}
			/>

			{/* Video tutorial modal */}
			<VideoTutorialModal
				isOpen={showVideoModal}
				videoUrl={currentVideo?.url_link || videoData?.url_link}
				videoId={currentVideo?.id || videoData?.id}
				onClose={() => setShowVideoModal(false)}
				onReplay={() => console.log("Video replayed")}
				onUnderstand={markVideoAsViewed}
			/>

			{/* Loading indicator overlay */}
			{isSubmitting && (
				<div className="fixed inset-0 bg-black bg-opacity-10 pointer-events-none flex items-center justify-center">
					<div className="w-full h-1">
						<div className="h-full bg-blue-500 animate-pulse"></div>
					</div>
				</div>
			)}
		</div>
	);
}

export default WritingCard;
