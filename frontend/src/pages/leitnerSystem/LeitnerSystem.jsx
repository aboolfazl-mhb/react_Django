import React, {
	useState,
	useEffect,
	useCallback,
	useMemo,
	useRef,
} from "react";
import { useNavigate } from "react-router-dom";
import {
	FaFolderOpen,
	FaFolder,
	FaVideo,
	FaTrash,
	FaAngleDown,
	FaAngleUp,
	FaPlay,
	FaPlayCircle,
} from "react-icons/fa";
import { IoMenu, IoArrowBack, IoCheckmarkCircle, IoAdd } from "react-icons/io5";
import {
	AiOutlinePlus,
	AiOutlineEdit,
	AiOutlineFolder,
	AiOutlineCheck,
} from "react-icons/ai";
import { SiMicrosoftexcel } from "react-icons/si";
import {
	MdEdit,
	MdVideoLibrary,
	MdDriveFileRenameOutline,
	MdCreateNewFolder,
} from "react-icons/md";
import { BsThreeDotsVertical, BsArrowRightShort } from "react-icons/bs";

import { getData, postData, deleteData, patchData } from "../../services/api";

// TutorialButton Component - دکمه نمایش ویدیوی آموزشی
const TutorialButton = ({ onClick }) => {
	return (
		<button
			onClick={onClick}
			className="flex items-center justify-center w-10 h-10 rounded-full text-white transition-colors ml-2"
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
	folderName = null,
	itemName = null,
}) => {
	const videoRef = React.useRef(null);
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
						<h3 className="text-lg font-bold">
							{itemName
								? `آموزش ${itemName}`
								: folderName
								? `آموزش پوشه ${folderName}`
								: "ویدیوی آموزشی"}
						</h3>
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

// DeleteConfirmDialog Component
const DeleteConfirmDialog = ({ isOpen, onClose, onConfirm, isDeleting }) => {
	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
			<div className="bg-white rounded-lg p-6 w-full max-w-md">
				<h2 className="text-xl font-bold text-gray-800 text-center mb-4">
					حذف فصل
				</h2>
				<p className="text-gray-600 text-center mb-6">
					آیا مطمئن هستید که می‌خواهید این فصل را حذف کنید؟
				</p>
				<div className="flex justify-center gap-4">
					<button
						onClick={onConfirm}
						className="px-6 py-2 bg-red-500 text-white rounded-md hover:bg-red-600"
						disabled={isDeleting}
					>
						{isDeleting ? (
							<div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
						) : (
							"بله"
						)}
					</button>
					<button
						onClick={onClose}
						className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
						disabled={isDeleting}
					>
						خیر
					</button>
				</div>
			</div>
		</div>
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
	}
}

// محاسبه پیشرفت
const calculateProgress = (stageIntervals) => {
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

// CategoryItem Component - اصلاح شده
const CategoryItem = ({
	category,
	isDuplicate,
	onTap,
	onDelete,
	isAdmin,
	handleShowItemVideo,
	folderVideos, // اضافه کردن folderVideos به پراپس‌ها
}) => {
	const [isDeleting, setIsDeleting] = useState(false);
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);

	// محاسبه پیشرفت
	const progress = calculateProgress(category.stage_intervals);
	const progressText = `${Math.round(progress)}%`;

	// بررسی وجود ویدیو برای این آیتم
	const hasVideo =
		category.video_url ||
		(folderVideos && folderVideos[category.deck_name]);

	// تعیین رنگ پیشرفت
	const getProgressColor = () => {
		if (progress >= 80) return "text-[#00C853]"; // سبز پررنگ
		if (progress >= 50) return "text-[#64DD17]"; // سبز روشن
		if (progress >= 25) return "text-[#FFD600]"; // زرد
		if (progress > 0) return "text-[#FFAB00]"; // نارنجی
		return "text-[#9E9E9E]"; // خاکستری
	};

	const handleDelete = () => {
		setIsDeleting(true);
		onDelete(category);
		setShowDeleteDialog(false);
	};

	// تابع برای نمایش ویدیو با بررسی منبع آن
	const showVideo = (e) => {
		e.stopPropagation();
		if (category.video_url) {
			handleShowItemVideo(category);
		} else if (folderVideos && folderVideos[category.deck_name]) {
			handleShowItemVideo(folderVideos[category.deck_name]);
		}
	};

	return (
		<>
			<div className="w-full bg-white rounded-lg shadow-sm mb-2 overflow-hidden">
				<div
					className="p-3 flex justify-between items-center cursor-pointer"
					onClick={() => onTap(category)}
				>
					{/* سمت راست - نام آیتم */}
					<div className="flex items-center">
						<h3 className="text-gray-700 font-medium text-sm">
							{category.deck_name}
						</h3>

						{/* نمایش آیکن ویدیو اگر فصل دارای ویدیو باشد */}
						{hasVideo && (
							<button onClick={showVideo} className="mr-2">
								<FaVideo className="text-yellow-600 text-lg" />
							</button>
						)}
					</div>

					{/* سمت چپ - درصد پیشرفت و دکمه حذف */}
					<div className="flex items-center">
						<span
							className={`mx-2 font-medium text-sm ${getProgressColor()}`}
						>
							{progressText}
						</span>

						{isDuplicate &&
							(isDeleting ? (
								<div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
							) : (
								<div className="flex">
									<button
										onClick={(e) => {
											e.stopPropagation();
											setShowDeleteDialog(true);
										}}
										className="text-red-500 ml-2"
									>
										<FaTrash size={14} />
									</button>
								</div>
							))}
					</div>
				</div>
			</div>

			{/* دیالوگ تایید حذف */}
			<DeleteConfirmDialog
				isOpen={showDeleteDialog}
				onClose={() => setShowDeleteDialog(false)}
				onConfirm={handleDelete}
				isDeleting={isDeleting}
			/>
		</>
	);
};

