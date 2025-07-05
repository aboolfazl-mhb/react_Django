import React, { useState, useRef, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { IoMenu } from "react-icons/io5";
import { AiOutlinePlus } from "react-icons/ai";
import { SiMicrosoftexcel } from "react-icons/si";
import { FaFolderOpen } from "react-icons/fa";
import { MdEdit, MdVideoLibrary } from "react-icons/md";
import { BsThreeDotsVertical } from "react-icons/bs";
import { FaAngleDown, FaAngleUp } from "react-icons/fa";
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
	constructor(name, fullPath, level, isWritingMode = false) {
		this.name = name;
		this.fullPath = fullPath;
		this.level = level;
		this.isWritingMode = isWritingMode;
		this.children = [];
		this.categories = [];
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
					name: originalName, // حفظ نام اصلی با پیشوند #W# اگر وجود داشته باشد
				});
			}
		}
		// الگوی 2: group/name (بدون اسلش ابتدایی)
		else if (name.includes("/")) {
			const parts = name.split("/");
			if (parts.length >= 2) {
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
					name: originalName, // حفظ نام اصلی با پیشوند #W# اگر وجود داشته باشد
				});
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
				name: originalName, // حفظ نام اصلی با پیشوند #W# اگر وجود داشته باشد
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

	const handleShowItemVideo = (deckId) => {
		const item = leitnerBoxes.find((box) => box.deck === deckId);
		if (item && item.video_url) {
			setSelectedItemVideo({
				url: item.video_url,
				name: item.deck_name.split("/").pop(),
			});
			setShowItemVideoModal(true);
		}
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

	const handleCreateCategory = async (categoryName, isWriting = false) => {
		if (categoryName.trim()) {
			try {
				// اضافه کردن پیشوند #W# برای حالت نوشتن
				const finalName = isWriting
					? `#W#${categoryName}`
					: categoryName;
				const requestBody = { name: finalName };
				const response = await postData("leitner/decks/", requestBody);
				setCategories((prev) => [...prev, response]);
				setModalOpen(false);
				setNewCategoryName("");
				setNewGroupName("");
				setSelectedGroup(null);
				setIsInGroup(false);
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
									<span>ساخت دسته جدید مرور لغت</span>
									<div className="flex items-center">
										<AiOutlinePlus />
										<span className="bg-yellow-600 text-white text-xs font-bold ml-1 px-1.5 rounded">
											R
										</span>
									</div>
								</button>
								<button
									className="flex items-center justify-end gap-x-2 w-full px-3 py-2 text-gray-800 hover:bg-gray-200 rounded-lg"
									onClick={() => {
										setMenuOpen(false);
										setIsWritingMode(true); // حالت نوشتن
										setModalOpen(true);
									}}
								>
									<span>ساخت دسته جدید املای کلمات</span>
									<div className="flex items-center">
										<AiOutlinePlus />
										<span className="bg-blue-500 text-white text-xs font-bold ml-1 px-1.5 rounded">
											W
										</span>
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

			{/* Categories List - نمایش ساختار درختی */}
			<div className="p-4 text-right" dir="rtl">
				{categoryTree.map((rootNode, index) => (
					<CategoryTreeItem
						key={`${rootNode.fullPath}-${index}`}
						node={rootNode}
						categoryStates={categoryStates}
						onCategoryStateChange={handleCategoryStateChange}
						onTap={handleNavigateToAddCard}
						onDelete={handleDeleteCategory}
						onEdit={handleEditCategory}
						isAdmin={isAdmin}
						folderHasVideo={folderHasVideo}
						handleShowFolderVideo={handleShowFolderVideo}
						itemHasVideo={itemHasVideo}
						handleShowItemVideo={handleShowItemVideo}
					/>
				))}
			</div>

			{/* Modal for Creating New Category */}
			{modalOpen && (
				<div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
					<div className="bg-white rounded-lg p-6 w-[90%] max-w-md">
						<h2 className="text-lg font-bold text-right text-gray-800 mb-4">
							ایجاد دسته جدید
							<span
								className={`mr-2 text-white text-xs px-2 py-0.5 rounded ${
									isWritingMode
										? "bg-blue-500"
										: "bg-yellow-600"
								}`}
							>
								{isWritingMode ? "W" : "R"}
							</span>
						</h2>

						{/* Text Input for Category Name */}
						<div className="mb-4">
							<input
								type="text"
								placeholder="نام دسته"
								value={newCategoryName}
								onChange={(e) =>
									setNewCategoryName(e.target.value)
								}
								className={`w-full p-3 bg-transparent border-2 rounded-xl text-right text-gray-800 placeholder-gray-400 focus:outline-none ${
									isWritingMode
										? "border-blue-500/50"
										: "border-yellow-600/50"
								}`}
							/>
						</div>

						{/* Checkbox for Group Selection */}
						<div
							className="flex items-center justify-end gap-2 mb-4 cursor-pointer"
							onClick={() => setIsInGroup(!isInGroup)}
						>
							<input
								type="checkbox"
								checked={isInGroup}
								onChange={(e) => setIsInGroup(e.target.checked)}
								className={`w-4 h-4 cursor-pointer ${
									isWritingMode
										? "text-blue-600"
										: "text-yellow-600"
								}`}
							/>
							<span className="mr-2 text-gray-700">
								اضافه کردن به گروه
							</span>
						</div>

						{/* Group Selection Section */}
						{isInGroup && (
							<div className="mb-4">
								{/* New Group Input */}
								{!selectedGroup && (
									<input
										type="text"
										placeholder="نام گروه جدید"
										value={newGroupName}
										onChange={(e) => {
											setNewGroupName(e.target.value);
											setSelectedGroup(null);
										}}
										className={`w-full p-3 mb-4 bg-transparent border-2 rounded-xl text-right text-gray-800 placeholder-gray-400 focus:outline-none ${
											isWritingMode
												? "border-blue-500/50"
												: "border-yellow-600/50"
										}`}
									/>
								)}

								{/* Existing Groups List */}
								<div className="max-h-[200px] overflow-y-auto border border-gray-300 rounded-lg">
									{existingGroups.map((group) => (
										<div
											key={group}
											className="flex items-center justify-end gap-2 p-2 hover:bg-gray-100 cursor-pointer"
											onClick={() => {
												setSelectedGroup(group);
												setNewGroupName("");
											}}
										>
											<input
												type="radio"
												checked={
													selectedGroup === group
												}
												onChange={() => {
													setSelectedGroup(group);
													setNewGroupName("");
												}}
												className={`w-4 h-4 ${
													isWritingMode
														? "text-blue-600"
														: "text-yellow-600"
												}`}
											/>
											<span className="mr-2">
												{group}
											</span>
										</div>
									))}
								</div>
							</div>
						)}

						{/* Action Buttons */}
						<div className="flex justify-between mt-6">
							<button
								onClick={() => {
									const finalGroupName =
										newGroupName || selectedGroup;
									const finalCategoryName =
										isInGroup && finalGroupName
											? `/${finalGroupName}/${newCategoryName}`
											: newCategoryName;

									handleCreateCategory(
										finalCategoryName,
										isWritingMode
									);
								}}
								disabled={!newCategoryName}
								className={`px-6 py-2 rounded-lg ${
									!newCategoryName
										? "bg-gray-300 text-gray-500 cursor-not-allowed"
										: isWritingMode
										? "bg-blue-500 text-white hover:bg-blue-600"
										: "bg-yellow-600 text-white hover:bg-yellow-700"
								}`}
							>
								ایجاد
							</button>
							<button
								onClick={() => {
									setModalOpen(false);
									setNewCategoryName("");
									setNewGroupName("");
									setSelectedGroup(null);
									setIsInGroup(false);
								}}
								className="px-6 py-2 text-gray-500 hover:text-gray-700"
							>
								لغو
							</button>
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
					<div className="bg-white rounded-lg p-6 w-[90%] max-w-md">
						<h2 className="text-lg font-bold text-right text-gray-800 mb-4 flex items-center justify-between">
							<span>ویرایش گروه فصل</span>
							<span
								className={`text-white text-xs px-2 py-0.5 rounded ${
									editingCategory.isWritingMode
										? "bg-blue-500"
										: "bg-yellow-600"
								}`}
							>
								{editingCategory.isWritingMode ? "W" : "R"}
							</span>
						</h2>

						{/* Group Selection Section */}
						<div className="mb-4">
							<p className="text-right mb-2">:انتخاب گروه</p>

							{/* New Group Input */}
							{!selectedGroupForEdit && (
								<input
									type="text"
									placeholder="نام گروه جدید"
									value={newGroupNameForEdit}
									onChange={(e) => {
										setNewGroupNameForEdit(e.target.value);
										setSelectedGroupForEdit(null);
									}}
									className={`w-full p-3 mb-4 bg-transparent border-2 rounded-xl text-right ${
										editingCategory.isWritingMode
											? "border-blue-500/50"
											: "border-yellow-600/50"
									}`}
								/>
							)}

							{/* Existing Groups List */}
							<div className="max-h-[200px] overflow-y-auto border border-gray-300 rounded-lg">
								{existingGroups.map((group) => (
									<div
										key={group}
										className="flex items-center justify-end gap-2 p-2 hover:bg-gray-100 cursor-pointer"
										onClick={() => {
											setSelectedGroupForEdit(group);
											setNewGroupNameForEdit("");
										}}
									>
										<input
											type="radio"
											checked={
												selectedGroupForEdit === group
											}
											onChange={() => {
												setSelectedGroupForEdit(group);
												setNewGroupNameForEdit("");
											}}
											className={`ml-2 ${
												editingCategory.isWritingMode
													? "text-blue-500"
													: "text-yellow-600"
											}`}
										/>
										<span>{group}</span>
									</div>
								))}
							</div>
						</div>

						{/* Action Buttons */}
						<div className="flex justify-between mt-6">
							<button
								onClick={() => {
									const finalGroupName =
										newGroupNameForEdit ||
										selectedGroupForEdit;
									const currentName =
										editingCategory.originalName;

									handleEdit(
										editingCategory.id,
										editingCategory.name,
										currentName,
										finalGroupName,
										finalGroupName != null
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
