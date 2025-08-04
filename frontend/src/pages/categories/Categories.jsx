import React, { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { IoMenu, IoArrowBack, IoCheckmarkCircle, IoAdd } from "react-icons/io5";
import {
	AiOutlinePlus,
	AiOutlineEdit,
	AiOutlineFolder,
	AiOutlineCheck,
} from "react-icons/ai";
import { SiMicrosoftexcel } from "react-icons/si";
import { FaFolderOpen } from "react-icons/fa";
import {
	MdEdit,
	MdVideoLibrary,
	MdDriveFileRenameOutline,
	MdCreateNewFolder,
} from "react-icons/md";
import { BsThreeDotsVertical, BsArrowRightShort } from "react-icons/bs";
import { FaAngleDown, FaAngleUp, FaPlayCircle } from "react-icons/fa";
// files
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

// DeleteModal Component
const DeleteModal = ({ isOpen, onClose, onConfirm }) => {
	if (!isOpen) return null;

	return (
		<div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
			<div className="bg-white rounded-lg p-6 w-[90%] max-w-md">
				<h2 className="text-lg font-bold text-right text-gray-800 mb-4">
					حذف دسته
				</h2>
				<p className="text-right text-gray-600 mb-6">
					آیا از حذف این دسته مطمئن هستید؟
				</p>
				<div className="flex justify-between">
					<button
						onClick={onConfirm}
						className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
					>
						تایید
					</button>
					<button
						onClick={onClose}
						className="px-6 py-2 text-gray-500 border border-gray-500 rounded-lg hover:bg-gray-100"
					>
						لغو
					</button>
				</div>
			</div>
		</div>
	);
};

// تعریف کلاس CategoryNode برای ساختار درختی
class CategoryNode {
	constructor(name, fullPath, level, isWritingMode) {
		// اگر نام با #W# شروع می‌شود، آن را حذف کنید
		this.name = name.startsWith("#W#") ? name.substring(3) : name;
		this.fullPath = fullPath;
		this.level = level;
		this.isWritingMode = isWritingMode;
		this.children = [];
		this.categories = [];
		// اضافه کردن فیلد جدید برای مشخص کردن فولدرهایی که باید پنهان شوند
		this.shouldHide = name.startsWith("#W#");
	}
}

// تابع کمکی برای شمارش تعداد کل کتگوری‌ها در یک نود و زیرنودهای آن
const countAllCategories = (node) => {
	let count = node.categories.length;
	for (const child of node.children) {
		count += countAllCategories(child);
	}
	return count;
};

// کامپوننت آیتم کتگوری
const CategoryItem = ({
	category,
	onTap,
	onDelete,
	onEdit,
	isAdmin,
	itemHasVideo,
	handleShowItemVideo,
	isDuplicate = false,
}) => {
	const [isDeleting, setIsDeleting] = useState(false);
	const [showDeleteDialog, setShowDeleteDialog] = useState(false);
	const [isVisible, setIsVisible] = useState(true);

	// تابع کمکی برای استخراج نام نمایشی فصل
	const extractCategoryDisplayName = (fullName) => {
		let cleanName = fullName;

		// حذف #W# اگر وجود داره
		if (cleanName.startsWith("#W#")) {
			cleanName = cleanName.substring(3);
		}

		// اگر شامل / باشه، آخرین قسمت رو برگردون
		return cleanName.includes("/") ? cleanName.split("/").pop() : cleanName;
	};

	// استخراج نام نمایشی فصل
	const displayName = extractCategoryDisplayName(category.name);

	// تشخیص اینکه آیا Writing است یا نه
	const isWritingCategory = category.name.startsWith("#W#");

	return (
		<>
			{/* دیالوگ حذف */}
			{showDeleteDialog && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<div className="bg-white rounded-lg p-6 max-w-sm mx-auto">
						<h3 className="text-lg font-bold mb-4 text-right">
							حذف فصل
						</h3>
						<p className="text-right">
							آیا مطمئن هستید که می‌خواهید این فصل را حذف کنید؟
						</p>
						<div className="flex justify-between mt-6 gap-3">
							<button
								onClick={() => {
									setIsDeleting(true);
									setShowDeleteDialog(false);
									onDelete(category.id);
								}}
								className="px-4 py-2 text-white bg-red-500 rounded-md hover:bg-red-600"
							>
								بله
							</button>
							<button
								onClick={() => setShowDeleteDialog(false)}
								className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300"
							>
								خیر
							</button>
						</div>
					</div>
				</div>
			)}

			<div
				className={`w-full transition-all duration-300 ${
					isVisible ? "opacity-100" : "opacity-0"
				}`}
			>
				<div
					className={`p-3 rounded-lg ${
						category.group?.length && !isAdmin
							? "bg-[#B0E57C] cursor-not-allowed"
							: "bg-white cursor-pointer"
					} shadow text-right mb-2 relative hover:shadow-md transition-shadow`}
					onClick={() => {
						if (category.group?.length && !isAdmin) {
							alert(
								"نمی‌توانید به دسته کلمه‌ای اضافه کنید زیرا مربوط به ادمین است."
							);
						} else if (!isDeleting) {
							onTap(category);
						}
					}}
					onContextMenu={(e) => {
						if (isAdmin) {
							e.preventDefault();
							onEdit(category);
						}
					}}
				>
					<div className="flex justify-between items-center">
						<div className="flex-1 flex items-center gap-2">
							{/* نشان‌گر نوع فصل */}
							{isWritingCategory && (
								<div className="bg-blue-500 text-white text-xs font-bold px-2 py-0.5 rounded">
									W
								</div>
							)}
							{!isWritingCategory && (
								<div className="bg-yellow-600 text-white text-xs font-bold px-2 py-0.5 rounded">
									R
								</div>
							)}

							{/* آیکن ویدیو برای آیتم‌هایی که ویدیو دارند */}
							{itemHasVideo(category.id) && (
								<button
									onClick={(e) => {
										e.stopPropagation();
										handleShowItemVideo(category.id);
									}}
									className="p-1 text-blue-600 hover:text-blue-800 bg-blue-100 rounded-full"
									title={`مشاهده ویدیوی آموزشی ${displayName}`}
								>
									<MdVideoLibrary size={16} />
								</button>
							)}

							<span className="text-gray-800 font-medium">
								{displayName}
							</span>
						</div>

						<div className="flex items-center gap-2">
							{isDeleting ? (
								<div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
							) : (
								<>
									<button
										onClick={(e) => {
											e.stopPropagation();
											onEdit(category);
										}}
										className={`p-1.5 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-full ${
											category.group?.length && !isAdmin
												? "hidden"
												: ""
										}`}
									>
										<MdEdit size={16} />
									</button>
									<button
										onClick={(e) => {
											e.stopPropagation();
											if (
												!category.group?.length ||
												isAdmin
											) {
												setShowDeleteDialog(true);
											}
										}}
										className={`p-1.5 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full ${
											category.group?.length && !isAdmin
												? "hidden"
												: ""
										}`}
									>
										<BsThreeDotsVertical size={16} />
									</button>
								</>
							)}
						</div>
					</div>
				</div>
			</div>
		</>
	);
};

