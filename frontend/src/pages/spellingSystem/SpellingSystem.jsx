import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
	FaFolderOpen,
	FaFolder,
	FaPlayCircle,
	FaVideo,
	FaTrash,
	FaAngleDown,
	FaAngleUp,
	FaPlay,
} from "react-icons/fa";

import { getData, postData, deleteData } from "../../services/api";

// کامپوننت‌های مودال
const VideoTutorialModal = ({
	isOpen,
	videoUrl,
	onClose,
	onReplay,
	onUnderstand,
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

// کامپوننت دکمه آموزش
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

// کامپوننت دیالوگ حذف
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

// کامپوننت دیالوگ آپلود ویدیو
const VideoUploadDialog = ({
	isOpen,
	onClose,
	onSave,
	initialUrl = "",
	categoryId,
	isLoading,
	error,
	success,
}) => {
	const [videoUrl, setVideoUrl] = useState(initialUrl);

	useEffect(() => {
		setVideoUrl(initialUrl);
	}, [initialUrl]);

	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
			<div className="bg-white rounded-lg p-6 w-full max-w-md">
				<h2 className="text-xl font-bold text-gray-800 text-center mb-4">
					افزودن/ویرایش ویدیو
				</h2>
				<div className="mb-6">
					<label className="block text-gray-700 mb-2">
						لینک ویدیو:
					</label>
					<input
						type="text"
						value={videoUrl}
						onChange={(e) => setVideoUrl(e.target.value)}
						className="w-full p-2 border border-gray-300 rounded-md"
						disabled={isLoading}
					/>

					{isLoading && (
						<div className="flex items-center justify-center mt-4">
							<div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mr-2"></div>
							<span>در حال بروزرسانی...</span>
						</div>
					)}

					{error && (
						<p className="text-red-500 text-center mt-2">{error}</p>
					)}

					{success && (
						<p className="text-green-500 text-center mt-2">
							بروزرسانی با موفقیت انجام شد
						</p>
					)}
				</div>
				<div className="flex justify-center gap-4">
					<button
						onClick={() => onSave(categoryId, videoUrl)}
						className="px-6 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600"
						disabled={isLoading}
					>
						ذخیره
					</button>
					<button
						onClick={onClose}
						className="px-6 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300"
						disabled={isLoading}
					>
						انصراف
					</button>
				</div>
			</div>
		</div>
	);
};

// کامپوننت آیتم زیر پوشه
const SubCategoryItem = ({
	category,
	isDuplicate,
	onTap,
	onDelete,
	isAdmin,
	onVideoUpload,
}) => {
	const [isDeleting, setIsDeleting] = useState(false);
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);
	const [showVideoDialog, setShowVideoDialog] = useState(false);

	// محاسبه درصد پیشرفت
	const calculateProgress = (stageIntervals) => {
		if (!stageIntervals || stageIntervals.length === 0) return 0;

		const totalCards = stageIntervals.reduce(
			(sum, stage) => sum + stage.counts,
			0
		);
		if (totalCards === 0) return 0;

		const maxStage = Math.max(
			...stageIntervals.map((stage) => stage.stage)
		);

		let weightedSum = 0;
		let totalPossibleScore = 0;

		stageIntervals.forEach((stage) => {
			const weight = (stage.stage - 1) / (maxStage - 1);
			weightedSum += stage.counts * weight;
			totalPossibleScore += stage.counts;
		});

		return totalPossibleScore > 0
			? (weightedSum / totalPossibleScore) * 100
			: 0;
	};

	const progress = calculateProgress(category.stage_intervals);
	const progressText = `${Math.round(progress)}%`;

	// تعیین رنگ پیشرفت
	const getProgressColor = () => {
		if (progress >= 80) return "text-[#4CAF50]";
		if (progress >= 50) return "text-[#8BC34A]";
		if (progress >= 25) return "text-[#FFC107]";
		if (progress > 0) return "text-[#FF9800]";
		return "text-[#9E9E9E]";
	};

	const handleDelete = () => {
		setIsDeleting(true);
		onDelete(category);
		setShowDeleteDialog(false);
	};

	return (
		<>
			<div className="w-full bg-white rounded-md shadow-sm mb-2 overflow-hidden">
				<div
					className="p-4 flex justify-between items-center cursor-pointer"
					onClick={() => onTap(category)}
				>
					<div className="flex-1">
						<h3 className="text-[#444444] font-medium text-base">
							{category.deck_name}
						</h3>
					</div>

					<div className="flex items-center">
						{category.video_url && (
							<button
								onClick={(e) => {
									e.stopPropagation();
									setShowVideoDialog(true);
								}}
								className="mr-2"
							>
								<img
									src="/assets/leitnerboxvideo.png"
									alt="ویدیو"
									className="w-6 h-6"
								/>
							</button>
						)}

						<span
							className={`mx-2 font-medium text-sm ${getProgressColor()}`}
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
									className="text-red-500"
								>
									<FaTrash size={16} />
								</button>
							))}
					</div>
				</div>

				{isAdmin && (
					<>
						<div className="h-[2px] mx-4 bg-gradient-to-r from-transparent via-blue-300/30 to-transparent"></div>
						<p
							className="text-gray-500 text-xs text-center py-1"
							onClick={(e) => {
								e.stopPropagation();
								onVideoUpload(category);
							}}
						>
							برای افزودن/ویرایش ویدیو، نگه دارید
						</p>
					</>
				)}
			</div>

			{/* دیالوگ نمایش ویدیو */}
			{showVideoDialog && category.video_url && (
				<VideoTutorialModal
					isOpen={showVideoDialog}
					videoUrl={category.video_url}
					onClose={() => setShowVideoDialog(false)}
					onReplay={() => {}}
					onUnderstand={() => setShowVideoDialog(false)}
				/>
			)}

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

