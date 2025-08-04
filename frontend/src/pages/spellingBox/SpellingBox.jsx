import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
	MdMoreVert,
	MdAccessTime,
	MdStorage,
	MdOutlineCategory,
} from "react-icons/md";
import { AiOutlinePlus } from "react-icons/ai";
import { FaVideo, FaBox, FaBoxOpen } from "react-icons/fa";
import { getData, patchData, postData } from "../../services/api";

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

// CircularProgressChart Component - کامپوننت جدید برای نمایش پیشرفت
const CircularProgressChart = ({ totalWords, reviewableWords }) => {
	const [animatedProgress, setAnimatedProgress] = useState(0);
	const progress = totalWords > 0 ? reviewableWords / totalWords : 0;

	useEffect(() => {
		// انیمیشن پیشرفت
		const timer = setTimeout(() => {
			setAnimatedProgress(progress);
		}, 100);

		return () => clearTimeout(timer);
	}, [progress]);

	return (
		<div className="relative w-[70px] h-[70px]">
			{/* دایره پس‌زمینه */}
			<div className="absolute inset-0 rounded-full border-4 border-gray-200"></div>

			{/* دایره پیشرفت */}
			<svg className="absolute inset-0 w-full h-full -rotate-90">
				<circle
					cx="35"
					cy="35"
					r="31"
					strokeWidth="4"
					stroke="#4CAF50"
					fill="transparent"
					strokeDasharray={`${animatedProgress * 195} 195`}
					strokeLinecap="round"
					style={{ transition: "stroke-dasharray 1s ease-in-out" }}
				/>
			</svg>

			{/* متن وسط دایره */}
			<div className="absolute inset-0 flex flex-col items-center justify-center">
				<span className="text-sm font-bold text-green-700">
					{reviewableWords}
				</span>
				<span className="text-xs text-gray-500">از {totalWords}</span>
			</div>
		</div>
	);
};

// StageCard Component - کامپوننت بهبود یافته برای نمایش هر مرحله با راست‌چین
const StageCard = ({ stage, onClick, onEditClick }) => {
	// تعیین اطلاعات نمایشی هر مرحله
	const getStageInfo = (stageNumber) => {
		switch (stageNumber) {
			case 1:
				return {
					name: "Storage",
					icon: <FaBox className="text-4xl text-yellow-700" />,
					description: "",
				};
			case 2:
				return {
					name: "Free",
					icon: <FaBoxOpen className="text-4xl text-blue-600" />,
					description: "",
				};
			default:
				return {
					name: `مرحله ${stageNumber - 2}`,
					icon: <MdAccessTime className="text-4xl text-orange-500" />,
					description: `روز های مرور: ${
						stage.interval.split(" ")[0] === "00:00:00"
							? "0"
							: stage.interval.split(" ")[0]
					} روز`,
				};
		}
	};

	const stageInfo = getStageInfo(stage.stage);

	// تعیین رنگ کارت بر اساس وضعیت کلمات
	const isClickable = stage.counts > 0;
	const containerColor = isClickable ? "bg-[#E8F5E9]" : "bg-[#EF9A9A]";

	// تعیین تعداد کلمات قابل مرور
	const reviewableWords = isClickable ? stage.counts : 0;

	return (
		<div
			className={`${containerColor} rounded-lg shadow-md mb-4 overflow-hidden transition-all duration-300 hover:shadow-lg`}
			style={{
				animation: `fadeIn 0.3s ease-in-out ${stage.stage * 0.1}s both`,
			}}
		>
			<div className="p-5 relative" dir="rtl">
				{/* دکمه ویرایش - جابجا شده به سمت چپ */}
				<button
					onClick={(e) => {
						e.stopPropagation();
						onEditClick(stage);
					}}
					className="absolute top-2 left-2 text-black cursor-pointer"
				>
					<MdMoreVert size={24} />
				</button>

				<div
					className="flex items-center justify-between"
					onClick={() => isClickable && onClick(stage)}
				>
					{/* آیکون و عنوان - راست چین */}
					<div className="flex items-center">
						<div className="ml-4">{stageInfo.icon}</div>
						<div>
							<h3 className="text-lg font-bold text-black text-right">
								{stageInfo.name}
							</h3>
							{stageInfo.description && (
								<p className="text-sm text-gray-700 text-right">
									{stageInfo.description}
								</p>
							)}
							<p className="text-sm text-gray-700 mt-1 text-right">
								تعداد کلمات: {stage.counts}
							</p>
						</div>
					</div>

					{/* نمایش دایره پیشرفت */}
					{stage.counts > 0 && (
						<CircularProgressChart
							totalWords={stage.counts}
							reviewableWords={reviewableWords}
						/>
					)}
				</div>

				{/* نوار پایین با متن راهنما - راست چین */}
				{isClickable && (
					<div className="mt-4 flex justify-between items-center">
						<span className="text-xs text-gray-500">
							برای مرور ضربه بزنید
						</span>
					</div>
				)}
			</div>
		</div>
	);
};