// کامپوننت درخت کتگوری
const CategoryTreeItem = ({
	node,
	categoryStates,
	onCategoryStateChange,
	onTap,
	onDelete,
	onEdit,
	isAdmin,
	folderHasVideo,
	handleShowFolderVideo,
	itemHasVideo,
	handleShowItemVideo,
}) => {
	// اگر این نود باید پنهان شود، محتویات آن را مستقیماً نمایش می‌دهیم
	if (node.shouldHide) {
		return (
			<>
				{node.children.map((childNode, index) => (
					<CategoryTreeItem
						key={`${childNode.fullPath}-${index}`}
						node={childNode}
						categoryStates={categoryStates}
						onCategoryStateChange={onCategoryStateChange}
						onTap={onTap}
						onDelete={onDelete}
						onEdit={onEdit}
						isAdmin={isAdmin}
						folderHasVideo={folderHasVideo}
						handleShowFolderVideo={handleShowFolderVideo}
						itemHasVideo={itemHasVideo}
						handleShowItemVideo={handleShowItemVideo}
					/>
				))}
				{node.categories.map((category, index) => (
					<CategoryItem
						key={`${category.id}-${index}`}
						category={category}
						onTap={onTap}
						onDelete={onDelete}
						onEdit={onEdit}
						isAdmin={isAdmin}
						itemHasVideo={itemHasVideo}
						handleShowItemVideo={handleShowItemVideo}
						isDuplicate={true}
					/>
				))}
			</>
		);
	}

	const isExpanded = categoryStates[node.fullPath] || false;

	// رنگ‌های مختلف برای Reading و Writing
	const folderColors = node.isWritingMode
		? [
				"#E3F2FD", // آبی روشن
				"#BBDEFB", // آبی متوسط
				"#90CAF9", // آبی
				"#64B5F6", // آبی تیره‌تر
				"#42A5F5", // آبی تیره
				"#2196F3", // آبی اصلی
				"#1E88E5", // آبی تیره‌تر
				"#1976D2", // آبی خیلی تیره
		  ]
		: [
				"#FFE4B5", // سطح 0 - کرم اصلی
				"#FFF8DC", // سطح 1 - کرم روشن‌تر
				"#FFEFD5", // سطح 2 - کرم ملایم
				"#FAEBD7", // سطح 3 - کرم آنتیک
				"#FFE4E1", // سطح 4 - کرم صورتی
				"#FFFAF0", // سطح 5 - کرم خیلی روشن
				"#FFE4CD", // سطح 6 - کرم نارنجی
				"#FDF5E6", // سطح 7 - کرم طلایی
		  ];

	const borderColors = node.isWritingMode
		? [
				"#2196F3",
				"#1976D2",
				"#1565C0",
				"#0D47A1",
				"#0277BD",
				"#0288D1",
				"#0288D1",
				"#01579B",
		  ]
		: [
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

	const hasVideo = folderHasVideo(node.name);
	const totalCategories = countAllCategories(node);

	return (
		<div className="mb-4">
			{/* کارت پوشه */}
			<div
				className={`rounded-lg cursor-pointer transition-all duration-300`}
				style={{
					backgroundColor: isExpanded
						? folderColor
						: `${folderColor}cc`,
					borderWidth: isExpanded ? "2px" : "1px",
					borderStyle: "solid",
					borderColor: isExpanded ? borderColor : `${borderColor}b3`,
					borderRadius: "12px",
				}}
			>
				<div
					className="p-4"
					onClick={() =>
						onCategoryStateChange(node.fullPath, !isExpanded)
					}
				>
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-2 flex-1">
							<div className="relative">
								<FaFolderOpen
									className={`text-2xl ${
										node.isWritingMode
											? "text-blue-600"
											: "text-yellow-600"
									}`}
								/>
								{hasVideo && (
									<div className="absolute -bottom-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border border-white"></div>
								)}
							</div>

							<div className="mr-2">
								<div className="flex items-center">
									<span className="font-semibold text-lg">
										{node.name}
									</span>
									{/* نشان‌گر نوع (Writing/Reading) */}
									{node.isWritingMode ? (
										<span className="mx-2 bg-blue-500 text-white text-xs px-2 py-0.5 rounded">
											W
										</span>
									) : (
										<span className="mx-2 bg-yellow-600 text-white text-xs px-2 py-0.5 rounded">
											R
										</span>
									)}
								</div>

								{/* نمایش تعداد کتگوری‌ها */}
								{totalCategories > 0 && (
									<span className="text-gray-600 text-xs">
										{totalCategories} فصل
									</span>
								)}
							</div>
						</div>

						<div className="flex items-center">
							{hasVideo && (
								<div
									className={`w-10 h-10 rounded-full ${
										node.isWritingMode
											? "bg-blue-600"
											: "bg-yellow-600"
									} flex items-center justify-center cursor-pointer hover:opacity-90 mr-2`}
									onClick={(e) => {
										e.stopPropagation();
										handleShowFolderVideo(node.name);
									}}
								>
									<MdVideoLibrary className="text-white text-xl" />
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
					className={`overflow-hidden transition-all duration-300`}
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
								borderColor: childNode.isWritingMode
									? "#2196F3"
									: "#D4AF37",
							}}
						>
							<CategoryTreeItem
								node={childNode}
								categoryStates={categoryStates}
								onCategoryStateChange={onCategoryStateChange}
								onTap={onTap}
								onDelete={onDelete}
								onEdit={onEdit}
								isAdmin={isAdmin}
								folderHasVideo={folderHasVideo}
								handleShowFolderVideo={handleShowFolderVideo}
								itemHasVideo={itemHasVideo}
								handleShowItemVideo={handleShowItemVideo}
							/>
						</div>
					))}

					{/* آیتم‌های پوشه */}
					{node.categories.length > 0 && (
						<div
							className={`${
								node.children.length > 0
									? "border-r-2 border-dashed pr-4 mr-2"
									: ""
							}`}
							style={{
								borderColor: node.isWritingMode
									? "#2196F3"
									: "#D4AF37",
							}}
						>
							{node.categories.map((category, index) => (
								<CategoryItem
									key={`${category.id}-${index}`}
									category={category}
									onTap={onTap}
									onDelete={onDelete}
									onEdit={onEdit}
									isAdmin={isAdmin}
									itemHasVideo={itemHasVideo}
									handleShowItemVideo={handleShowItemVideo}
									isDuplicate={true}
								/>
							))}
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

// ساخت ساختار درختی از داده‌ها
const buildCategoryTree = (categories) => {
	const rootNodes = {};
	const allNodes = {};

	// تابع کمکی برای تشخیص حالت نوشتن
	const isWritingMode = (name) => name.startsWith("#W#");

	// تابع کمکی برای پاکسازی نام
	const cleanName = (name) => {
		return isWritingMode(name) ? name.substring(3) : name;
	};

	// اول، همه کتگوری‌ها را پردازش می‌کنیم
	categories.forEach((category) => {
		const originalName = category.name;
		const isWriting = isWritingMode(originalName);
		let name = cleanName(originalName);

		// الگوی 1: /group/name (با اسلش ابتدایی)
		if (name.startsWith("/")) {
			const parts = name.substring(1).split("/");
			if (parts.length >= 2) {
				// اگر فولدر اول #W# است، به فولدر دوم اضافه می‌کنیم
				if (isWriting && parts.length > 2) {
					const secondFolderName = parts[1];
					const categoryName = parts[parts.length - 1];

					// کلید برای فولدر دوم
					const folderKey = `W:${secondFolderName}`;

					// اگر این فولدر قبلاً ایجاد نشده، آن را ایجاد کنید
					if (!rootNodes[folderKey]) {
						const node = new CategoryNode(
							secondFolderName,
							folderKey,
							0,
							isWriting
						);
						rootNodes[folderKey] = node;
						allNodes[folderKey] = node;
					}

					// اضافه کردن کتگوری به فولدر
					rootNodes[folderKey].categories.push({
						...category,
						name: originalName,
					});
				} else {
					// رفتار معمولی برای فولدرهای غیر #W#
					const folderName = parts[0];
					const categoryName = parts[1];

					// کلید برای این پوشه
					const folderKey = `${isWriting ? "W:" : "R:"}${folderName}`;

					// اگر این پوشه قبلاً ایجاد نشده، آن را ایجاد کنید
					if (!rootNodes[folderKey]) {
						const node = new CategoryNode(
							folderName,
							folderKey,
							0,
							isWriting
						);
						rootNodes[folderKey] = node;
						allNodes[folderKey] = node;
					}

					// اضافه کردن کتگوری به پوشه
					rootNodes[folderKey].categories.push({
						...category,
						name: originalName,
					});
				}
			}
		}
		// الگوی 2: group/name (بدون اسلش ابتدایی)
		else if (name.includes("/")) {
			const parts = name.split("/");
			if (parts.length >= 2) {
				// اگر فولدر اول #W# است، به فولدر دوم اضافه می‌کنیم
				if (isWriting && parts.length > 2) {
					const secondFolderName = parts[1];
					const categoryName = parts[parts.length - 1];

					// کلید برای فولدر دوم
					const folderKey = `W:${secondFolderName}`;

					// اگر این فولدر قبلاً ایجاد نشده، آن را ایجاد کنید
					if (!rootNodes[folderKey]) {
						const node = new CategoryNode(
							secondFolderName,
							folderKey,
							0,
							isWriting
						);
						rootNodes[folderKey] = node;
						allNodes[folderKey] = node;
					}

					// اضافه کردن کتگوری به فولدر
					rootNodes[folderKey].categories.push({
						...category,
						name: originalName,
					});
				} else {
					// رفتار معمولی برای فولدرهای غیر #W#
					const folderName = parts[0];
					const categoryName = parts[1];

					// کلید برای این پوشه
					const folderKey = `${isWriting ? "W:" : "R:"}${folderName}`;

					// اگر این پوشه قبلاً ایجاد نشده، آن را ایجاد کنید
					if (!rootNodes[folderKey]) {
						const node = new CategoryNode(
							folderName,
							folderKey,
							0,
							isWriting
						);
						rootNodes[folderKey] = node;
						allNodes[folderKey] = node;
					}

					// اضافه کردن کتگوری به پوشه
					rootNodes[folderKey].categories.push({
						...category,
						name: originalName,
					});
				}
			}
		}
		// الگوی 3: name (بدون گروه)
		else {
			// کلید برای پوشه "بدون دسته"
			const folderKey = isWriting ? "W:بدون دسته" : "R:بدون دسته";

			// اگر این پوشه قبلاً ایجاد نشده، آن را ایجاد کنید
			if (!rootNodes[folderKey]) {
				const node = new CategoryNode(
					"بدون دسته",
					folderKey,
					0,
					isWriting
				);
				rootNodes[folderKey] = node;
				allNodes[folderKey] = node;
			}

			// اضافه کردن کتگوری به پوشه
			rootNodes[folderKey].categories.push({
				...category,
				name: originalName,
			});
		}
	});

	// مرتب‌سازی نودها
	const sortNode = (node) => {
		node.children.sort((a, b) => a.name.localeCompare(b.name));
		node.categories.sort((a, b) => {
			const nameA = cleanName(a.name).split("/").pop();
			const nameB = cleanName(b.name).split("/").pop();
			return nameA.localeCompare(nameB);
		});
		node.children.forEach(sortNode);
	};

	// تبدیل به آرایه و مرتب‌سازی
	const result = Object.values(rootNodes);
	result.sort((a, b) => {
		// اول بر اساس نوع (Reading قبل از Writing)
		if (a.isWritingMode !== b.isWritingMode) {
			return a.isWritingMode ? 1 : -1;
		}
		// سپس بر اساس نام
		return a.name.localeCompare(b.name);
	});

	result.forEach(sortNode);

	return result;
};

const Categories = () => {
	const navigate = useNavigate();
	const [menuOpen, setMenuOpen] = useState(false);
	const [modalOpen, setModalOpen] = useState(false);
	const [newCategoryName, setNewCategoryName] = useState("");
	const menuRef = useRef(null);
	const [categories, setCategories] = useState([]);
	const [categoryStates, setCategoryStates] = useState({});

	const [selectedCategoryId, setSelectedCategoryId] = useState(null);
	const [showDeleteModal, setShowDeleteModal] = useState(false);
	const [deleteModalOpen, setDeleteModalOpen] = useState(false);

	const [isInGroup, setIsInGroup] = useState(false);
	const [selectedGroup, setSelectedGroup] = useState(null);
	const [newGroupName, setNewGroupName] = useState("");
	const [existingGroups, setExistingGroups] = useState([]);

	const [showEditModal, setShowEditModal] = useState(false);
	const [editingCategory, setEditingCategory] = useState(null);
	const [selectedGroupForEdit, setSelectedGroupForEdit] = useState(null);
	const [isInGroupForEdit, setIsInGroupForEdit] = useState(false);
	const [newGroupNameForEdit, setNewGroupNameForEdit] = useState("");
	const [isAdmin, setIsAdmin] = useState(false);

	const [videoData, setVideoData] = useState(null);
	const [showVideoModal, setShowVideoModal] = useState(false);
	const [videoLoading, setVideoLoading] = useState(false);

	const [folderVideos, setFolderVideos] = useState([]);
	const [selectedFolderVideo, setSelectedFolderVideo] = useState(null);
	const [showFolderVideoModal, setShowFolderVideoModal] = useState(false);

	const [leitnerBoxes, setLeitnerBoxes] = useState([]);
	const [selectedItemVideo, setSelectedItemVideo] = useState(null);
	const [showItemVideoModal, setShowItemVideoModal] = useState(false);

	const [tutorialVideos, setTutorialVideos] = useState([]);
	const [currentVideo, setCurrentVideo] = useState(null);

	const [currentStep, setCurrentStep] = useState("ENTER_NAME"); // 'ENTER_NAME' یا 'SELECT_PATH'
	const [selectedPath, setSelectedPath] = useState("");
	const [selectedParentPath, setSelectedParentPath] = useState("");

	const [expandedFolders, setExpandedFolders] = useState([]);
	const [folderTreeForModal, setFolderTreeForModal] = useState([]);
	const [expandedFoldersInModal, setExpandedFoldersInModal] = useState([]);
	const [expandedFoldersInEditModal, setExpandedFoldersInEditModal] =
		useState([]);

	// کامپوننت درخت فولدر
	const FolderTreeItem = ({
		node,
		expandedFolders,
		toggleFolder,
		onTap,
		onDelete,
		onEdit,
		isAdmin,
		folderVideos,
		itemHasVideo,
		handleShowItemVideo,
		level = 0, // اضافه کردن پارامتر level برای تورفتگی
	}) => {
		if (node.shouldHide) {
			return (
				<>
					{node.children.map((childNode, index) => (
						<FolderTreeItem
							key={`${childNode.fullPath}-${index}`}
							node={childNode}
							expandedFolders={expandedFolders}
							toggleFolder={toggleFolder}
							onTap={onTap}
							onDelete={onDelete}
							onEdit={onEdit}
							isAdmin={isAdmin}
							folderVideos={folderVideos}
							itemHasVideo={itemHasVideo}
							handleShowItemVideo={handleShowItemVideo}
							level={level} // حفظ سطح فعلی برای زیرپوشه‌ها
						/>
					))}
					{node.categories.map((category, index) => (
						<CategoryItem
							key={`${category.id}-${index}`}
							category={category}
							onTap={onTap}
							onDelete={onDelete}
							onEdit={onEdit}
							isAdmin={isAdmin}
							itemHasVideo={itemHasVideo}
							handleShowItemVideo={handleShowItemVideo}
						/>
					))}
				</>
			);
		}

		const isExpanded = expandedFolders.includes(node.fullPath);

		// تابع کمکی برای پاکسازی نام پوشه از پیشوندها
		const cleanFolderName = (name) => {
			// حذف پیشوند #W# اگر وجود داشته باشد
			if (name.startsWith("#W#")) {
				return name.substring(3);
			}

			// حذف پیشوند R: یا W:
			if (name.startsWith("R:") || name.startsWith("W:")) {
				return name.substring(2);
			}

			return name;
		};

		// رنگ‌های مختلف برای Reading و Writing
		const folderColors = node.isWritingMode
			? [
					"#E3F2FD", // آبی روشن
					"#BBDEFB", // آبی متوسط
					"#90CAF9", // آبی
					"#64B5F6", // آبی تیره‌تر
					"#42A5F5", // آبی تیره
					"#2196F3", // آبی اصلی
					"#1E88E5", // آبی تیره‌تر
					"#1976D2", // آبی خیلی تیره
			  ]
			: [
					"#FFE4B5", // سطح 0 - کرم اصلی
					"#FFF8DC", // سطح 1 - کرم روشن‌تر
					"#FFEFD5", // سطح 2 - کرم ملایم
					"#FAEBD7", // سطح 3 - کرم آنتیک
					"#FFE4E1", // سطح 4 - کرم صورتی
					"#FFFAF0", // سطح 5 - کرم خیلی روشن
					"#FFE4CD", // سطح 6 - کرم نارنجی
					"#FDF5E6", // سطح 7 - کرم طلایی
			  ];

		const borderColors = node.isWritingMode
			? [
					"#2196F3",
					"#1976D2",
					"#1565C0",
					"#0D47A1",
					"#0277BD",
					"#0288D1",
					"#0288D1",
					"#01579B",
			  ]
			: [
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

		// بررسی وجود ویدیو برای این پوشه
		const hasVideo =
			folderVideos &&
			folderVideos.some((video) => video.folder_name === node.name);

		// تعداد کل فصل‌ها در این پوشه و زیرپوشه‌ها
		const totalCategories =
			node.categories.length +
			node.children.reduce(
				(sum, child) => sum + child.categories.length,
				0
			);

		return (
			<div
				className={`mb-4 w-full ${
					level > 0 ? "border-r-2 border-dashed pr-4 mr-2" : ""
				}`}
				style={{
					borderColor: node.isWritingMode ? "#2196F3" : "#D4AF37",
				}}
			>
				{/* کارت پوشه */}
				<div
					className={`rounded-lg cursor-pointer transition-all duration-300 ${
						level > 0 ? "relative" : ""
					}`}
					style={{
						backgroundColor: isExpanded
							? folderColor
							: `${folderColor}cc`,
						borderWidth: isExpanded ? "2px" : "1px",
						borderStyle: "solid",
						borderColor: isExpanded
							? borderColor
							: `${borderColor}b3`,
						borderRadius: "12px",
					}}
				>
					<div
						className="p-4"
						onClick={() => toggleFolder(node.fullPath)}
					>
						<div className="flex items-center justify-between">
							<div className="flex items-center gap-2 flex-1">
								<div className="relative">
									<FaFolderOpen
										className={`text-2xl ${
											node.isWritingMode
												? "text-blue-600"
												: "text-yellow-600"
										}`}
									/>
									{hasVideo && (
										<div className="absolute -bottom-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border border-white"></div>
									)}
								</div>

								<div className="mr-2">
									<div className="flex items-center">
										<span className="font-semibold text-lg">
											{cleanFolderName(node.name)}
										</span>

										{/* نشان‌گر نوع (Writing/Reading) */}
										{node.isWritingMode ? (
											<span className="mx-2 bg-blue-500 text-white text-xs px-2 py-0.5 rounded">
												W
											</span>
										) : (
											<span className="mx-2 bg-yellow-600 text-white text-xs px-2 py-0.5 rounded">
												R
											</span>
										)}
									</div>

									{/* نمایش تعداد کتگوری‌ها */}
									{totalCategories > 0 && (
										<span className="text-gray-600 text-xs">
											{totalCategories} decks
										</span>
									)}
								</div>
							</div>

							<div className="flex items-center">
								{hasVideo && (
									<div
										className={`w-10 h-10 rounded-full ${
											node.isWritingMode
												? "bg-blue-600"
												: "bg-[#E65100]"
										} flex items-center justify-center cursor-pointer hover:opacity-90 animate-pulse mr-2`}
										onClick={(e) => {
											e.stopPropagation();
											const video = folderVideos.find(
												(v) =>
													v.folder_name === node.name
											);
											if (video) {
												console.log(
													"Found video:",
													video
												);

												// به جای ارسال مستقیم آبجکت ویدیو، یک آبجکت جدید با ساختار مورد نیاز ایجاد می‌کنیم
												const customVideo = {
													deck: video.folder_name, // این فیلد برای جستجو در leitnerBoxes استفاده می‌شود
													video_url: video.url_link, // این فیلد برای url ویدیو استفاده می‌شود
													deck_name:
														video.folder_name, // این فیلد برای نام نمایشی استفاده می‌شود
												};

												// ارسال deck به عنوان deckId
												handleShowItemVideo(
													customVideo.deck
												);
											} else {
												console.log(
													"No video found for folder:",
													node.name
												);
											}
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

					{/* محتویات پوشه - فقط وقتی باز است نمایش داده می‌شود */}
					<div
						className={`overflow-hidden transition-all duration-300`}
						style={{
							maxHeight: isExpanded ? "5000px" : "0",
							opacity: isExpanded ? 1 : 0,
							visibility: isExpanded ? "visible" : "hidden",
							padding: isExpanded ? "12px" : "0",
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
								onEdit={onEdit}
								itemHasVideo={itemHasVideo}
								handleShowItemVideo={handleShowItemVideo}
								level={level + 1} // افزایش سطح برای زیرپوشه‌ها
							/>
						))}

						{/* آیتم‌های پوشه - فقط نمایش فصل‌هایی که مستقیماً به این پوشه تعلق دارند */}
						{node.categories.length > 0 && (
							<div
								className={`${
									node.children.length > 0
										? "border-r-2 border-dashed pr-4 mr-2"
										: ""
								}`}
								style={{
									borderColor: node.isWritingMode
										? "#2196F3"
										: "#D4AF37",
								}}
							>
								{node.categories.map((category, index) => (
									<CategoryItem
										key={`${category.id}-${index}`}
										category={category}
										onTap={onTap}
										onDelete={onDelete}
										onEdit={onEdit}
										isAdmin={isAdmin}
										itemHasVideo={itemHasVideo}
										handleShowItemVideo={
											handleShowItemVideo
										}
									/>
								))}
							</div>
						)}
					</div>
				</div>
			</div>
		);
	};

	// آیتم درخت پوشه برای مودال ایجاد فصل جدید
	const FolderTreeItemSelect = ({
		folder,
		expandedFolders,
		toggleFolder,
		selectedPath,
		onSelectPath,
		onSelectParentPath,
		level,
	}) => {
		const isExpanded = expandedFolders.includes(folder.path);
		const isSelected = selectedPath === folder.path;

		return (
			<div className="folder-tree-item">
				{/* سطر پوشه */}
				<div
					className={`flex items-center justify-between p-2 rounded-md transition-colors ${
						isSelected ? "bg-blue-100" : "hover:bg-gray-100"
					}`}
					style={{
						paddingRight: `${level * 16 + 8}px`,
					}}
				>
					<div className="flex items-center">
						<button
							onClick={(e) => {
								e.stopPropagation();
								onSelectParentPath(folder.path || "");
							}}
							className="p-1 text-green-600 hover:text-green-800 transition-colors"
							title="استفاده به عنوان مسیر والد"
						>
							<IoAdd size={18} />
						</button>
					</div>

					<div className="flex items-center flex-grow">
						{/* آیکن باز/بسته کردن پوشه اگر زیرپوشه داشته باشد */}
						{folder.children && folder.children.length > 0 && (
							<button
								onClick={(e) => {
									e.stopPropagation();
									toggleFolder(folder.path);
								}}
								className="p-1 text-gray-500 hover:text-gray-700"
							>
								{isExpanded ? (
									<FaAngleUp size={16} />
								) : (
									<FaAngleDown size={16} />
								)}
							</button>
						)}

						{/* آیکن و نام پوشه */}
						<div
							className="flex items-center flex-grow cursor-pointer"
							onClick={() => onSelectPath(folder.path)}
						>
							<span
								className={`ml-2 ${
									isSelected
										? "text-blue-600"
										: "text-gray-600"
								}`}
							>
								<FaFolderOpen size={20} />
							</span>

							<span
								className={`${
									isSelected
										? "font-medium text-blue-700"
										: "text-gray-800"
								}`}
							>
								{folder.displayName.startsWith("#W#")
									? folder.displayName.substring(3)
									: folder.displayName}
							</span>

							{isSelected && (
								<span className="mr-2 text-blue-600">
									<AiOutlineCheck size={18} />
								</span>
							)}
						</div>
					</div>
				</div>

				{/* زیرپوشه‌ها */}
				{folder.children && folder.children.length > 0 && (
					<div
						className="overflow-hidden transition-all duration-300"
						style={{
							maxHeight: isExpanded ? "1000px" : "0",
							opacity: isExpanded ? 1 : 0,
							visibility: isExpanded ? "visible" : "hidden",
						}}
					>
						{folder.children.map((childFolder) => (
							<div
								key={childFolder.path}
								className="border-r-2 border-dashed mr-4 pr-4"
								style={{
									borderColor: childFolder.isWriting
										? "#2196F3"
										: "#D4AF37",
								}}
							>
								<FolderTreeItemSelect
									folder={childFolder}
									expandedFolders={expandedFolders}
									toggleFolder={toggleFolder}
									selectedPath={selectedPath}
									onSelectPath={onSelectPath}
									onSelectParentPath={onSelectParentPath}
									level={level + 1}
								/>
							</div>
						))}
					</div>
				)}
			</div>
		);
	};

	// ساخت ساختار درختی از داده‌ها
	const buildFolderTree = (categories) => {
		const rootNodes = {};
		const allNodes = {};

		// تابع کمکی برای تشخیص حالت نوشتن
		const isWritingMode = (name) => name.startsWith("#W#");

		// تابع کمکی برای پاکسازی نام
		const cleanName = (name) => {
			// حذف پیشوند #W# اگر وجود داشته باشد
			return isWritingMode(name) ? name.substring(3) : name;
		};

		// ایجاد یا دریافت یک نود در مسیر مشخص
		const getOrCreateNode = (path, isWriting, level) => {
			if (allNodes[path]) {
				return allNodes[path];
			}

			const parts = path.split("/");
			let nodeName = parts[parts.length - 1];

			// اگر نام پوشه با W: یا R: شروع می‌شود، آن را حذف کنید
			if (nodeName.startsWith("W:") || nodeName.startsWith("R:")) {
				nodeName = nodeName.substring(2);
			}

			const node = new CategoryNode(nodeName, path, level, isWriting);

			allNodes[path] = node;

			// اگر این یک نود ریشه است
			if (parts.length === 1) {
				rootNodes[path] = node;
			} else {
				// در غیر این صورت، به عنوان فرزند به والد اضافه کنید
				const parentPath = parts.slice(0, -1).join("/");
				const parent = getOrCreateNode(
					parentPath,
					isWriting,
					level - 1
				);
				parent.children.push(node);
			}

			return node;
		};

		// پردازش تمام دسته‌ها
		categories.forEach((category) => {
			const originalName = category.name;
			const isWriting = isWritingMode(originalName);
			let name = cleanName(originalName);

			// حذف اسلش ابتدایی اگر وجود دارد
			if (name.startsWith("/")) {
				name = name.substring(1);
			}

			// تقسیم نام به بخش‌های مسیر
			const pathParts = name.split("/");

			// اگر این یک مسیر است (شامل اسلش)
			if (pathParts.length > 1) {
				// آخرین بخش نام دسته است، بقیه مسیر پوشه
				const categoryName = pathParts.pop();

				// ساخت مسیر کامل پوشه
				const folderPath = pathParts.join("/");

				// پیشوند برای جداسازی پوشه‌های Reading و Writing
				const prefix = isWriting ? "W:" : "R:";

				// ایجاد یا دریافت نود پوشه
				const folderNode = getOrCreateNode(
					`${prefix}${folderPath}`,
					isWriting,
					pathParts.length - 1
				);

				// اضافه کردن دسته به پوشه
				folderNode.categories.push({
					...category,
					name: originalName, // حفظ نام اصلی
				});
			} else {
				// این یک دسته بدون پوشه است
				const prefix = isWriting ? "W:" : "R:";
				const rootNode = getOrCreateNode(
					`${prefix}بدون دسته`,
					isWriting,
					0
				);

				rootNode.categories.push({
					...category,
					name: originalName,
				});
			}
		});

		// مرتب‌سازی نودها
		const sortNode = (node) => {
			node.children.sort((a, b) => a.name.localeCompare(b.name));
			node.categories.sort((a, b) => {
				const nameA = cleanName(a.name).split("/").pop();
				const nameB = cleanName(b.name).split("/").pop();
				return nameA.localeCompare(nameB);
			});
			node.children.forEach(sortNode);
		};

		// تبدیل به آرایه و مرتب‌سازی
		const result = Object.values(rootNodes);
		result.sort((a, b) => {
			// اول بر اساس نوع (Reading قبل از Writing)
			if (a.isWritingMode !== b.isWritingMode) {
				return a.isWritingMode ? 1 : -1;
			}
			// سپس بر اساس نام
			return a.name.localeCompare(b.name);
		});

		result.forEach(sortNode);
		return result;
	};

	const toggleFolder = (folderPath) => {
		setExpandedFolders((prev) => {
			if (prev.includes(folderPath)) {
				return prev.filter((path) => path !== folderPath);
			} else {
				return [...prev, folderPath];
			}
		});
	};

	const buildFolderTreeForModal = (categories) => {
		const tree = [];
		const nodeMap = {};

		// اضافه کردن گزینه ریشه
		const rootNode = {
			path: "",
			displayName: "ریشه (بدون دسته)",
			children: [],
			level: 0,
			isWriting: false,
		};
		tree.push(rootNode);
		nodeMap[""] = rootNode;

		// استخراج همه مسیرهای ممکن از دسته‌های موجود
		categories.forEach((category) => {
			let name = category.name;
			const isWriting = name.startsWith("#W#");

			if (name.startsWith("#W#")) {
				name = name.substring(3);
			}

			if (name.startsWith("/")) {
				name = name.substring(1);
			}

			if (name.includes("/")) {
				const parts = name.split("/");

				// ساخت مسیر برای هر بخش از پوشه
				let currentPath = "";
				for (let i = 0; i < parts.length - 1; i++) {
					const part = parts[i];
					const parentPath = currentPath;

					if (currentPath) {
						currentPath += "/" + part;
					} else {
						currentPath = part;
					}

					// اگر این مسیر قبلاً ایجاد نشده است
					if (!nodeMap[currentPath]) {
						const newNode = {
							path: currentPath,
							displayName: part,
							children: [],
							level: i + 1,
							isWriting: isWriting,
						};

						// اضافه کردن به نقشه نودها
						nodeMap[currentPath] = newNode;

						// اضافه کردن به والد
						if (parentPath === "") {
							tree.push(newNode);
						} else if (nodeMap[parentPath]) {
							nodeMap[parentPath].children.push(newNode);
						}
					}
				}
			}
		});

		// مرتب‌سازی پوشه‌ها بر اساس نام
		const sortFolders = (folders) => {
			folders.sort((a, b) => a.displayName.localeCompare(b.displayName));
			folders.forEach((folder) => {
				if (folder.children && folder.children.length > 0) {
					sortFolders(folder.children);
				}
			});
		};

		sortFolders(tree);
		return tree;
	};

	const FolderTreeItemForModal = ({
		folder,
		expandedFolders,
		toggleFolder,
		selectedPath,
		onSelectPath,
		onSelectParentPath,
		level,
	}) => {
		const isExpanded = expandedFolders.includes(folder.path);
		const isSelected = selectedPath === folder.path;

		return (
			<div className="folder-tree-item">
				{/* سطر پوشه */}
				<div
					className={`flex items-center justify-between p-2 rounded-md transition-colors ${
						isSelected ? "bg-blue-100" : "hover:bg-gray-100"
					}`}
					style={{
						paddingRight: `${level * 16 + 8}px`,
					}}
				>
					<div className="flex items-center">
						<button
							onClick={(e) => {
								e.stopPropagation();
								onSelectParentPath(folder.path || "");
							}}
							className="p-1 text-green-600 hover:text-green-800 transition-colors"
							title="استفاده به عنوان مسیر والد"
						>
							<IoAdd size={18} />
						</button>
					</div>

					<div className="flex items-center flex-grow">
						{/* آیکن باز/بسته کردن پوشه اگر زیرپوشه داشته باشد */}
						{folder.children && folder.children.length > 0 && (
							<button
								onClick={(e) => {
									e.stopPropagation();
									toggleFolder(folder.path);
								}}
								className="p-1 text-gray-500 hover:text-gray-700"
							>
								{isExpanded ? (
									<FaAngleUp size={16} />
								) : (
									<FaAngleDown size={16} />
								)}
							</button>
						)}

						{/* آیکن و نام پوشه */}
						<div
							className="flex items-center flex-grow cursor-pointer"
							onClick={() => onSelectPath(folder.path)}
						>
							<span
								className={`ml-2 ${
									isSelected
										? "text-blue-600"
										: "text-gray-600"
								}`}
							>
								<FaFolderOpen size={20} />
							</span>

							<span
								className={`${
									isSelected
										? "font-medium text-blue-700"
										: "text-gray-800"
								}`}
							>
								{folder.displayName.startsWith("#W#")
									? folder.displayName.substring(3)
									: folder.displayName}
							</span>

							{isSelected && (
								<span className="mr-2 text-blue-600">
									<AiOutlineCheck size={18} />
								</span>
							)}
						</div>
					</div>
				</div>

				{/* زیرپوشه‌ها */}
				{folder.children && folder.children.length > 0 && (
					<div
						className="overflow-hidden transition-all duration-300"
						style={{
							maxHeight: isExpanded ? "1000px" : "0",
							opacity: isExpanded ? 1 : 0,
							visibility: isExpanded ? "visible" : "hidden",
						}}
					>
						{folder.children.map((childFolder) => (
							<div
								key={childFolder.path}
								className="border-r-2 border-dashed mr-4 pr-4"
								style={{
									borderColor: childFolder.isWriting
										? "#2196F3"
										: "#D4AF37",
								}}
							>
								<FolderTreeItemForModal
									folder={childFolder}
									expandedFolders={expandedFolders}
									toggleFolder={toggleFolder}
									selectedPath={selectedPath}
									onSelectPath={onSelectPath}
									onSelectParentPath={onSelectParentPath}
									level={level + 1}
								/>
							</div>
						))}
					</div>
				)}
			</div>
		);
	};

	const FolderTreeForModal = ({
		folders,
		expandedFolders,
		toggleFolder,
		selectedPath,
		onSelectPath,
		onSelectParentPath,
	}) => {
		return (
			<div className="bg-white border border-gray-200 rounded-xl shadow-sm max-h-60 overflow-y-auto">
				{folders.map((folder) => (
					<FolderTreeItemForModal
						key={folder.path}
						folder={folder}
						expandedFolders={expandedFolders}
						toggleFolder={toggleFolder}
						selectedPath={selectedPath}
						onSelectPath={onSelectPath}
						onSelectParentPath={onSelectParentPath}
						level={0}
					/>
				))}
			</div>
		);
	};

	// کامپوننت آیتم پوشه برای مودال ویرایش
	const FolderTreeItemForEditModal = ({
		folder,
		expandedFolders,
		toggleFolder,
		selectedPath,
		onSelectPath,
		isWritingMode,
		level,
	}) => {
		const isExpanded = expandedFolders.includes(folder.path);
		const isSelected = selectedPath === folder.path;

		return (
			<div className="folder-tree-item">
				{/* سطر پوشه */}
				<div
					className={`flex items-center justify-between p-3 cursor-pointer transition-colors ${
						isSelected ? "bg-blue-100" : "hover:bg-gray-100"
					}`}
					style={{
						paddingRight: `${level * 16 + 8}px`,
					}}
					onClick={() => onSelectPath(folder.path)}
				>
					<div className="flex items-center">
						<input
							type="radio"
							checked={isSelected}
							onChange={() => onSelectPath(folder.path)}
							className={`ml-2 ${
								isWritingMode
									? "text-blue-500"
									: "text-yellow-600"
							}`}
							onClick={(e) => e.stopPropagation()}
						/>
					</div>

					<div className="flex items-center flex-grow">
						{/* آیکن باز/بسته کردن پوشه اگر زیرپوشه داشته باشد */}
						{folder.children && folder.children.length > 0 && (
							<button
								onClick={(e) => {
									e.stopPropagation();
									toggleFolder(folder.path);
								}}
								className="p-1 text-gray-500 hover:text-gray-700"
							>
								{isExpanded ? (
									<FaAngleUp size={16} />
								) : (
									<FaAngleDown size={16} />
								)}
							</button>
						)}

						{/* آیکن و نام پوشه */}
						<div className="flex items-center flex-grow">
							<span
								className={`ml-2 ${
									isSelected
										? isWritingMode
											? "text-blue-600"
											: "text-yellow-600"
										: isWritingMode
										? "text-blue-500"
										: "text-yellow-500"
								}`}
							>
								<FaFolderOpen size={20} />
							</span>

							<span
								className={`${
									isSelected
										? "font-medium text-blue-700"
										: "text-gray-800"
								}`}
							>
								{folder.displayName.startsWith("#W#")
									? folder.displayName.substring(3)
									: folder.displayName}
							</span>
						</div>
					</div>
				</div>

				{/* زیرپوشه‌ها */}
				{folder.children && folder.children.length > 0 && (
					<div
						className="overflow-hidden transition-all duration-300"
						style={{
							maxHeight: isExpanded ? "1000px" : "0",
							opacity: isExpanded ? 1 : 0,
							visibility: isExpanded ? "visible" : "hidden",
						}}
					>
						{folder.children.map((childFolder) => (
							<div
								key={childFolder.path}
								className="border-r-2 border-dashed mr-4 pr-4"
								style={{
									borderColor: childFolder.isWriting
										? "#2196F3"
										: "#D4AF37",
								}}
							>
								<FolderTreeItemForEditModal
									folder={childFolder}
									expandedFolders={expandedFolders}
									toggleFolder={toggleFolder}
									selectedPath={selectedPath}
									onSelectPath={onSelectPath}
									isWritingMode={isWritingMode}
									level={level + 1}
								/>
							</div>
						))}
					</div>
				)}
			</div>
		);
	};

	// کامپوننت اصلی نمایش درخت پوشه‌ها در مودال ویرایش
	const FolderTreeForEditModal = ({
		folders,
		expandedFolders,
		toggleFolder,
		selectedPath,
		onSelectPath,
		isWritingMode,
	}) => {
		return (
			<div>
				{folders.map((folder) => (
					<FolderTreeItemForEditModal
						key={folder.path}
						folder={folder}
						expandedFolders={expandedFolders}
						toggleFolder={toggleFolder}
						selectedPath={selectedPath}
						onSelectPath={onSelectPath}
						isWritingMode={isWritingMode}
						level={0}
					/>
				))}
			</div>
		);
	};

	const toggleFolderInModal = (folderPath) => {
		setExpandedFoldersInModal((prev) => {
			if (prev.includes(folderPath)) {
				return prev.filter((path) => path !== folderPath);
			} else {
				return [...prev, folderPath];
			}
		});
	};

	// تابع باز و بسته کردن پوشه‌ها در مودال ویرایش
	const toggleFolderInEditModal = (folderPath) => {
		setExpandedFoldersInEditModal((prev) => {
			if (prev.includes(folderPath)) {
				return prev.filter((path) => path !== folderPath);
			} else {
				return [...prev, folderPath];
			}
		});
	};

	// بروزرسانی ساختار درختی پوشه‌ها هنگام باز شدن مودال
	useEffect(() => {
		if (modalOpen) {
			const folderTree = buildFolderTreeForModal(categories);
			setFolderTreeForModal(folderTree);
		}
	}, [modalOpen, categories]);

	useEffect(() => {
		if (showEditModal && editingCategory) {
			const folderTree = buildFolderTreeForModal(categories);
			setFolderTreeForModal(folderTree);

			// تنظیم مسیر اولیه بر اساس مسیر فعلی فصل
			const currentPath = editingCategory.name;
			if (currentPath.includes("/")) {
				const pathParts = currentPath.split("/");
				pathParts.pop(); // حذف نام فصل
				setSelectedGroupForEdit(pathParts.join("/"));
			} else {
				setSelectedGroupForEdit("");
			}
		}
	}, [showEditModal, editingCategory, categories]);

	const folderTree = useMemo(() => {
		return buildFolderTree(categories);
	}, [categories]);

	// تابع جدید برای تغییر وضعیت کتگوری
	const handleCategoryStateChange = (path, isExpanded) => {
		setCategoryStates((prev) => ({
			...prev,
			[path]: isExpanded,
		}));
	};

	const checkAdminStatus = async () => {
		try {
			const response = await getData("users/is-admin/");
			setIsAdmin(response.is_admin || false);
		} catch (error) {
			console.error("Error checking admin status:", error);
			setIsAdmin(false);
		}
	};

	const fetchTutorialVideo = async () => {
		try {
			setVideoLoading(true);
			const response = await getData(
				"videos/video-unviewed/category-list-screen/"
			);

			console.log("Video response:", response);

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

	const fetchAllTutorialVideos = async () => {
		try {
			const response = await getData("videos/all-videos/");
			console.log("All tutorial videos:", response);

			if (Array.isArray(response) && response.length > 0) {
				const categoryVideos = response.filter(
					(video) => video.slug === "category-list-screen"
				);
				setTutorialVideos(categoryVideos);

				console.log("Category screen videos:", categoryVideos);
			}
		} catch (error) {
			console.error("Error fetching all tutorial videos:", error);
		}
	};

	const handleShowTutorialVideo = () => {
		if (tutorialVideos.length > 0) {
			if (tutorialVideos.length === 1) {
				setCurrentVideo(tutorialVideos[0]);
				setShowVideoModal(true);
			} else {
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
				await postData(`videos/video-is-viewed/category-list-screen/`, {
					video_id: videoData.id,
				});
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
			console.log("Folder videos:", response);
			setFolderVideos(response || []);
		} catch (error) {
			console.error("Error fetching folder videos:", error);
		}
	};

	const handleShowFolderVideo = (folderName) => {
		const folderVideo = folderVideos.find(
			(video) => video.folder_name === folderName
		);
		if (folderVideo) {
			setSelectedFolderVideo(folderVideo);
			setShowFolderVideoModal(true);
		}
	};

	const handleCloseFolderVideo = () => {
		setShowFolderVideoModal(false);
		setSelectedFolderVideo(null);
	};

	const folderHasVideo = (folderName) => {
		return folderVideos.some((video) => video.folder_name === folderName);
	};

	const fetchLeitnerBoxes = async () => {
		try {
			const response = await getData("leitner/lightner-boxes/");
			console.log("Leitner boxes:", response);
			setLeitnerBoxes(response || []);
		} catch (error) {
			console.error("Error fetching leitner boxes:", error);
		}
	};

	const itemHasVideo = (deckId) => {
		const item = leitnerBoxes.find((box) => box.deck === deckId);
		return item && item.video_url;
	};

	const handleShowItemVideo = (deckIdOrVideo) => {
		// اگر آبجکت ویدیو دریافت شده است
		if (typeof deckIdOrVideo === "object") {
			if (deckIdOrVideo.url_link) {
				// آبجکت از folderVideos
				setSelectedItemVideo({
					url: deckIdOrVideo.url_link,
					name: deckIdOrVideo.folder_name,
				});
				setShowItemVideoModal(true);
				return;
			} else if (deckIdOrVideo.video_url) {
				// آبجکت از leitnerBoxes
				setSelectedItemVideo({
					url: deckIdOrVideo.video_url,
					name: deckIdOrVideo.deck_name.split("/").pop(),
				});
				setShowItemVideoModal(true);
				return;
			}
		}

		// اگر deckId دریافت شده است
		const deckId = deckIdOrVideo;

		// ابتدا در leitnerBoxes جستجو می‌کنیم
		const item = leitnerBoxes.find((box) => box.deck === deckId);
		if (item && item.video_url) {
			setSelectedItemVideo({
				url: item.video_url,
				name: item.deck_name.split("/").pop(),
			});
			setShowItemVideoModal(true);
			return;
		}

		// اگر در leitnerBoxes پیدا نشد، در folderVideos جستجو می‌کنیم
		const folderVideo = folderVideos?.find((v) => v.folder_name === deckId);
		if (folderVideo) {
			setSelectedItemVideo({
				url: folderVideo.url_link,
				name: folderVideo.folder_name,
			});
			setShowItemVideoModal(true);
			return;
		}

		console.warn("No video found for deckId:", deckId);
	};

	const handleCloseItemVideo = () => {
		setShowItemVideoModal(false);
		setSelectedItemVideo(null);
	};

	const handleDeleteCategory = async (categoryId) => {
		try {
			await deleteData(`leitner/decks/${categoryId}/`);
			setCategories(categories.filter((cat) => cat.id !== categoryId));
			setDeleteModalOpen(false);
			setSelectedCategoryId(null);
			alert("دسته با موفقیت حذف شد!");
		} catch (error) {
			console.error("Error deleting category:", error);
			alert("خطا در حذف دسته. لطفاً مجدداً تلاش کنید.");
		}
	};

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

	const handleCreateCategory = async (categoryPath) => {
		if (categoryPath.trim()) {
			try {
				const requestBody = { name: categoryPath };
				const response = await postData("leitner/decks/", requestBody);
				setCategories((prev) => [...prev, response]);
				setModalOpen(false);
				setNewCategoryName("");
				setNewGroupName("");
				setSelectedGroup(null);
				setIsInGroup(false);
				setCurrentStep("ENTER_NAME");
				setSelectedPath("");
				setSelectedParentPath("");
				alert("دسته جدید با موفقیت ایجاد شد!");
			} catch (err) {
				console.error("Error creating category:", err);
				alert("خطا در ایجاد دسته. لطفاً مجددا تلاش کنید.");
			}
		} else {
			alert("لطفاً نام دسته را وارد کنید.");
		}
	};

	const handleEdit = async (
		categoryId,
		oldName,
		newName,
		newGroupName,
		isInGroup
	) => {
		try {
			// بررسی کنید که آیا نام فعلی با #W# شروع می‌شود
			const isWritingMode = oldName.startsWith("#W#");

			// ساخت مسیر جدید
			let newPath = newName;

			if (isInGroup && newGroupName) {
				newPath = `/${newGroupName}/${newName}`;
			}

			// حفظ پیشوند #W# اگر قبلاً وجود داشته
			if (isWritingMode) {
				newPath = `#W#${newPath}`;
			}

			console.log(
				`Renaming category ${categoryId} from '${oldName}' to '${newPath}'`
			);

			await patchData(`leitner/decks/${categoryId}/`, {
				name: newPath,
			});

			await fetchCategories();
			setShowEditModal(false);
			alert("دسته با موفقیت ویرایش شد!");
		} catch (error) {
			console.error("Error editing category:", error);

			if (axios.isAxiosError(error)) {
				if (error.response) {
					switch (error.response.status) {
						case 400:
							alert("داده‌های ارسالی نامعتبر است");
							break;
						case 401:
							alert(
								"نشست شما منقضی شده است. لطفاً دوباره وارد شوید"
							);
							break;
						case 403:
							alert("شما دسترسی به این عملیات را ندارید");
							break;
						case 404:
							alert("دسته مورد نظر یافت نشد");
							break;
						default:
							alert(
								`خطا در ویرایش دسته: ${
									error.response.data?.message ||
									"لطفاً دوباره تلاش کنید"
								}`
							);
					}
				} else if (error.request) {
					alert(
						"خطا در ارتباط با سرور. لطفاً اتصال اینترنت خود را بررسی کنید"
					);
				} else {
					alert("خطا در ارسال درخواست. لطفاً دوباره تلاش کنید");
				}
			} else {
				alert("خطای غیرمنتظره. لطفاً دوباره تلاش کنید");
			}
		}
	};

	const handleEditCategory = (category) => {
		// تشخیص اینکه آیا Writing است یا نه
		const isWritingMode = category.name.startsWith("#W#");

		// پاکسازی نام از پیشوند #W# اگر وجود داشته باشد
		let cleanName = isWritingMode
			? category.name.substring(3)
			: category.name;

		let groupName = null;
		let categoryName = cleanName;
		let isInGroupState = false;

		// اگر نام دسته با / شروع می‌شود یا شامل / است، یعنی در یک گروه است
		if (cleanName.startsWith("/")) {
			const parts = cleanName.substring(1).split("/");
			if (parts.length >= 2) {
				groupName = parts[0];
				categoryName = parts[1];
				isInGroupState = true;
			}
		} else if (cleanName.includes("/")) {
			const parts = cleanName.split("/");
			if (parts.length >= 2) {
				groupName = parts[0];
				categoryName = parts[1];
				isInGroupState = true;
			}
		}

		setEditingCategory({
			...category,
			originalName: categoryName,
			isWritingMode: isWritingMode,
		});
		setSelectedGroupForEdit(groupName);
		setIsInGroupForEdit(isInGroupState);
		setNewGroupNameForEdit("");
		setShowEditModal(true);
	};

	const handleNavigateToAddCard = (category) => {
		navigate(`/add-card?deckId=${category.id}`);
	};

	useEffect(() => {
		const groups = new Set();
		categories.forEach((category) => {
			// پاکسازی نام از پیشوند #W# اگر وجود داشته باشد
			let cleanName = category.name;
			if (cleanName.startsWith("#W#")) {
				cleanName = cleanName.substring(3);
			}

			if (cleanName.startsWith("/")) {
				const parts = cleanName.substring(1).split("/");
				if (parts.length >= 1) {
					groups.add(parts[0]);
				}
			} else if (cleanName.includes("/")) {
				const parts = cleanName.split("/");
				if (parts.length >= 1) {
					groups.add(parts[0]);
				}
			}
		});
		setExistingGroups(Array.from(groups));
	}, [categories]);

	const fetchCategories = async () => {
		try {
			const response = await getData("leitner/decks/");
			setCategories(response);
		} catch (err) {
			console.error("Error fetching categories:", err);
		}
	};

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
		fetchLeitnerBoxes();
		fetchAllTutorialVideos();
	}, []);

	// ساخت درخت کتگوری‌ها
	const categoryTree = useMemo(() => {
		return buildCategoryTree(categories);
	}, [categories]);

	const [isWritingMode, setIsWritingMode] = useState(false);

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
										setIsWritingMode(false); // حالت خواندن
										setModalOpen(true);
									}}
								>
									<span>ساخت دسته جدید</span>
									<div className="flex items-center">
										<AiOutlinePlus />
									</div>
								</button>
								<button
									className="flex items-center justify-end gap-x-2 w-full px-3 py-2 text-gray-800 hover:bg-gray-200 rounded-lg"
									onClick={() => {
										setMenuOpen(false);
										navigate("/upload-excel");
									}}
								>
									<span>اضافه کردن فصل از اکسل</span>
									<span className="flex items-center">
										<SiMicrosoftexcel />
									</span>
								</button>
							</div>
						)}
					</div>

					{/* دکمه نمایش ویدیوی آموزشی */}
					<TutorialButton onClick={handleShowTutorialVideo} />
				</div>

				<h1 className="text-lg font-bold text-right flex-grow">
					دسته‌ها
				</h1>
			</div>

			<div className="p-4 text-right" dir="rtl">
				{folderTree.map((rootNode, index) => (
					<FolderTreeItem
						key={`${rootNode.fullPath}-${index}`}
						node={rootNode}
						expandedFolders={expandedFolders}
						toggleFolder={toggleFolder}
						onTap={handleNavigateToAddCard}
						onDelete={handleDeleteCategory}
						onEdit={handleEditCategory}
						isAdmin={isAdmin}
						folderVideos={folderVideos}
						itemHasVideo={itemHasVideo}
						handleShowItemVideo={handleShowItemVideo}
						level={0} // سطح ریشه
					/>
				))}
			</div>

			{modalOpen && (
				<div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
					<div className="bg-white rounded-2xl p-6 w-[90%] max-w-md max-h-[90vh] overflow-hidden flex flex-col">
						{/* هدر مودال */}
						<div className="flex items-center mb-4">
							{currentStep === "SELECT_PATH" && (
								<button
									onClick={() => setCurrentStep("ENTER_NAME")}
									className="p-2 rounded-full hover:bg-gray-100 text-blue-600"
								>
									<IoArrowBack size={20} />
								</button>
							)}

							<div className="flex-1">
								<h2 className="text-lg font-bold text-gray-800">
									ایجاد فصل جدید
								</h2>
								<p className="text-sm text-blue-600">
									{currentStep === "ENTER_NAME"
										? "مرحله ۱: نام فصل"
										: "مرحله ۲: انتخاب مسیر"}
								</p>
							</div>
						</div>

						{/* بدنه مودال */}
						<div className="flex-1 overflow-y-auto">
							{currentStep === "ENTER_NAME" ? (
								// مرحله اول: وارد کردن نام فصل
								<div className="bg-blue-50 rounded-xl p-6">
									<div className="mb-6 text-center">
										<p className="text-gray-700 font-medium">
											نام فصل جدید را وارد کنید
										</p>
									</div>

									<div className="mb-6">
										<div className="relative">
											<input
												type="text"
												value={newCategoryName}
												onChange={(e) =>
													setNewCategoryName(
														e.target.value
													)
												}
												placeholder="نام فصل"
												className="w-full p-3 pr-10 bg-white border border-gray-300 rounded-xl text-right focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
											/>
											<div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-blue-600">
												<AiOutlineEdit size={20} />
											</div>
										</div>
									</div>

									{/* انتخاب نوع فصل (Reading/Writing) */}
									<div
										className={`p-4 rounded-xl ${
											isWritingMode
												? "bg-red-50"
												: "bg-green-50"
										}`}
									>
										<p className="text-center font-medium mb-2">
											نوع دسته:
										</p>

										<div className="flex items-center justify-between">
											<span
												className={`${
													!isWritingMode
														? "font-semibold text-green-700"
														: "text-gray-500"
												}`}
											>
												مرور لغت
											</span>

											{/* کامپوننت سوییچ */}
											<div
												className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors ${
													isWritingMode
														? "bg-red-200"
														: "bg-green-200"
												}`}
												onClick={() =>
													setIsWritingMode(
														!isWritingMode
													)
												}
											>
												<span
													className={`inline-block h-5 w-5 transform rounded-full transition-transform ${
														isWritingMode
															? "translate-x-7 bg-red-500"
															: "translate-x-1 bg-green-500"
													}`}
												/>
											</div>

											<span
												className={`${
													isWritingMode
														? "font-semibold text-red-600"
														: "text-gray-500"
												}`}
											>
												املای کلمات
											</span>
										</div>
									</div>
								</div>
							) : (
								// مرحله دوم: انتخاب مسیر
								<div className="space-y-4">
									{/* نمایش نام فصل انتخاب شده */}
									<div className="bg-green-50 p-4 rounded-xl">
										<div className="flex items-center">
											<IoCheckmarkCircle
												size={20}
												className="text-green-600 ml-2"
											/>
											<span className="text-green-800 font-medium">
												فصل: {newCategoryName}
											</span>
										</div>
									</div>

									<h3 className="font-semibold text-gray-800">
										انتخاب مسیر:
									</h3>

									{/* فیلد ایجاد پوشه جدید */}
									<div className="bg-amber-50 p-4 rounded-xl">
										<div className="flex items-center mb-3">
											<MdCreateNewFolder
												size={20}
												className="text-amber-600 ml-2"
											/>
											<span className="text-amber-800 font-medium">
												ایجاد پوشه جدید
											</span>
										</div>

										<div className="relative">
											<input
												type="text"
												value={newGroupName}
												onChange={(e) =>
													setNewGroupName(
														e.target.value
													)
												}
												placeholder="نام پوشه جدید"
												className="w-full p-3 pr-10 bg-white border border-gray-300 rounded-lg text-right focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
											/>
											<div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-amber-600">
												<MdDriveFileRenameOutline
													size={20}
												/>
											</div>

											{newGroupName.trim() && (
												<button
													onClick={() => {
														if (
															newGroupName.trim()
														) {
															// ایجاد مسیر جدید با توجه به مسیر والد انتخاب شده
															const newPath =
																selectedParentPath
																	? `${selectedParentPath}/${newGroupName}`
																	: newGroupName;

															setSelectedPath(
																newPath
															);
															setSelectedParentPath(
																newPath
															);
															setNewGroupName("");

															// به‌روزرسانی درخت پوشه‌ها
															setFolderTreeForModal(
																(prev) => {
																	// ایجاد یک نود جدید
																	const newNode =
																		{
																			path: newPath,
																			displayName:
																				newGroupName,
																			children:
																				[],
																			level: selectedParentPath
																				? selectedParentPath.split(
																						"/"
																				  )
																						.length +
																				  1
																				: 1,
																			isWriting:
																				isWritingMode,
																		};

																	// کپی کردن درخت قبلی و اضافه کردن نود جدید
																	const updatedTree =
																		[
																			...prev,
																		];

																	// اگر مسیر والد خالی است، به ریشه اضافه می‌شود
																	if (
																		!selectedParentPath
																	) {
																		updatedTree.push(
																			newNode
																		);
																		return updatedTree;
																	}

																	// در غیر این صورت، به والد مربوطه اضافه می‌شود
																	const findAndAddToParent =
																		(
																			nodes
																		) => {
																			for (
																				let i = 0;
																				i <
																				nodes.length;
																				i++
																			) {
																				if (
																					nodes[
																						i
																					]
																						.path ===
																					selectedParentPath
																				) {
																					nodes[
																						i
																					].children.push(
																						newNode
																					);
																					return true;
																				}

																				if (
																					nodes[
																						i
																					]
																						.children &&
																					nodes[
																						i
																					]
																						.children
																						.length >
																						0
																				) {
																					if (
																						findAndAddToParent(
																							nodes[
																								i
																							]
																								.children
																						)
																					) {
																						return true;
																					}
																				}
																			}
																			return false;
																		};

																	findAndAddToParent(
																		updatedTree
																	);
																	return updatedTree;
																}
															);
														}
													}}
													className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-green-500 text-white p-1 rounded-full hover:bg-green-600"
												>
													<IoAdd size={20} />
												</button>
											)}
										</div>

										{selectedParentPath && (
											<p className="text-sm text-gray-500 mt-1 text-right">
												در مسیر: {selectedParentPath}
											</p>
										)}
									</div>

									{/* لیست پوشه‌ها با نمایش سلسله مراتبی و درختی */}
									<FolderTreeForModal
										folders={folderTreeForModal}
										expandedFolders={expandedFoldersInModal}
										toggleFolder={toggleFolderInModal}
										selectedPath={selectedPath}
										onSelectPath={(path) => {
											setSelectedPath(path);
											setSelectedParentPath(path);
										}}
										onSelectParentPath={(path) => {
											setSelectedParentPath(path);
										}}
									/>

									{/* نمایش مسیر انتخاب شده */}
									{selectedPath && (
										<div className="bg-blue-50 p-3 rounded-lg">
											<div className="flex items-center">
												<FaFolderOpen
													size={18}
													className="text-blue-600 ml-2"
												/>
												<span className="text-blue-700 text-sm">
													مسیر انتخاب شده:{" "}
													{selectedPath}
												</span>
											</div>
										</div>
									)}
								</div>
							)}
						</div>

						{/* دکمه‌های پایین مودال */}
						<div className="flex justify-between mt-6">
							{currentStep === "ENTER_NAME" ? (
								<>
									<button
										onClick={() => {
											if (newCategoryName.trim()) {
												setCurrentStep("SELECT_PATH");
											}
										}}
										disabled={!newCategoryName.trim()}
										className={`px-4 py-2 rounded-lg flex items-center ${
											newCategoryName.trim()
												? "bg-blue-600 text-white hover:bg-blue-700"
												: "bg-gray-300 text-gray-500 cursor-not-allowed"
										}`}
									>
										<span>مرحله بعد</span>
										<BsArrowRightShort
											size={20}
											className="mr-1"
										/>
									</button>

									<button
										onClick={() => {
											setModalOpen(false);
											setNewCategoryName("");
											setNewGroupName("");
											setSelectedGroup(null);
											setIsInGroup(false);
											setCurrentStep("ENTER_NAME");
											setSelectedPath("");
											setSelectedParentPath("");
										}}
										className="px-4 py-2 text-gray-600 hover:text-gray-800"
									>
										انصراف
									</button>
								</>
							) : (
								<>
									<button
										onClick={() => {
											const basePath =
												selectedPath.length > 0
													? `/${selectedPath}/${newCategoryName}`
													: newCategoryName;

											// اضافه کردن پیشوند برای حالت نوشتن
											const finalPath = isWritingMode
												? `#W#${basePath}`
												: basePath;

											handleCreateCategory(finalPath);
											setModalOpen(false);
											setNewCategoryName("");
											setNewGroupName("");
											setSelectedGroup(null);
											setIsInGroup(false);
											setCurrentStep("ENTER_NAME");
											setSelectedPath("");
											setSelectedParentPath("");
										}}
										className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center"
									>
										<IoAdd size={18} className="ml-1" />
										<span>ایجاد فصل</span>
									</button>

									<button
										onClick={() => {
											setModalOpen(false);
											setNewCategoryName("");
											setNewGroupName("");
											setSelectedGroup(null);
											setIsInGroup(false);
											setCurrentStep("ENTER_NAME");
											setSelectedPath("");
											setSelectedParentPath("");
										}}
										className="px-4 py-2 text-gray-600 hover:text-gray-800"
									>
										انصراف
									</button>
								</>
							)}
						</div>
					</div>
				</div>
			)}

			{/* Delete Modal */}
			<DeleteModal
				isOpen={deleteModalOpen}
				onClose={() => {
					setDeleteModalOpen(false);
					setSelectedCategoryId(null);
				}}
				onConfirm={() => handleDeleteCategory(selectedCategoryId)}
			/>

			{/* Edit Modal */}
			{showEditModal && editingCategory && (
				<div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
					<div className="bg-white rounded-2xl p-6 w-[90%] max-w-md max-h-[90vh] overflow-hidden flex flex-col">
						{/* هدر مودال */}
						<div className="flex items-center justify-between mb-4">
							<span
								className={`text-white text-xs px-2 py-0.5 rounded ${
									editingCategory.isWritingMode
										? "bg-blue-500"
										: "bg-yellow-600"
								}`}
							>
								{editingCategory.isWritingMode ? "W" : "R"}
							</span>
							<h2 className="text-lg font-bold text-gray-800">
								ویرایش فصل
							</h2>
						</div>

						{/* اطلاعات فصل فعلی */}
						<div className="bg-gray-50 p-4 rounded-xl mb-4">
							<div className="flex items-center justify-end mb-2">
								<span className="font-medium text-gray-700 ml-2">
									:نام فصل
								</span>
								<div className="flex-1 text-right">
									{editingCategory.name.split("/").pop()}
								</div>
							</div>
							<div className="flex items-center justify-end">
								<span className="font-medium text-gray-700 ml-2">
									:مسیر فعلی
								</span>
								<div className="flex-1 text-right text-gray-500 text-sm">
									{editingCategory.name.includes("/")
										? editingCategory.name.substring(
												0,
												editingCategory.name.lastIndexOf(
													"/"
												)
										  )
										: "بدون مسیر"}
								</div>
							</div>
						</div>

						{/* بدنه مودال */}
						<div className="flex-1 overflow-y-auto">
							<div className="mb-4">
								<h3 className="text-right mb-2 font-medium text-gray-800">
									انتخاب مسیر جدید:
								</h3>

								{/* ایجاد پوشه جدید */}
								<div className="bg-amber-50 p-4 rounded-xl mb-4">
									<div className="flex items-center mb-3">
										<MdCreateNewFolder
											size={20}
											className="text-amber-600 ml-2"
										/>
										<span className="text-amber-800 font-medium">
											ایجاد پوشه جدید
										</span>
									</div>

									<div className="relative">
										<input
											type="text"
											value={newGroupNameForEdit}
											onChange={(e) =>
												setNewGroupNameForEdit(
													e.target.value
												)
											}
											placeholder="نام پوشه جدید"
											className="w-full p-3 pr-10 bg-white border border-gray-300 rounded-lg text-right focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent"
										/>
										<div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-amber-600">
											<MdDriveFileRenameOutline
												size={20}
											/>
										</div>

										{newGroupNameForEdit.trim() && (
											<button
												onClick={() => {
													if (
														newGroupNameForEdit.trim()
													) {
														// ایجاد مسیر جدید با توجه به مسیر والد انتخاب شده
														const newPath =
															selectedGroupForEdit
																? `${selectedGroupForEdit}/${newGroupNameForEdit}`
																: newGroupNameForEdit;

														setSelectedGroupForEdit(
															newPath
														);
														setNewGroupNameForEdit(
															""
														);
													}
												}}
												className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-green-500 text-white p-1 rounded-full hover:bg-green-600"
											>
												<IoAdd size={20} />
											</button>
										)}
									</div>

									{selectedGroupForEdit && (
										<p className="text-sm text-gray-500 mt-1 text-right">
											در مسیر: {selectedGroupForEdit}
										</p>
									)}
								</div>

								{/* نمایش ساختار درختی پوشه‌ها */}
								<div className="bg-white border border-gray-200 rounded-xl shadow-sm max-h-60 overflow-y-auto">
									{/* گزینه بدون پوشه */}
									<div
										className={`flex items-center justify-between p-3 hover:bg-gray-100 cursor-pointer ${
											selectedGroupForEdit === ""
												? "bg-blue-50"
												: ""
										}`}
										onClick={() =>
											setSelectedGroupForEdit("")
										}
									>
										<div className="flex items-center">
											<input
												type="radio"
												checked={
													selectedGroupForEdit === ""
												}
												onChange={() =>
													setSelectedGroupForEdit("")
												}
												className={`ml-2 ${
													editingCategory.isWritingMode
														? "text-blue-500"
														: "text-yellow-600"
												}`}
											/>
										</div>
										<div className="flex items-center">
											<FaFolderOpen
												className={`ml-2 ${
													editingCategory.isWritingMode
														? "text-blue-600"
														: "text-yellow-600"
												}`}
											/>
											<span className="text-gray-800">
												ریشه (بدون پوشه)
											</span>
										</div>
									</div>

									{/* ساختار درختی پوشه‌ها */}
									<FolderTreeForEditModal
										folders={folderTreeForModal}
										expandedFolders={expandedFoldersInModal}
										toggleFolder={toggleFolderInModal}
										selectedPath={selectedGroupForEdit}
										onSelectPath={(path) =>
											setSelectedGroupForEdit(path)
										}
										isWritingMode={
											editingCategory.isWritingMode
										}
									/>
								</div>
							</div>
						</div>

						{/* نمایش مسیر انتخاب شده */}
						{selectedGroupForEdit !== null && (
							<div className="bg-blue-50 p-3 rounded-lg mb-4">
								<div className="flex items-center">
									<FaFolderOpen
										size={18}
										className={`ml-2 ${
											editingCategory.isWritingMode
												? "text-blue-600"
												: "text-yellow-600"
										}`}
									/>
									<span className="text-blue-700 text-sm">
										مسیر انتخاب شده:{" "}
										{selectedGroupForEdit || "بدون پوشه"}
									</span>
								</div>
							</div>
						)}

						{/* دکمه‌های پایین مودال */}
						<div className="flex justify-between mt-4">
							<button
								onClick={() => {
									// ساخت نام نهایی با ترکیب مسیر و نام فعلی فصل
									const categoryName = editingCategory.name
										.split("/")
										.pop();
									const finalPath = selectedGroupForEdit
										? `${selectedGroupForEdit}/${categoryName}`
										: categoryName;

									// اضافه کردن پیشوند برای حالت نوشتن
									const finalPathWithPrefix =
										editingCategory.isWritingMode
											? `#W#${finalPath}`
											: finalPath;

									handleEdit(
										editingCategory.id,
										finalPathWithPrefix,
										editingCategory.originalName,
										selectedGroupForEdit,
										true
									);
								}}
								className={`px-6 py-2 text-white rounded-lg ${
									editingCategory.isWritingMode
										? "bg-blue-500 hover:bg-blue-600"
										: "bg-yellow-600 hover:bg-yellow-700"
								}`}
							>
								تایید
							</button>
							<button
								onClick={() => {
									setShowEditModal(false);
									setEditingCategory(null);
									setSelectedGroupForEdit(null);
									setNewGroupNameForEdit("");
								}}
								className="px-6 py-2 text-gray-500 hover:text-gray-700"
							>
								لغو
							</button>
						</div>
					</div>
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
								`videos/video-is-viewed/category-list-screen/`,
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

			{/* ویدیوی آموزشی فولدر */}
			{selectedFolderVideo && (
				<VideoTutorialModal
					isOpen={showFolderVideoModal}
					videoUrl={selectedFolderVideo.url_link}
					folderName={selectedFolderVideo.folder_name}
					onClose={handleCloseFolderVideo}
					onReplay={() => console.log("ویدیو مجدداً پخش شد")}
					onUnderstand={handleCloseFolderVideo}
				/>
			)}

			{/* مودال ویدیوی آیتم */}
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
};

export default Categories;