// ساختار درختی پوشه برای SpellingSystem
function FolderTreeItem({
	node,
	expandedFolders,
	toggleFolder,
	onTap,
	onDelete,
	isAdmin,
	folderVideos,
}) {
	const isExpanded = expandedFolders[node.fullPath] || false;
	const [showVideoDialog, setShowVideoDialog] = useState(false);

	// یافتن ویدیوی مربوط به این پوشه
	const folderVideo = folderVideos?.find((v) => v.folder_name === node.name);

	// رنگ‌های پوشه برای SpellingSystem - رنگ آبی متمایل به سبز
	const folderColors = [
		"bg-[#E0F7FA]", // آبی-سبز روشن
		"bg-[#B2EBF2]", // آبی-سبز متوسط
		"bg-[#80DEEA]", // آبی-سبز
		"bg-[#4DD0E1]", // آبی-سبز تیره‌تر
		"bg-[#26C6DA]", // آبی-سبز تیره
		"bg-[#00BCD4]", // آبی-سبز اصلی
		"bg-[#00ACC1]", // آبی-سبز تیره‌تر
		"bg-[#0097A7]", // آبی-سبز خیلی تیره
	];

	const borderColors = [
		"border-[#00BCD4]",
		"border-[#00ACC1]",
		"border-[#0097A7]",
		"border-[#00838F]",
		"border-[#006064]",
		"border-[#00796B]",
		"border-[#00695C]",
		"border-[#004D40]",
	];

	const folderColor = folderColors[node.level % folderColors.length];
	const borderColor = borderColors[node.level % borderColors.length];
	const borderWidth = isExpanded ? "border-2" : "border";

	// محاسبه تعداد کل آیتم‌ها
	const countAllItems = (node) => {
		return (
			node.items.length +
			node.children.reduce((sum, child) => sum + countAllItems(child), 0)
		);
	};

	const totalItems = countAllItems(node);

	return (
		<div className="mb-3">
			<div
				className={`rounded-xl ${folderColor} ${borderColor} ${borderWidth} overflow-hidden transition-all duration-300`}
			>
				<div
					className="p-4 cursor-pointer"
					onClick={() => toggleFolder(node.fullPath, !isExpanded)}
				>
					<div className="flex justify-between items-center">
						{/* سمت راست - آیکن فولدر و نام */}
						<div className="flex items-center">
							<div className="relative text-[#00838F]">
								{isExpanded ? (
									<FaFolderOpen size={24} />
								) : (
									<FaFolder size={24} />
								)}
								{folderVideo && (
									<div className="absolute -bottom-1 -right-1 w-3 h-3 bg-[#00BCD4] rounded-full border border-white"></div>
								)}
							</div>

							<div className="mr-2">
								<h3 className="text-gray-800 font-semibold">
									{node.name}
								</h3>
								{totalItems > 0 && (
									<p className="text-gray-500 text-xs">
										{totalItems} فصل
									</p>
								)}
							</div>
						</div>

						{/* سمت چپ - آیکن دراپ‌داون و ویدیو */}
						<div className="flex items-center gap-2">
							{folderVideo && (
								<button
									onClick={(e) => {
										e.stopPropagation();
										setShowVideoDialog(true);
									}}
									className="w-8 h-8 rounded-full bg-[#00838F] flex items-center justify-center"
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

				{/* محتویات پوشه */}
				{isExpanded && (
					<div className="p-3">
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
							/>
						))}

						{/* آیتم‌ها */}
						{node.items.map((item, index) => (
							<CategoryItem
								key={`${item.first.id}-${index}`}
								category={item.first}
								isDuplicate={item.second}
								onTap={onTap}
								onDelete={onDelete}
								isAdmin={isAdmin}
							/>
						))}
					</div>
				)}
			</div>

			{/* دیالوگ نمایش ویدیو */}
			{showVideoDialog && folderVideo && (
				<VideoTutorialModal
					isOpen={showVideoDialog}
					videoUrl={folderVideo.url_link}
					onClose={() => setShowVideoDialog(false)}
					onReplay={() => {}}
					onUnderstand={() => setShowVideoDialog(false)}
				/>
			)}
		</div>
	);
}

