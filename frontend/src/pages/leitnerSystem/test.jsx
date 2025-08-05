import React, { useEffect, useState, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
// icons
import {
	FaFolderOpen,
	FaPlayCircle,
	FaVideo,
	FaTrash,
	FaAngleDown,
	FaAngleUp,
} from "react-icons/fa";

// files
import { getData, postData } from "../../services/api";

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

// تعریف کلاس FolderNode برای ساختار درختی
class FolderNode {
	constructor(name, fullPath, level) {
		this.name = name;
		this.fullPath = fullPath;
		this.level = level;
		this.children = [];
		this.items = [];
		this.isExpanded = false;
	}
}

// محاسبه پیشرفت
const calculateProgress = (stageIntervals) => {
	// برای اشکال‌زدایی
	console.log("Calculating progress with:", stageIntervals);

	// بررسی وجود داده
	if (!stageIntervals || stageIntervals.length === 0) return 0;

	// محاسبه کل کارت‌ها
	const totalCards = stageIntervals.reduce(
		(sum, stage) => sum + stage.counts,
		0
	);
	if (totalCards === 0) return 0;

	// پیدا کردن بالاترین مرحله
	const maxStage = Math.max(...stageIntervals.map((stage) => stage.stage));
	if (maxStage <= 1) return 0; // اگر فقط مرحله 1 داریم، پیشرفت صفر است

	let weightedSum = 0;
	let totalPossibleScore = 0;

	stageIntervals.forEach((stage) => {
		// وزن این مرحله - مراحل بالاتر وزن بیشتری دارند
		const weight = (stage.stage - 1) / (maxStage - 1);

		// امتیاز این مرحله = تعداد کارت‌ها × وزن مرحله
		weightedSum += stage.counts * weight;

		// حداکثر امتیاز ممکن
		totalPossibleScore += stage.counts;
	});

	// محاسبه درصد پیشرفت کلی
	return totalPossibleScore > 0
		? (weightedSum / totalPossibleScore) * 100
		: 0;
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

// ساخت ساختار درختی از داده‌ها
const buildFolderTree = (categories) => {
	const rootNodes = [];
	const allNodes = {};
	const deckNameCount = {};

	// محاسبه تعداد تکرار نام‌ها
	categories.forEach((category) => {
		const name = category.deck_name;
		if (name.startsWith("/")) {
			const parts = name.substring(1).split("/");
			if (parts.length >= 2) {
				const fileName = parts[parts.length - 1];
				deckNameCount[fileName] = (deckNameCount[fileName] || 0) + 1;
			}
		} else {
			deckNameCount[name] = (deckNameCount[name] || 0) + 1;
		}
	});

	categories.forEach((category) => {
		const name = category.deck_name;

		if (name.startsWith("/")) {
			const parts = name.substring(1).split("/");
			if (parts.length >= 2) {
				const fileName = parts[parts.length - 1];
				const isDuplicate = deckNameCount[fileName] > 1;

				// ایجاد یا پیدا کردن پوشه‌های والد
				let currentPath = "";
				let parentNode = null;

				for (let i = 0; i < parts.length - 1; i++) {
					currentPath +=
						currentPath.length === 0 ? parts[i] : `/${parts[i]}`;

					const existingNode = allNodes[currentPath];
					if (existingNode) {
						parentNode = existingNode;
					} else {
						const newNode = new FolderNode(
							parts[i],
							currentPath,
							i
						);
						allNodes[currentPath] = newNode;

						if (parentNode) {
							parentNode.children.push(newNode);
						} else {
							rootNodes.push(newNode);
						}
						parentNode = newNode;
					}
				}

				// اضافه کردن آیتم به آخرین پوشه
				if (parentNode) {
					parentNode.items.push([
						{ ...category, deck_name: fileName },
						isDuplicate,
					]);
				}
			}
		} else {
			// آیتم‌های بدون پوشه
			const isDuplicate = deckNameCount[name] > 1;
			let defaultNode = allNodes["بدون دسته"];
			if (!defaultNode) {
				defaultNode = new FolderNode("بدون دسته", "بدون دسته", 0);
				allNodes["بدون دسته"] = defaultNode;
				rootNodes.push(defaultNode);
			}
			defaultNode.items.push([category, isDuplicate]);
		}
	});

	// مرتب‌سازی
	const sortNode = (node) => {
		node.children.sort((a, b) => a.name.localeCompare(b.name));
		node.items.sort((a, b) => a[0].deck_name.localeCompare(b[0].deck_name));
		node.children.forEach(sortNode);
	};

	rootNodes.sort((a, b) => a.name.localeCompare(b.name));
	rootNodes.forEach(sortNode);

	return rootNodes;
};

// شمارش تمام آیتم‌ها در یک نود
const countAllItems = (node) => {
	return (
		node.items.length +
		node.children.reduce((sum, child) => sum + countAllItems(child), 0)
	);
};

// کامپوننت SubCategoryItem
const SubCategoryItem = ({
	category,
	isDuplicate,
	onTap,
	onDelete,
	isAdmin = false,
}) => {
	const [isDeleting, setIsDeleting] = useState(false);
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);
	const [showVideoDialog, setShowVideoDialog] = useState(false);

	const progress = calculateProgress(category.stage_intervals);
	const progressText = `${Math.round(progress)}%`;

	let progressColor = "#9E9E9E"; // خاکستری (پیش‌فرض)
	if (progress >= 80) progressColor = "#4CAF50"; // سبز پررنگ
	else if (progress >= 50) progressColor = "#8BC34A"; // سبز روشن
	else if (progress >= 25) progressColor = "#FFC107"; // زرد
	else if (progress > 0) progressColor = "#FF9800"; // نارنجی

	return (
		<>
			{/* دیالوگ حذف */}
			{showDeleteDialog && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<div className="bg-white rounded-lg p-6 max-w-sm mx-auto">
						<h3 className="text-lg font-bold mb-4">حذف فصل</h3>
						<p>آیا مطمئن هستید که می‌خواهید این فصل را حذف کنید؟</p>
						<div className="flex justify-end mt-6 gap-3">
							<button
								onClick={() => setShowDeleteDialog(false)}
								className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
							>
								خیر
							</button>
							<button
								onClick={() => {
									setIsDeleting(true);
									setShowDeleteDialog(false);
									onDelete(category);
								}}
								className="px-4 py-2 text-white bg-red-500 rounded-md hover:bg-red-600"
							>
								بله
							</button>
						</div>
					</div>
				</div>
			)}

			{/* آیتم اصلی */}
			<div
				className="p-3 rounded-lg bg-white cursor-pointer shadow text-right mb-2"
				onClick={() => !isDeleting && onTap(category)}
			>
				<div className="flex justify-between items-center">
					<div className="flex-1">
						<div>{category.deck_name}</div>
						{category.video_url && (
							<div className="text-gray-500 text-xs mt-1">
								دارای ویدیوی آموزشی
							</div>
						)}
					</div>

					{/* نمایش درصد پیشرفت */}
					<div className="flex items-center gap-2">
						<span
							style={{ color: progressColor, fontWeight: "bold" }}
						>
							{progressText}
						</span>

						{isDuplicate &&
							(isDeleting ? (
								<div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
							) : (
								<button
									onClick={(e) => {
										e.stopPropagation();
										setShowDeleteDialog(true);
									}}
									className="text-red-500 hover:text-red-700"
								>
									<FaTrash />
								</button>
							))}
					</div>
				</div>
			</div>
		</>
	);
};

