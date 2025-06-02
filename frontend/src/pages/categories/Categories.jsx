import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { IoMenu } from "react-icons/io5";
import { AiOutlinePlus } from "react-icons/ai";
import { SiMicrosoftexcel } from "react-icons/si";
import { FaFolderOpen } from "react-icons/fa6";
import { MdEdit, MdVideoLibrary } from "react-icons/md";
import { BsThreeDotsVertical } from "react-icons/bs"; // اضافه کردن آیکن سه نقطه
import { FaVideo } from "react-icons/fa"; // اضافه کردن آیکون ویدیو
// files
import { getData, postData, deleteData, patchData } from "../../services/api"; // Your existing getData function

// TutorialButton Component - دکمه نمایش ویدیوی آموزشی
const TutorialButton = ({ onClick }) => {
	return (
		<button
			onClick={onClick}
			className="flex items-center justify-center w-10 h-10 rounded-full  text-white transition-colors ml-2"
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

const Categories = () => {
	const navigate = useNavigate();
	const [menuOpen, setMenuOpen] = useState(false); // Dropdown state
	const [modalOpen, setModalOpen] = useState(false); // Modal state
	const [newCategoryName, setNewCategoryName] = useState(""); // Input state for new category name
	const menuRef = useRef(null);
	const [categories, setCategories] = useState([]);
	const [expandedFolders, setExpandedFolders] = useState({});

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

	// اضافه کردن state‌های جدید برای ویدیوهای آموزشی
	const [tutorialVideos, setTutorialVideos] = useState([]);
	const [currentVideo, setCurrentVideo] = useState(null);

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

			// بررسی می‌کنیم که آیا response یک شیء است و id دارد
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

	// دریافت تمام ویدیوهای آموزشی و فیلتر کردن برای این صفحه
	const fetchAllTutorialVideos = async () => {
		try {
			const response = await getData("videos/all-videos/");
			console.log("All tutorial videos:", response);

			if (Array.isArray(response) && response.length > 0) {
				// فیلتر کردن ویدیوها برای صفحه دسته‌بندی‌ها با استفاده از slug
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
				await postData(`videos/video-is-viewed/category-list-screen/`, {
					video_id: videoData.id,
				});
				// بستن مودال پس از موفقیت
				setShowVideoModal(false);
			}
		} catch (error) {
			console.error("Error marking video as viewed:", error);
			// در صورت خطا نیز مودال را ببندیم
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
				name: item.deck_name.split("/").pop(), // نام آیتم بدون مسیر
			});
			setShowItemVideoModal(true);
		}
	};

	const handleCloseItemVideo = () => {
		setShowItemVideoModal(false);
		setSelectedItemVideo(null);
	};

	const handleDeleteCategory = async () => {
		try {
			await deleteData(`leitner/decks/${selectedCategoryId}/`);
			// بروزرسانی لیست دسته‌ها
			setCategories(
				categories.filter((cat) => cat.id !== selectedCategoryId)
			);
			// بستن مودال و ریست کردن selectedCategoryId
			setDeleteModalOpen(false);
			setSelectedCategoryId(null);
			alert("دسته با موفقیت حذف شد!");
		} catch (error) {
			console.error("Error deleting category:", error);
			alert("خطا در حذف دسته. لطفاً مجدداً تلاش کنید.");
		}
	};

	// Close dropdown when clicking outside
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

	// Handle creating a new category
	const handleCreateCategory = async (categoryName) => {
		if (categoryName.trim()) {
			try {
				const requestBody = { name: categoryName };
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

	const groupCategories = (categories) => {
		const grouped = {};

		categories.forEach((category) => {
			if (category.name.startsWith("/")) {
				const [, folder, subCategory] = category.name.split("/");
				if (!grouped[folder]) {
					grouped[folder] = [];
				}
				grouped[folder].push({
					name: subCategory,
					id: category.id,
					group: category.group,
				});
			} else {
				if (!grouped["بدون دسته"]) {
					grouped["بدون دسته"] = [];
				}
				grouped["بدون دسته"].push({
					name: category.name,
					id: category.id,
					group: category.group,
				});
			}
		});

		return grouped;
	};

	// Function to fetch categories from the backend
	const fetchCategories = async () => {
		try {
			const response = await getData("leitner/decks/");
			setCategories(response);
		} catch (err) {
			console.error("Error fetching categories:", err);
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
			// ساخت مسیر جدید
			const newPath =
				isInGroup && newGroupName
					? `/${newGroupName}/${newName}`
					: newName;

			console.log(
				`Renaming category ${categoryId} from '${oldName}' to '${newPath}'`
			);

			// ارسال درخواست PATCH با axios
			await patchData(`leitner/decks/${categoryId}/`, {
				name: newPath,
			});

			// به‌روزرسانی موفق
			await fetchCategories();
			setShowEditModal(false);
			alert("دسته با موفقیت ویرایش شد!");
		} catch (error) {
			console.error("Error editing category:", error);

			if (axios.isAxiosError(error)) {
				// خطاهای axios
				if (error.response) {
					// سرور پاسخ داد اما با کد وضعیت خطا
					switch (error.response.status) {
						case 400:
							alert("داده‌های ارسالی نامعتبر است");
							break;
						case 401:
							alert(
								"نشست شما منقضی شده است. لطفاً دوباره وارد شوید"
							);
							// می‌توانید کاربر را به صفحه لاگین هدایت کنید
							// navigate('/login');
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
					// درخواست ارسال شد اما پاسخی دریافت نشد
					alert(
						"خطا در ارتباط با سرور. لطفاً اتصال اینترنت خود را بررسی کنید"
					);
				} else {
					// خطا در تنظیم درخواست
					alert("خطا در ارسال درخواست. لطفاً دوباره تلاش کنید");
				}
			} else {
				// سایر خطاها
				alert("خطای غیرمنتظره. لطفاً دوباره تلاش کنید");
			}
		}
	};

	useEffect(() => {
		const groups = new Set();
		categories.forEach((category) => {
			if (category.name.startsWith("/")) {
				const parts = category.name.substring(1).split("/");
				if (parts.length >= 1) {
					groups.add(parts[0]);
				}
			}
		});
		setExistingGroups(Array.from(groups));
	}, [categories]);

	// Fetch categories when the component loads
	useEffect(() => {
		// Check if the user is logged in (assume authToken is stored in localStorage)
		const authToken = localStorage.getItem("authToken");

		if (!authToken) {
			// If not logged in, redirect to the login page
			navigate("/");
			return;
		}

		fetchCategories();
		checkAdminStatus();
		fetchTutorialVideo();
		fetchFolderVideos();
		fetchLeitnerBoxes();
		fetchAllTutorialVideos(); // اضافه کردن این خط
	}, []);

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
										setModalOpen(true);
									}}
								>
									<span>ساخت دسته جدید</span>
									<span className="flex items-center">
										<AiOutlinePlus />
									</span>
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

			{/* Categories List */}
			<div className="p-4 text-right" dir="rtl">
				{Object.entries(groupCategories(categories)).map(
					([folder, items]) => (
						<div
							key={folder}
							className="mb-4 bg-[#FFE4B5] rounded-lg p-4 cursor-pointer"
						>
							<div className="flex items-center justify-between">
								<div
									className="flex items-center gap-2 flex-grow"
									onClick={() =>
										setExpandedFolders((prev) => ({
											...prev,
											[folder]: !prev[folder],
										}))
									}
								>
									<FaFolderOpen className="text-2xl text-yellow-600" />
									<span className="mr-2">{folder}</span>
								</div>

								{/* نمایش آیکن ویدیو برای فولدرهایی که ویدیو دارند */}
								{folderHasVideo(folder) && (
									<button
										onClick={(e) => {
											e.stopPropagation();
											handleShowFolderVideo(folder);
										}}
										className="p-2 text-blue-600 hover:text-blue-800 bg-white rounded-full"
										title={`مشاهده ویدیوی آموزشی ${folder}`}
									>
										<MdVideoLibrary size={20} />
									</button>
								)}
							</div>

							{expandedFolders[folder] && (
								<div className="mt-4 space-y-2">
									{items.map((item) => (
										<div
											key={item.id}
											className={`p-3 rounded-lg ${
												item.group?.length && !isAdmin
													? "bg-[#B0E57C] cursor-not-allowed"
													: "bg-white cursor-pointer"
											} shadow text-right relative`}
										>
											<div className="flex justify-between items-center">
												<div className="flex items-center gap-2">
													{/* آیکن ویدیو برای آیتم‌هایی که ویدیو دارند */}
													{itemHasVideo(item.id) && (
														<button
															onClick={(e) => {
																e.stopPropagation();
																handleShowItemVideo(
																	item.id
																);
															}}
															className="p-2 text-blue-600 hover:text-blue-800"
															title={`مشاهده ویدیوی آموزشی ${item.name}`}
														>
															<MdVideoLibrary
																size={20}
															/>
														</button>
													)}
													<span
														onClick={(e) => {
															e.stopPropagation();
															if (
																item.group
																	?.length &&
																!isAdmin
															) {
																alert(
																	"نمی‌توانید به دسته کلمه‌ای اضافه کنید زیرا مربوط به ادمین است."
																);
															} else {
																navigate(
																	`/add-card?deckId=${item.id}`
																);
															}
														}}
													>
														{item.name}
													</span>
												</div>
												<div className="flex items-center">
													<button
														onClick={(e) => {
															e.stopPropagation();
															setEditingCategory(
																item
															);
															setShowEditModal(
																true
															);
														}}
														className={`p-2 text-blue-600 hover:text-blue-800 ${
															item.group
																?.length &&
															!isAdmin
																? "hidden"
																: ""
														}`}
													>
														<MdEdit size={20} />
													</button>
													<button
														onClick={(e) => {
															e.stopPropagation();
															if (
																!item.group
																	?.length ||
																isAdmin
															) {
																setSelectedCategoryId(
																	item.id
																);
																setDeleteModalOpen(
																	true
																);
															}
														}}
														className={`p-2 ${
															item.group
																?.length &&
															!isAdmin
																? "hidden"
																: ""
														}`}
													>
														<BsThreeDotsVertical />
													</button>
												</div>
											</div>
										</div>
									))}
								</div>
							)}
						</div>
					)
				)}
			</div>

			{/* Modal for Creating New Category */}
			{modalOpen && (
				<div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
					<div className="bg-white rounded-lg p-6 w-[90%] max-w-md">
						<h2 className="text-lg font-bold text-gray-800 mb-4">
							ایجاد دسته جدید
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
								className="w-full p-3 bg-transparent border-2 border-blue-500/50 rounded-xl text-right text-gray-800 placeholder-gray-400 focus:outline-none"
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
								className="w-4 h-4 text-blue-600 cursor-pointer"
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
										className="w-full p-3 mb-4 bg-transparent border-2 border-blue-500/50 rounded-xl text-right text-gray-800 placeholder-gray-400 focus:outline-none"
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
												className="w-4 h-4 text-blue-600"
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

									handleCreateCategory(finalCategoryName);
								}}
								disabled={!newCategoryName}
								className={`px-6 py-2 rounded-lg ${
									newCategoryName
										? "bg-blue-500 text-white hover:bg-blue-600"
										: "bg-gray-300 text-gray-500 cursor-not-allowed"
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
				onConfirm={handleDeleteCategory}
			/>

			{/* Edit Modal */}
			{showEditModal && editingCategory && (
				<div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
					<div className="bg-white rounded-lg p-6 w-[90%] max-w-md">
						<h2 className="text-lg font-bold text-right text-gray-800 mb-4">
							ویرایش گروه فصل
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
									className="w-full p-3 mb-4 bg-transparent border-2 border-blue-500/50 rounded-xl text-right"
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
											className="ml-2"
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
									const currentName = editingCategory.name
										.split("/")
										.pop();

									handleEdit(
										editingCategory.id,
										currentName,
										currentName,
										finalGroupName,
										finalGroupName != null
									);
								}}
								className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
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