// کامپوننت آیتم زیر پوشه
// کامپوننت آیتم زیر پوشه
const CategoryItem = ({ category, isDuplicate, onTap, onDelete, isAdmin }) => {
	const [isDeleting, setIsDeleting] = useState(false);
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);
	const [showVideoDialog, setShowVideoDialog] = useState(false);

	// محاسبه درصد پیشرفت
	const calculateProgress = (stageIntervals) => {
		if (!stageIntervals || stageIntervals.length === 0) return 0;

		const totalCards = stageIntervals.reduce(
			(sum, stage) => sum + stage.counts,
			0
		);
		if (totalCards === 0) return 0;

		const maxStage = Math.max(
			...stageIntervals.map((stage) => stage.stage)
		);

		let weightedSum = 0;
		let totalPossibleScore = 0;

		stageIntervals.forEach((stage) => {
			const weight = (stage.stage - 1) / (maxStage - 1);
			weightedSum += stage.counts * weight;
			totalPossibleScore += stage.counts;
		});

		return totalPossibleScore > 0
			? (weightedSum / totalPossibleScore) * 100
			: 0;
	};

	const progress = calculateProgress(category.stage_intervals);
	const progressText = `${Math.round(progress)}%`;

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

						{category.video_url && (
							<button
								onClick={(e) => {
									e.stopPropagation();
									setShowVideoDialog(true);
								}}
								className="mr-2"
							>
								<FaVideo className="text-[#00838F] text-lg" />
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
								<div className="w-5 h-5 border-2 border-[#00BCD4] border-t-transparent rounded-full animate-spin"></div>
							) : (
								<button
									onClick={(e) => {
										e.stopPropagation();
										setShowDeleteDialog(true);
									}}
									className="text-red-500 ml-2"
								>
									<FaTrash size={14} />
								</button>
							))}
					</div>
				</div>
			</div>

			{/* دیالوگ نمایش ویدیو */}
			{showVideoDialog && category.video_url && (
				<VideoTutorialModal
					isOpen={showVideoDialog}
					videoUrl={category.video_url}
					onClose={() => setShowVideoDialog(false)}
					onReplay={() => {}}
					onUnderstand={() => setShowVideoDialog(false)}
				/>
			)}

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