// کامپوننت FolderTreeItem با بهبود ظاهری برای نمایش سلسله مراتب
const FolderTreeItem = ({
	node,
	expandedFolders,
	toggleFolder,
	onTap,
	onDelete,
	isAdmin,
	folderVideos = {},
	level = 0, // اضافه کردن پارامتر level برای تورفتگی
}) => {
	const isExpanded = expandedFolders[node.fullPath] || false;
	const folderVideo = folderVideos[node.name];
	const [showVideoDialog, setShowVideoDialog] = useState(false);
	const hasVideo = folderVideo != null;

	// رنگ‌های پوشه بر اساس سطح
	const folderColors = [
		"#FFE4B5", // سطح 0 - کرم اصلی
		"#FFF8DC", // سطح 1 - کرم روشن‌تر
		"#FFEFD5", // سطح 2 - کرم ملایم
		"#FAEBD7", // سطح 3 - کرم آنتیک
		"#FFE4E1", // سطح 4 - کرم صورتی
		"#FFFAF0", // سطح 5 - کرم خیلی روشن
		"#FFE4CD", // سطح 6 - کرم نارنجی
		"#FDF5E6", // سطح 7 - کرم طلایی
	];

	const borderColors = [
		"#D4AF37", // طلایی
		"#DAA520", // طلایی تیره
		"#B8860B", // طلایی تیره‌تر
		"#CD853F", // قهوه‌ای طلایی
		"#DEB887", // قهوه‌ای روشن
		"#F0E68C", // خاکی
		"#EEE8AA", // خاکی روشن
		"#FFD700", // طلایی خالص
	];

	const folderColor = folderColors[node.level % folderColors.length];
	const borderColor = borderColors[node.level % borderColors.length];

	const totalItems = countAllItems(node);

	return (
		<div
			className={`mb-4 w-full ${
				level > 0 ? "border-l-2 border-gray-300 pl-4 ml-2" : ""
			}`}
		>
			{/* ویدیو دیالوگ */}
			{showVideoDialog && folderVideo && (
				<VideoTutorialModal
					isOpen={showVideoDialog}
					videoUrl={folderVideo.url_link}
					onClose={() => setShowVideoDialog(false)}
					onReplay={() => console.log("ویدیو پوشه مجدداً پخش شد")}
					onUnderstand={() => setShowVideoDialog(false)}
				/>
			)}

			{/* کارت پوشه */}
			<div
				className={`rounded-lg p-4 cursor-pointer transition-all duration-300 w-full ${
					level > 0 ? "relative" : ""
				}`}
				style={{
					backgroundColor: isExpanded
						? folderColor
						: `${folderColor}cc`,
					borderWidth: isExpanded ? "2px" : "1px",
					borderStyle: "solid",
					borderColor: isExpanded ? borderColor : `${borderColor}b3`,
					borderRadius: "12px",
				}}
				onClick={(e) => {
					e.stopPropagation();
					toggleFolder(node.fullPath);
				}}
			>
				{/* نشانگر سطح فولدر (برای فولدرهای سطح 1 به بالا) */}
				{level > 0 && (
					<div
						className="absolute -left-4 top-1/2 w-2 h-[2px] bg-gray-300"
						style={{ transform: "translateY(-50%)" }}
					></div>
				)}

				<div className="flex items-center justify-between">
					<div className="flex items-center gap-2">
						<div className="relative">
							<FaFolderOpen className="text-2xl text-yellow-600" />
							{hasVideo && (
								<div className="absolute -bottom-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border border-white"></div>
							)}
						</div>
						<div className="mr-2">
							<div className="font-semibold text-lg">
								{node.name}
							</div>
							{hasVideo && (
								<div className="text-gray-600 text-xs">
									دارای ویدیوی آموزشی
								</div>
							)}
							{totalItems > 0 && (
								<div className="text-gray-600 text-xs">
									{totalItems} فصل
								</div>
							)}
						</div>
					</div>

					<div className="flex items-center">
						{hasVideo && (
							<div
								className="w-10 h-10 rounded-full bg-[#E65100] flex items-center justify-center cursor-pointer animate-pulse mr-2"
								onClick={(e) => {
									e.stopPropagation();
									setShowVideoDialog(true);
								}}
							>
								<FaPlayCircle className="text-white text-xl" />
							</div>
						)}
						{isExpanded ? (
							<FaAngleUp className="text-gray-600" />
						) : (
							<FaAngleDown className="text-gray-600" />
						)}
					</div>
				</div>
			</div>

			{/* محتویات پوشه */}
			<div
				className={`mt-4 space-y-2 overflow-hidden ${
					isExpanded
						? "border-r-2 border-dashed border-gray-300 pr-4 mr-2"
						: ""
				}`}
				style={{
					maxHeight: isExpanded ? "5000px" : "0",
					opacity: isExpanded ? 1 : 0,
					visibility: isExpanded ? "visible" : "hidden",
					transition: isExpanded
						? "max-height 0.3s ease-in, opacity 0.3s ease-in, visibility 0s"
						: "max-height 0.3s ease-out, opacity 0.3s ease-out, visibility 0s 0.3s",
				}}
			>
				{/* زیرپوشه‌ها */}
				{node.children.map((childNode, index) => (
					<FolderTreeItem
						key={`${childNode.fullPath}-${index}`}
						node={childNode}
						expandedFolders={expandedFolders}
						toggleFolder={toggleFolder}
						onTap={onTap}
						onDelete={onDelete}
						isAdmin={isAdmin}
						folderVideos={folderVideos}
						level={level + 1} // افزایش سطح برای زیرپوشه‌ها
					/>
				))}

				{/* آیتم‌های پوشه */}
				<div
					className={`${
						node.children.length > 0
							? "border-r-2 border-dashed border-gray-300 pr-4 mr-2"
							: ""
					}`}
				>
					{node.items
						.filter(
							([category]) =>
								!category.deck_name.startsWith("#W#")
						)
						.map(([category, isDuplicate], index) => (
							<SubCategoryItem
								key={`${category.id}-${index}`}
								category={category}
								isDuplicate={isDuplicate}
								onTap={onTap}
								onDelete={onDelete}
								isAdmin={isAdmin}
							/>
						))}
				</div>
			</div>
		</div>
	);
};

