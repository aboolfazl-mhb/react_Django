import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
// icons
import { FaFolderOpen } from "react-icons/fa6";
import { FaPlayCircle, FaVideo } from "react-icons/fa"; // اضافه کردن FaVideo
// files
import { getData, postData } from "../../services/api";

// TutorialButton Component - دکمه نمایش ویدیوی آموزشی
const TutorialButton = ({ onClick }) => {
	return (
		<button
			onClick={onClick}
			className="flex items-center justify-center w-10 h-10 rounded-full  text-white transition-colors"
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

function LeitnerSystem() {
	const navigate = useNavigate();
	const [categories, setCategories] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [expandedFolders, setExpandedFolders] = useState({});

	const [videoData, setVideoData] = useState(null);
	const [showVideoModal, setShowVideoModal] = useState(false);
	const [folderVideos, setFolderVideos] = useState({});
	const [currentFolderVideo, setCurrentFolderVideo] = useState(null);

	// اضافه کردن state‌های جدید برای ویدیوهای آموزشی
	const [tutorialVideos, setTutorialVideos] = useState([]);
	const [currentVideo, setCurrentVideo] = useState(null);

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

	const groupCategories = (categories) => {
		const grouped = {};

		categories.forEach((category) => {
			// اضافه کردن log برای بررسی داده‌ها
			console.log("Processing category:", category);

			if (category.deck_name.startsWith("/")) {
				const [, folder, subCategory] = category.deck_name.split("/");
				if (!grouped[folder]) {
					grouped[folder] = [];
				}
				grouped[folder].push({
					name: subCategory,
					id: category.id,
					deck: category.deck,
					deck_name: category.deck_name,
					stage_intervals: category.stage_intervals || [],
					video_url: category.video_url,
				});
			} else {
				if (!grouped["بدون دسته"]) {
					grouped["بدون دسته"] = [];
				}
				grouped["بدون دسته"].push({
					name: category.deck_name,
					id: category.id,
					deck: category.deck,
					deck_name: category.deck_name,
					stage_intervals: category.stage_intervals || [],
					video_url: category.video_url,
				});
			}
		});

		return grouped;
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
	const handleCategoryClick = (categoryId, deckId) => {
		navigate(`/leitner-box/${categoryId}/${deckId}`);
	};

	// نمایش ویدیوی پوشه
	const handleFolderVideoClick = (folderName, e) => {
		e.stopPropagation();
		if (folderVideos[folderName]) {
			setCurrentFolderVideo(folderVideos[folderName]);
		}
	};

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
				// Categories List with Folders
				<div className="p-4 text-right" dir="rtl">
					{Object.entries(groupCategories(categories)).map(
						([folder, items]) => (
							<div
								key={folder}
								className="mb-4 bg-[#FFE4B5] rounded-lg p-4 cursor-pointer"
								onClick={() =>
									setExpandedFolders((prev) => ({
										...prev,
										[folder]: !prev[folder],
									}))
								}
							>
								<div className="flex items-center justify-between">
									<div className="flex items-center gap-2">
										<FaFolderOpen className="text-2xl text-yellow-600" />
										<span className="mr-2">{folder}</span>

										{folderVideos[folder] && (
											<span className="text-gray-600 text-sm">
												دارای ویدیوی آموزشی
											</span>
										)}
									</div>

									{folderVideos[folder] && (
										<div
											className="w-10 h-10 rounded-full bg-[#E65100] flex items-center justify-center cursor-pointer animate-pulse"
											onClick={(e) =>
												handleFolderVideoClick(
													folder,
													e
												)
											}
										>
											<FaPlayCircle className="text-white text-xl" />
										</div>
									)}
								</div>

								{expandedFolders[folder] && (
									<div className="mt-4 space-y-2">
										{items.map((item) => {
											// محاسبه درصد پیشرفت برای هر آیتم
											const progress = calculateProgress(
												item.stage_intervals
											);
											const progressText = `${Math.round(
												progress
											)}%`;

											// تعیین رنگ بر اساس درصد پیشرفت
											let progressColor = "#9E9E9E"; // خاکستری (پیش‌فرض)
											if (progress >= 80)
												progressColor = "#4CAF50";
											// سبز پررنگ
											else if (progress >= 50)
												progressColor = "#8BC34A";
											// سبز روشن
											else if (progress >= 25)
												progressColor = "#FFC107";
											// زرد
											else if (progress > 0)
												progressColor = "#FF9800"; // نارنجی

											return (
												<div
													key={item.id}
													className="p-3 rounded-lg bg-white cursor-pointer shadow text-right"
													onClick={(e) => {
														e.stopPropagation();
														handleCategoryClick(
															item.id,
															item.deck
														);
													}}
												>
													<div className="flex justify-between items-center">
														<div className="flex-1">
															<div>
																{item.name}
															</div>
															{item.video_url && (
																<div className="text-gray-500 text-xs mt-1">
																	دارای ویدیوی
																	آموزشی
																</div>
															)}
														</div>

														{/* نمایش درصد پیشرفت */}
														<span
															style={{
																color: progressColor,
																fontWeight:
																	"bold",
															}}
														>
															{progressText}
														</span>
													</div>
												</div>
											);
										})}
									</div>
								)}
							</div>
						)
					)}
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