// کامپوننت اصلی SpellingSystem
const SpellingSystem = () => {
	const navigate = useNavigate();
	const [categories, setCategories] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [isAdmin, setIsAdmin] = useState(false);
	const [expandedFolders, setExpandedFolders] = useState({});
	const [showVideoModal, setShowVideoModal] = useState(false);
	const [videoData, setVideoData] = useState(null);
	const [currentVideo, setCurrentVideo] = useState(null);
	const [currentFolderVideo, setCurrentFolderVideo] = useState(null);
	const [folderVideos, setFolderVideos] = useState([]);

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

	// دریافت ویدیوی آموزشی مشاهده نشده
	const fetchUnviewedTutorialVideo = useCallback(async () => {
		try {
			const response = await getData(
				"videos/video-unviewed/list-writing/"
			);
			if (response && response.id) {
				setVideoData(response);
				setShowVideoModal(true);
			}
		} catch (error) {
			console.error("Error fetching unviewed tutorial video:", error);
		}
	}, []);

	// علامت‌گذاری ویدیو به عنوان مشاهده شده
	const markVideoAsViewed = async () => {
		if (!videoData || !videoData.id) return;

		try {
			await postData("videos/video-is-viewed/spelling/", {
				video_id: videoData.id,
			});
			setShowVideoModal(false);
			setVideoData(null);
		} catch (error) {
			console.error("Error marking video as viewed:", error);
			setShowVideoModal(false);
		}
	};

	// نمایش ویدیوی آموزشی با کلیک روی دکمه
	const handleShowTutorialVideo = async () => {
		try {
			const response = await getData("videos/pages/");
			if (Array.isArray(response) && response.length > 0) {
				const spellingVideos = response.filter(
					(video) => video.slug === "spelling"
				);
				if (spellingVideos.length > 0) {
					setCurrentVideo(spellingVideos[0]);
					setShowVideoModal(true);
				} else {
					alert("هیچ ویدیوی آموزشی برای این صفحه یافت نشد.");
				}
			}
		} catch (error) {
			console.error("Error fetching tutorial videos:", error);
		}
	};

	// دریافت ویدیوهای پوشه‌ها
	const fetchFolderVideos = useCallback(async () => {
		try {
			const response = await getData("videos/folder/");
			if (Array.isArray(response)) {
				setFolderVideos(response);
			}
		} catch (error) {
			console.error("Error fetching folder videos:", error);
		}
	}, []);

	// دریافت فصل‌ها
	const fetchCategories = useCallback(async () => {
		setIsLoading(true);
		try {
			const response = await getData("leitner/lightner-boxes/");
			setCategories(response);
		} catch (error) {
			console.error("Error fetching categories:", error);
		} finally {
			setIsLoading(false);
		}
	}, []);

	// حذف فصل
	const handleDeleteCategory = async (category) => {
		try {
			await deleteData(`leitner/lightner-boxes/${category.id}/`);
			fetchCategories(); // بارگذاری مجدد فصل‌ها
		} catch (error) {
			console.error("Error deleting category:", error);
		}
	};

	// باز/بسته کردن پوشه
	const toggleFolder = (path, isExpanded) => {
		setExpandedFolders((prev) => ({
			...prev,
			[path]: isExpanded,
		}));
	};

	// کلیک روی فصل
	const handleCategoryClick = (category) => {
		navigate(
			`/spelling-box/${category.id}/false/${isAdmin}/${category.deck_name}/true`
		);
	};

	// ساخت درخت پوشه‌ها
	const buildFolderTree = (categories) => {
		// فیلتر کردن فقط آیتم‌های با پیشوند #W#
		const filteredCategories = categories.filter(
			(cat) => cat.deck_name && cat.deck_name.startsWith("#W#")
		);

		// حذف پیشوند #W# از همه آیتم‌ها
		const cleanedCategories = filteredCategories.map((category) => ({
			...category,
			deck_name: category.deck_name.replace(/^#W#/, "").trim(),
		}));

		const rootNodes = [];
		const allNodes = {};
		const deckNameCount = {};

		// محاسبه تعداد تکرار نام‌ها
		cleanedCategories.forEach((category) => {
			const name = category.deck_name;
			if (name.startsWith("/")) {
				const parts = name.substring(1).split("/");
				if (parts.length >= 2) {
					const fileName = parts[parts.length - 1];
					deckNameCount[fileName] =
						(deckNameCount[fileName] || 0) + 1;
				}
			} else {
				deckNameCount[name] = (deckNameCount[name] || 0) + 1;
			}
		});

		// ایجاد درخت پوشه
		cleanedCategories.forEach((category) => {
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
						currentPath += currentPath ? `/${parts[i]}` : parts[i];

						let existingNode = allNodes[currentPath];
						if (existingNode) {
							parentNode = existingNode;
						} else {
							const newNode = {
								name: parts[i],
								fullPath: currentPath,
								level: i,
								children: [],
								items: [],
							};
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
						parentNode.items.push({
							first: { ...category, deck_name: fileName },
							second: isDuplicate,
						});
					}
				}
			} else {
				// آیتم‌های بدون پوشه
				const isDuplicate = deckNameCount[name] > 1;
				let defaultNode = allNodes["بدون دسته"];
				if (!defaultNode) {
					defaultNode = {
						name: "بدون دسته",
						fullPath: "بدون دسته",
						level: 0,
						children: [],
						items: [],
					};
					allNodes["بدون دسته"] = defaultNode;
					rootNodes.push(defaultNode);
				}
				defaultNode.items.push({
					first: category,
					second: isDuplicate,
				});
			}
		});

		// مرتب‌سازی
		const sortNode = (node) => {
			node.children.sort((a, b) => a.name.localeCompare(b.name));
			node.items.sort((a, b) =>
				a.first.deck_name.localeCompare(b.first.deck_name)
			);
			node.children.forEach(sortNode);
		};

		rootNodes.sort((a, b) => a.name.localeCompare(b.name));
		rootNodes.forEach(sortNode);

		return rootNodes;
	};

	useEffect(() => {
		checkAdminStatus();
		fetchCategories();
		fetchUnviewedTutorialVideo();
		fetchFolderVideos();
	}, [
		checkAdminStatus,
		fetchCategories,
		fetchUnviewedTutorialVideo,
		fetchFolderVideos,
	]);

	const folderTree = buildFolderTree(categories);

	return (
		<div className="font-Dana min-h-screen bg-gray-50 text-gray-800">
			{/* Top Bar */}
			<div className="flex items-center justify-between px-4 py-3 bg-white shadow-md">
				<TutorialButton onClick={handleShowTutorialVideo} />
				<h1 className="text-lg font-bold text-right">فصل‌های املا</h1>
			</div>

			{/* Loading Indicator */}
			{isLoading ? (
				<div className="flex justify-center items-center h-[80vh]">
					<div className="w-10 h-10 border-4 border-[#00BCD4] border-t-transparent rounded-full animate-spin"></div>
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
							postData(`videos/video-is-viewed/spelling/`, {
								video_id: currentVideo.id,
							}).then(() => {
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
};

export default SpellingSystem;