function LeitnerSystem() {
	const navigate = useNavigate();
	const [categories, setCategories] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	// تغییر نام state برای وضوح بیشتر و تغییر مدیریت وضعیت فولدرها
	const [expandedFolders, setExpandedFolders] = useState({});

	const [videoData, setVideoData] = useState(null);
	const [showVideoModal, setShowVideoModal] = useState(false);
	const [folderVideos, setFolderVideos] = useState({});
	const [currentFolderVideo, setCurrentFolderVideo] = useState(null);

	// اضافه کردن state‌های جدید برای ویدیوهای آموزشی
	const [tutorialVideos, setTutorialVideos] = useState([]);
	const [currentVideo, setCurrentVideo] = useState(null);

	// برای تست، می‌توانیم isAdmin را true قرار دهیم
	const [isAdmin, setIsAdmin] = useState(false);

	// تابع جدید برای تغییر وضعیت فولدر
	const toggleFolder = (path) => {
		setExpandedFolders((prev) => ({
			...prev,
			[path]: !prev[path],
		}));
	};

	const fetchTutorialVideo = async () => {
		try {
			const response = await getData(
				"videos/video-unviewed/leitner-system-list-screen/"
			);

			console.log("Video API response:", response);

			if (response && response.id) {
				setVideoData(response);
				setShowVideoModal(true);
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
				// فیلتر کردن ویدیوها برای صفحه لایتنر با استفاده از slug
				const leitnerVideos = response.filter(
					(video) => video.slug === "leitner-system-list-screen"
				);
				setTutorialVideos(leitnerVideos);

				console.log("Leitner system videos:", leitnerVideos);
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

	const markVideoAsViewed = async () => {
		try {
			if (videoData && videoData.id) {
				await postData(
					`videos/video-is-viewed/leitner-system-list-screen/`,
					{
						video_id: videoData.id,
					}
				);
				setShowVideoModal(false);
			}
		} catch (error) {
			console.error("Error marking video as viewed:", error);
			setShowVideoModal(false);
		}
	};

	const fetchFolderVideos = async () => {
		try {
			const response = await getData("videos/folder-videos/");
			const videos = {};

			if (Array.isArray(response)) {
				response.forEach((video) => {
					if (video.folder_name) {
						videos[video.folder_name] = video;
					}
				});
			}

			setFolderVideos(videos);
		} catch (error) {
			console.error("Error fetching folder videos:", error);
		}
	};

	// Fetch categories from backend and update Leitner boxes if needed
	async function fetchCategories() {
		setIsLoading(true);
		try {
			// Fetch categories and decks
			const data = await getData("leitner/lightner-boxes/");
			console.log("Fetched Leitner boxes:", data); // اضافه کردن log برای بررسی داده‌ها

			const decks = await getData("leitner/decks/");

			// Extract deck IDs from Leitner boxes response
			const dataDeckIds = data.map((item) => item.deck);
			// Filter decks to find which ones are missing in Leitner boxes
			const missingDecks = decks.filter(
				(deck) => !dataDeckIds.includes(deck.id)
			);

			// For each missing deck, call the API to add it to Leitner
			for (const deck of missingDecks) {
				await addDeckToLeitner(deck.id);
			}

			// Set categories from the Leitner boxes
			setCategories(data);
		} catch (error) {
			console.error(
				"Failed to fetch categories or update Leitner boxes:",
				error
			);
		} finally {
			setIsLoading(false);
		}
	}

	// Function to call the POST API to add a deck to Leitner
	async function addDeckToLeitner(deckId) {
		try {
			const response = await postData("leitner/lightner-boxes/", {
				deck: deckId.toString(), // Convert ID to string if required
			});
			console.log(
				`Successfully added deck ${deckId} to Leitner:`,
				response
			);
		} catch (error) {
			console.error(`Failed to add deck ${deckId} to Leitner:`, error);
		}
	}

	// Fetch categories from the backend
	useEffect(() => {
		fetchCategories();
		fetchTutorialVideo();
		fetchFolderVideos();
		fetchAllTutorialVideos(); // اضافه کردن این خط
	}, []);

	// Navigate to the specific Leitner box
	const handleCategoryClick = (category) => {
		navigate(`/leitner-box/${category.id}/${category.deck}`);
	};

	// حذف یک فصل
	const handleDeleteCategory = async (category) => {
		try {
			await postData(`leitner/delete-lightner-box/${category.id}/`, {});
			// بعد از حذف، لیست را به‌روز می‌کنیم
			fetchCategories();
		} catch (error) {
			console.error("Error deleting category:", error);
			alert("خطا در حذف فصل");
		}
	};

	// ساخت درخت پوشه‌ها
	const folderTree = useMemo(() => {
		return buildFolderTree(categories);
	}, [categories]);

	return (
		<div className="font-Dana min-h-screen bg-gray-50 text-gray-800">
			{/* Top Bar */}
			<div className="flex items-center justify-between px-4 py-3 bg-white shadow-md">
				<TutorialButton onClick={handleShowTutorialVideo} />
				<h1 className="text-lg font-bold text-right">فصل‌ها</h1>
			</div>

			{/* Loading Indicator */}
			{isLoading ? (
				<div className="flex justify-center items-center h-[80vh]">
					<div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
				</div>
			) : categories.length === 0 ? (
				<div className="flex justify-center items-center h-[80vh]">
					<p className="text-lg text-gray-400">هیچ فصلی یافت نشد</p>
				</div>
			) : (
				// نمایش ساختار درختی فولدرها
				<div className="p-4 text-right" dir="rtl">
					{folderTree.map((rootNode, index) => (
						<FolderTreeItem
							key={`${rootNode.fullPath}-${index}`}
							node={rootNode}
							expandedFolders={expandedFolders}
							toggleFolder={toggleFolder}
							onTap={handleCategoryClick}
							onDelete={handleDeleteCategory}
							isAdmin={isAdmin}
							folderVideos={folderVideos}
						/>
					))}
				</div>
			)}

			{/* مودال ویدیوی آموزشی اصلی (نمایش خودکار) */}
			{videoData && !currentVideo && (
				<VideoTutorialModal
					isOpen={showVideoModal}
					videoUrl={videoData.url_link}
					videoId={videoData.id}
					onClose={() => setShowVideoModal(false)}
					onReplay={() => console.log("ویدیو مجدداً پخش شد")}
					onUnderstand={markVideoAsViewed}
				/>
			)}

			{/* مودال ویدیوی آموزشی (برای نمایش با کلیک کاربر) */}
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
					onUnderstand={() => {
						// Mark as viewed if needed
						if (currentVideo.id) {
							postData(
								`videos/video-is-viewed/leitner-system-list-screen/`,
								{
									video_id: currentVideo.id,
								}
							).then(() => {
								setShowVideoModal(false);
								setCurrentVideo(null);
							});
						} else {
							setShowVideoModal(false);
							setCurrentVideo(null);
						}
					}}
				/>
			)}

			{/* مودال ویدیوی پوشه */}
			{currentFolderVideo && (
				<VideoTutorialModal
					isOpen={!!currentFolderVideo}
					videoUrl={currentFolderVideo.url_link}
					videoId={currentFolderVideo.id}
					onClose={() => setCurrentFolderVideo(null)}
					onReplay={() => console.log("ویدیو پوشه مجدداً پخش شد")}
					onUnderstand={() => setCurrentFolderVideo(null)}
				/>
			)}
		</div>
	);
}

export default LeitnerSystem;