// FolderTreeItem Component
function FolderTreeItem({
	node,
	expandedFolders,
	toggleFolder,
	onTap,
	onDelete,
	isAdmin,
	folderVideos,
	handleShowItemVideo,
}) {
	const isExpanded = expandedFolders[node.fullPath] || false;
	const hasVideo = folderVideos && folderVideos[node.name];
	console.log(folderVideos);
	const [showVideoDialog, setShowVideoDialog] = useState(false);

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
	const borderWidth = isExpanded ? "2px" : "1px";

	// محاسبه تعداد کل آیتم‌ها
	const totalItems =
		node.items.length +
		node.children.reduce((sum, child) => sum + countAllItems(child), 0);

	// شمارش تمام آیتم‌ها در یک نود
	function countAllItems(node) {
		return (
			node.items.length +
			node.children.reduce((sum, child) => sum + countAllItems(child), 0)
		);
	}

	return (
		<div className="mb-3">
			<div
				className="rounded-xl overflow-hidden transition-all duration-300"
				style={{
					backgroundColor: isExpanded
						? folderColor
						: `${folderColor}cc`,
					borderWidth: borderWidth,
					borderStyle: "solid",
					borderColor: isExpanded ? borderColor : `${borderColor}b3`,
				}}
			>
				<div
					className="p-4 cursor-pointer"
					onClick={() => toggleFolder(node.fullPath)}
				>
					<div className="flex justify-between items-center">
						{/* سمت راست - آیکن فولدر و نام */}
						<div className="flex items-center">
							<div className="relative">
								<FaFolderOpen className="text-2xl text-yellow-600" />
								{hasVideo && (
									<div className="absolute -bottom-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border border-white"></div>
								)}
							</div>

							<div className="mr-2">
								<div className="flex items-center">
									<h3 className="text-gray-800 font-semibold">
										{node.name}
									</h3>
								</div>
								{totalItems > 0 && (
									<p className="text-gray-500 text-xs">
										{totalItems} فصل
									</p>
								)}
							</div>
						</div>

						{/* سمت چپ - آیکن دراپ‌داون و ویدیو */}
						<div className="flex items-center gap-2">
							{hasVideo && (
								<button
									onClick={(e) => {
										e.stopPropagation();
										handleShowItemVideo(
											folderVideos[node.name]
										);
									}}
									className="w-8 h-8 rounded-full bg-yellow-600 flex items-center justify-center"
								>
									<FaPlay className="text-white text-sm" />
								</button>
							)}

							{isExpanded ? (
								<FaAngleUp className="text-gray-600 text-xl" />
							) : (
								<FaAngleDown className="text-gray-600 text-xl" />
							)}
						</div>
					</div>
				</div>
			</div>

			{/* محتویات پوشه */}
			<div
				className="overflow-hidden transition-all duration-300"
				style={{
					maxHeight: isExpanded ? "5000px" : "0",
					opacity: isExpanded ? 1 : 0,
					visibility: isExpanded ? "visible" : "hidden",
					padding: isExpanded ? "12px" : "0",
				}}
			>
				{/* زیرپوشه‌ها */}
				{node.children.map((childNode, index) => (
					<div
						key={`${childNode.fullPath}-${index}`}
						className="border-r-2 border-dashed pr-4 mr-2"
						style={{
							borderColor: "#D4AF37",
						}}
					>
						<FolderTreeItem
							node={childNode}
							expandedFolders={expandedFolders}
							toggleFolder={toggleFolder}
							onTap={onTap}
							onDelete={onDelete}
							isAdmin={isAdmin}
							folderVideos={folderVideos}
							handleShowItemVideo={handleShowItemVideo}
						/>
					</div>
				))}

				{/* آیتم‌های پوشه */}
				{node.items.length > 0 && (
					<div
						className={`${
							node.children.length > 0
								? "border-r-2 border-dashed pr-4 mr-2"
								: ""
						}`}
						style={{
							borderColor: "#D4AF37",
						}}
					>
						{/*  در بخش آیتم‌های پوشه در کامپوننت FolderTreeItem */}
						{node.items.map(([category, isDuplicate], index) => (
							<CategoryItem
								key={`${category.id}-${index}`}
								category={category}
								isDuplicate={isDuplicate}
								onTap={onTap}
								onDelete={onDelete}
								isAdmin={isAdmin}
								handleShowItemVideo={handleShowItemVideo}
								folderVideos={folderVideos} // اضافه کردن این پراپ
							/>
						))}
					</div>
				)}
			</div>
		</div>
	);
}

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