function SpellingBox() {
	const navigate = useNavigate();

	const { id, deckId } = useParams();
	const [stages, setStages] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [showDialog, setShowDialog] = useState(false);
	const [selectedStage, setSelectedStage] = useState(null);
	const [newDays, setNewDays] = useState("");
	const [responseData, setResponseData] = useState([]);

	const [showAddStageDialog, setShowAddStageDialog] = useState(false);
	const [newStageInterval, setNewStageInterval] = useState("");

	const [videoData, setVideoData] = useState(null);
	const [showVideoModal, setShowVideoModal] = useState(false);
	const [videoLoading, setVideoLoading] = useState(false);

	// اضافه کردن state‌های جدید برای ویدیوهای آموزشی
	const [tutorialVideos, setTutorialVideos] = useState([]);
	const [currentVideo, setCurrentVideo] = useState(null);

	const fetchTutorialVideo = async () => {
		try {
			setVideoLoading(true);
			// تغییر API به stage-writing
			const response = await getData(
				"videos/video-unviewed/stage-writing/"
			);

			console.log("Video API response:", response);

			// بررسی می‌کنیم که آیا پاسخ یک شیء با id است
			if (response && response.id) {
				setVideoData(response);
				setShowVideoModal(true);
			} else {
				console.log("No unviewed videos found");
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
				// فیلتر کردن ویدیوها برای صفحه املا با استفاده از slug
				const spellingVideos = response.filter(
					(video) => video.slug === "stage-writing"
				);
				setTutorialVideos(spellingVideos);

				console.log("Spelling videos:", spellingVideos);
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

	const markVideoAsViewed = async (videoId) => {
		try {
			// تغییر API به stage-writing
			await postData(`videos/video-is-viewed/stage-writing/`, {
				video_id: videoId,
			});
			// بستن مودال پس از موفقیت
			setShowVideoModal(false);
		} catch (error) {
			console.error("Error marking video as viewed:", error);
			// در صورت خطا نیز مودال را ببندیم
			setShowVideoModal(false);
		}
	};

	// Fetch Lightner box data
	async function fetchStages() {
		setIsLoading(true);
		try {
			const response = await getData(`leitner/lightner-boxes/${id}/`);
			setStages(response.stage_intervals || []);
		} catch (error) {
			console.error("Failed to fetch Lightner box stages:", error);
		} finally {
			setIsLoading(false);
		}
	}

	// Fetch additional data for coloring stages
	async function fetchStagesColor() {
		setIsLoading(true);
		try {
			const response = await getData(
				`leitner/lightner-boxes/${id}/reviews/`
			);
			setResponseData(response);

			// Get unique stages from response
			const uniqueStages = response.reduce((acc, item) => {
				if (!acc.some((stage) => stage.stage === item.stage)) {
					acc.push(item);
				}
				return acc;
			}, []);

			// Merge uniqueStages info into main stages if needed
			setStages((prevStages) =>
				prevStages.map((stage) => {
					const matched = uniqueStages.find(
						(uniqueStage) => uniqueStage.stage === stage.stage
					);
					return matched ? { ...stage, ...matched } : stage;
				})
			);
		} catch (error) {
			console.error("Failed to fetch Lightner box stages:", error);
		} finally {
			setIsLoading(false);
		}
	}

	useEffect(() => {
		fetchStages();
		fetchStagesColor();
		fetchTutorialVideo();
		fetchAllTutorialVideos(); // اضافه کردن این خط
	}, [id]);

	// Open dialog for editing interval or deleting stage
	const handleOpenDialog = (stage) => {
		setSelectedStage(stage);
		setShowDialog(true);
	};

	// Close dialog
	const handleCloseDialog = () => {
		setShowDialog(false);
		setNewDays("");
	};

	// Save changes (PATCH request)
	const handleSaveChanges = async () => {
		try {
			const updatedStages = stages.map((stage) => {
				if (stage.stage === selectedStage.stage) {
					return {
						...stage,
						interval: `${newDays} 00:00:00`,
					};
				}
				return stage;
			});

			const requestBody = {
				stage_intervals: updatedStages.map((stage) => ({
					stage: stage.stage,
					interval:
						stage.interval === "00:00:00"
							? "0 00:00:00"
							: stage.interval,
				})),
			};

			const response = await patchData(
				`leitner/lightner-boxes/${id}/`,
				requestBody
			);

			if (response) {
				console.log(
					"Stage intervals successfully updated on the server."
				);
				setStages(updatedStages);
				handleCloseDialog();
			} else {
				console.error("Failed to update stages:");
			}
		} catch (error) {
			console.error("Error saving changes:", error);
		}
	};

	// Delete stage
	const handleDeleteStage = async () => {
		try {
			const updatedStages = stages.filter(
				(stage) => stage.stage !== selectedStage.stage
			);

			const requestBody = {
				stage_intervals: updatedStages.map((stage) => ({
					stage: stage.stage,
					interval:
						stage.interval === "00:00:00"
							? "0 00:00:00"
							: stage.interval,
					counts: stage.counts,
				})),
			};

			await patchData(`leitner/lightner-boxes/${id}/`, requestBody);
			console.log("Stage successfully updated on the server.");
			setStages(updatedStages);
			handleCloseDialog();
		} catch (error) {
			console.error("Error deleting stage:", error);
		}
	};

	// Clickable stage => go to review page
	const handleStageClick = (clickedStage) => {
		const isClickable = clickedStage.counts > 0;

		if (isClickable) {
			const matchingCards = responseData.filter(
				(item) => item.stage === clickedStage.stage
			);

			const stageData = {
				stageNumber: clickedStage.stage,
				cards: matchingCards,
				stageId: id,
			};

			// Encode data in Base64
			const encodedData = btoa(
				encodeURIComponent(JSON.stringify(stageData))
			);

			// تغییر مسیر به writing-card به جای review-card
			navigate(`/writing-card/${encodedData}`);
		}
	};

	const handleAddStage = async () => {
		try {
			const maxStage = Math.max(...stages.map((s) => s.stage), 0);
			const newStage = maxStage + 1;

			const updatedStages = [
				...stages,
				{
					stage: newStage,
					interval: `${newStageInterval} 00:00:00`,
					counts: 0,
				},
			];

			const requestBody = {
				stage_intervals: updatedStages.map((stage) => ({
					stage: stage.stage,
					interval:
						stage.interval === "00:00:00"
							? "0 00:00:00"
							: stage.interval,
				})),
			};

			await patchData(`leitner/lightner-boxes/${id}/`, requestBody);

			setStages(updatedStages);
			setShowAddStageDialog(false);
			setNewStageInterval("");
			alert("استیج جدید با موفقیت اضافه شد!");
		} catch (error) {
			console.error("Error adding new stage:", error);
			alert("خطا در اضافه کردن استیج جدید");
		}
	};

	return (
		<div className="font-Dana min-h-screen bg-gray-50 text-gray-800 p-4">
			{/* Top Bar */}
			<div className="flex items-center justify-between px-4 py-3 bg-white shadow-md">
				<div className="flex items-center gap-2">
					<button
						onClick={() => setShowAddStageDialog(true)}
						className="text-gray-800 hover:text-gray-600"
					>
						<AiOutlinePlus size={24} />
					</button>
					<TutorialButton onClick={handleShowTutorialVideo} />
				</div>
				<h1 className="text-lg font-bold text-right flex-grow">
					مراحل املا
				</h1>
			</div>

			{/* Loading Indicator */}
			{isLoading ? (
				<div className="flex justify-center items-center h-[80vh]">
					<div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
				</div>
			) : (
				<div className="mt-4">
					{stages.map((stage, index) => (
						<div
							key={stage.stage}
							className="transform transition-all duration-300"
							style={{
								opacity: 0,
								animation: `fadeInUp 0.5s ease-out ${
									index * 0.1
								}s forwards`,
							}}
						>
							<StageCard
								stage={stage}
								onClick={handleStageClick}
								onEditClick={handleOpenDialog}
							/>
						</div>
					))}
				</div>
			)}

			{/* Dialog */}
			{showDialog && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					{/* Dialog background and content in light mode */}
					<div
						className="bg-white text-gray-800 p-6 rounded-lg shadow-lg w-4/5 max-w-md"
						dir="rtl"
					>
						<h2 className="text-lg font-bold text-center mb-4">
							تغییر تعداد روزها یا حذف لایتنر باکس
						</h2>
						<p className="text-right mb-2">
							لطفاً تعداد روز را وارد کنید:
						</p>
						<input
							type="number"
							className="w-full p-2 rounded-lg border border-gray-300 focus:outline-none text-gray-800 text-right"
							placeholder="تعداد روز"
							value={newDays}
							onChange={(e) => setNewDays(e.target.value)}
						/>
						<div className="flex justify-between mt-4">
							<button
								onClick={handleCloseDialog}
								className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500 transition-colors"
							>
								لغو
							</button>
							<button
								onClick={handleSaveChanges}
								disabled={!newDays}
								className={`px-4 py-2 rounded-lg transition-colors ${
									newDays
										? "bg-green-500 text-white hover:bg-green-600"
										: "bg-gray-300 text-gray-600 cursor-not-allowed"
								}`}
							>
								ذخیره
							</button>
						</div>
					</div>
				</div>
			)}

			{/* Add Stage Dialog */}
			{showAddStageDialog && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<div
						className="bg-white rounded-lg p-6 w-[90%] max-w-md"
						dir="rtl"
					>
						<h2 className="text-lg font-bold text-right mb-4">
							اضافه کردن استیج جدید
						</h2>
						<p className="text-right mb-4">
							لطفاً تعداد روز را وارد کنید:
						</p>
						<input
							type="number"
							value={newStageInterval}
							onChange={(e) =>
								setNewStageInterval(e.target.value)
							}
							className="w-full p-3 bg-white border border-gray-300 rounded-md text-right mb-4"
							placeholder="تعداد روز"
						/>
						<div className="flex justify-between">
							<button
								onClick={() => {
									setShowAddStageDialog(false);
									setNewStageInterval("");
								}}
								className="px-6 py-2 text-gray-500 border border-gray-500 rounded-lg hover:bg-gray-100"
							>
								لغو
							</button>
							<button
								onClick={handleAddStage}
								disabled={!newStageInterval}
								className={`px-6 py-2 rounded-lg ${
									newStageInterval
										? "bg-blue-500 text-white hover:bg-blue-600"
										: "bg-gray-300 text-gray-600 cursor-not-allowed"
								}`}
							>
								اضافه کن
							</button>
						</div>
					</div>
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
					onUnderstand={() => markVideoAsViewed(videoData.id)}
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
							postData(`videos/video-is-viewed/stage-writing/`, {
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

			{/* اضافه کردن استایل‌های CSS برای انیمیشن‌ها */}
			<style jsx>{`
				@keyframes fadeInUp {
					from {
						opacity: 0;
						transform: translateY(20px);
					}
					to {
						opacity: 1;
						transform: translateY(0);
					}
				}

				@keyframes fadeIn {
					from {
						opacity: 0;
					}
					to {
						opacity: 1;
					}
				}
			`}</style>
		</div>
	);
}

export default SpellingBox;