// LeitnerSystem Component
function LeitnerSystem() {
	const navigate = useNavigate();
	const [categories, setCategories] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [expandedFolders, setExpandedFolders] = useState({});
	const [menuOpen, setMenuOpen] = useState(false);
	const menuRef = useRef(null);

	const [videoData, setVideoData] = useState(null);
	const [showVideoModal, setShowVideoModal] = useState(false);
	const [folderVideos, setFolderVideos] = useState({});
	const [currentVideo, setCurrentVideo] = useState(null);
	const [selectedItemVideo, setSelectedItemVideo] = useState(null);
	const [showItemVideoModal, setShowItemVideoModal] = useState(false);

	// اضافه کردن state‌های جدید برای ویدیوهای آموزشی
	const [tutorialVideos, setTutorialVideos] = useState([]);

	// برای تست، می‌توانیم isAdmin را true قرار دهیم
	const [isAdmin, setIsAdmin] = useState(false);

	// تابع جدید برای تغییر وضعیت فولدر
	const toggleFolder = (path) => {
		setExpandedFolders((prev) => ({
			...prev,
			[path]: !prev[path],
		}));
	};

	// بررسی وضعیت ادمین بودن کاربر
	const checkAdminStatus = useCallback(async () => {
		try {
			const response = await getData("users/is-admin/");
			setIsAdmin(response.is_admin || false);
		} catch (error) {
			console.error("Error checking admin status:", error);
			setIsAdmin(false);
		}
	}, []);

	const fetchTutorialVideo = async () => {
		try {
			const response = await getData(
				"videos/video-unviewed/leitner-system-list-screen/"
			);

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

			if (Array.isArray(response) && response.length > 0) {
				// فیلتر کردن ویدیوها برای صفحه لایتنر با استفاده از slug
				const leitnerVideos = response.filter(
					(video) => video.slug === "leitner-system-list-screen"
				);
				setTutorialVideos(leitnerVideos);
			}
		} catch (error) {
			console.error("Error fetching all tutorial videos:", error);
		}
	};

	// نمایش ویدیوی آموزشی به درخواست کاربر
	const handleShowTutorialVideo = () => {
		if (tutorialVideos.length > 0) {
			setCurrentVideo(tutorialVideos[0]);
			setShowVideoModal(true);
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
			const response = await getData("videos/folder/");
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

	// نمایش ویدیوی آیتم - بهبود یافته
	const handleShowItemVideo = (itemOrVideo) => {
		// اگر آبجکت ویدیو دریافت شده است
		if (typeof itemOrVideo === "object") {
			if (itemOrVideo.url_link) {
				// آبجکت از folderVideos
				setSelectedItemVideo({
					url: itemOrVideo.url_link,
					name: itemOrVideo.folder_name,
				});
				setShowItemVideoModal(true);
				return;
			} else if (itemOrVideo.video_url) {
				// آبجکت از categories
				setSelectedItemVideo({
					url: itemOrVideo.video_url,
					name: itemOrVideo.deck_name,
				});
				setShowItemVideoModal(true);
				return;
			}
		}
	};

	// بستن ویدیوی آیتم
	const handleCloseItemVideo = () => {
		setShowItemVideoModal(false);
		setSelectedItemVideo(null);
	};

	// Fetch categories from backend and update Leitner boxes if needed
	async function fetchCategories() {
		setIsLoading(true);
		try {
			// Fetch categories and decks
			const data = await getData("leitner/lightner-boxes/");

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

	// اثر جانبی برای بستن منو با کلیک خارج از آن
	useEffect(() => {
		const handleClickOutside = (event) => {
			if (menuRef.current && !menuRef.current.contains(event.target)) {
				setMenuOpen(false);
			}
		};

		document.addEventListener("mousedown", handleClickOutside);
		return () => {
			document.removeEventListener("mousedown", handleClickOutside);
		};
	}, []);

	// Fetch categories from the backend
	useEffect(() => {
		const authToken = localStorage.getItem("authToken");

		if (!authToken) {
			navigate("/");
			return;
		}

		fetchCategories();
		checkAdminStatus();
		fetchTutorialVideo();
		fetchFolderVideos();
		fetchAllTutorialVideos();
	}, [navigate, checkAdminStatus]);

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
			alert("فصل با موفقیت حذف شد!");
		} catch (error) {
			console.error("Error deleting category:", error);
			alert("خطا در حذف فصل. لطفاً مجدداً تلاش کنید.");
		}
	};

	// ساخت درخت پوشه‌ها
	const folderTree = useMemo(() => {
		return buildFolderTree(categories);
	}, [categories]);

	return (
		<div className="font-Dana min-h-screen bg-gray-50 text-gray-800">
			{/* Top Bar */}
			<div className="relative flex items-center justify-between px-4 py-3 bg-white shadow-md">
				<div className="flex items-center">
					<div className="relative" ref={menuRef}>
						<button
							onClick={() => setMenuOpen((prev) => !prev)}
							className="text-gray-800 text-xl"
						>
							<IoMenu />
						</button>

						{/* Dropdown Menu */}
						{menuOpen && (
							<div className="absolute left-0 mt-2 w-[250px] bg-gray-100 shadow-lg rounded-lg p-2 z-50">
								<button
									className="flex items-center justify-end gap-x-2 w-full px-3 py-2 text-gray-800 hover:bg-gray-200 rounded-lg"
									onClick={() => {
										setMenuOpen(false);
										navigate("/categories");
									}}
								>
									<span>مدیریت فصل‌ها</span>
									<div className="flex items-center">
										<AiOutlineFolder />
									</div>
								</button>
							</div>
						)}
					</div>

					<TutorialButton onClick={handleShowTutorialVideo} />
				</div>

				<h1 className="text-lg font-bold text-right flex-grow">
					فصل‌ها
				</h1>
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
							handleShowItemVideo={handleShowItemVideo}
						/>
					))}
				</div>
			)}

			{/* ویدیوی آموزشی صفحه (نمایش خودکار) */}
			{videoData && !currentVideo && (
				<VideoTutorialModal
					isOpen={showVideoModal}
					videoUrl={videoData.url_link}
					videoId={videoData.id}
					onClose={() => setShowVideoModal(false)}
					onReplay={() => console.log("ویدیو مجدداً پخش شد")}
					onUnderstand={() => markVideoAsViewed()}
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

			{/* ویدیوی آموزشی آیتم */}
			{selectedItemVideo && (
				<VideoTutorialModal
					isOpen={showItemVideoModal}
					videoUrl={selectedItemVideo.url}
					itemName={selectedItemVideo.name}
					onClose={handleCloseItemVideo}
					onReplay={() => console.log("ویدیو مجدداً پخش شد")}
					onUnderstand={handleCloseItemVideo}
				/>
			)}
		</div>
	);
}

export default LeitnerSystem;
