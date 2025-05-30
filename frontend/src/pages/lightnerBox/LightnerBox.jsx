import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { MdMoreVert } from "react-icons/md";
import { AiOutlinePlus } from "react-icons/ai";
import { FaVideo } from "react-icons/fa"; // اضافه کردن FaVideo
import { getData, patchData, postData } from "../../services/api"; // Adjust the path to your api.js file

// TutorialButton Component - دکمه نمایش ویدیوی آموزشی
const TutorialButton = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-500 hover:bg-blue-600 text-white transition-colors"
      aria-label="نمایش ویدیوی آموزشی"
    >
      <FaVideo className="text-xl" />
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

function LightnerBox() {
	const navigate = useNavigate();

	const { id, deckId } = useParams();
	const [stages, setStages] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [showDialog, setShowDialog] = useState(false);
	const [selectedStage, setSelectedStage] = useState(null);
	const [newDays, setNewDays] = useState("");
	const [uniqueStages, setUniqueStages] = useState([]); // New state for unique stages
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
			const response = await getData(
				"videos/video-unviewed/leitner-box-screen/"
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
        // فیلتر کردن ویدیوها برای صفحه لایتنر باکس با استفاده از slug
        const leitnerBoxVideos = response.filter(video => video.slug === "leitner-box-screen");
        setTutorialVideos(leitnerBoxVideos);
        
        console.log("Leitner box videos:", leitnerBoxVideos);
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
			await postData(`videos/video-is-viewed/leitner-box-screen/`, {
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
			setUniqueStages(uniqueStages);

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
		const isClickable = uniqueStages.some(
			(uniqueStage) => uniqueStage.stage === clickedStage.stage
		);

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

			navigate(`/review-card/${encodedData}`);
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

	const getDisplayStageName = (stageNumber) => {
		switch (stageNumber) {
			case 1:
				return "Storage";
			case 2:
				return "Free";
			default:
				return `مرحله ${stageNumber - 2}`;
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
					لایتنر باکس‌ها
				</h1>
			</div>

			{/* Loading Indicator */}
			{isLoading ? (
				<div className="flex justify-center items-center h-[80vh]">
					<p>Loading...</p>
				</div>
			) : (
				<div className="mt-4">
					{stages.map((stage) => {
						const isClickable = uniqueStages.some(
							(uniqueStage) => uniqueStage.stage === stage.stage
						);
						return (
							<div
								key={stage.stage}
								className={`p-4 mb-4 rounded-lg shadow-md relative 
                ${isClickable ? "bg-[#A5D6A7] cursor-pointer" : "bg-[#EF9A9A]"}
            `}
								onClick={() =>
									isClickable && handleStageClick(stage)
								}
							>
								<MdMoreVert
									className="absolute top-2 left-2 text-black cursor-pointer"
									onClick={(e) => {
										e.stopPropagation();
										handleOpenDialog(stage);
									}}
								/>
								<p className="text-right font-bold text-black">
									{getDisplayStageName(stage.stage)}
								</p>
								<p className="text-right font-medium text-black">
									تعداد کلمات: {stage.counts}
								</p>
								<p className="text-right font-medium text-black">
									{stage.stage === 1 ? (
										""
									) : stage.stage === 2 ? (
										""
									) : (
										<>
											روز های مرور:{" "}
											{stage.interval.split(" ")[0] ===
											"00:00:00"
												? "0"
												: stage.interval.split(
														" "
												  )[0]}{" "}
											روز
										</>
									)}
								</p>
							</div>
						);
					})}
				</div>
			)}

			{/* Dialog */}
			{showDialog && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
					{/* Dialog background and content in light mode */}
					<div className="bg-white text-gray-800 p-6 rounded-lg shadow-lg w-4/5 max-w-md">
						<h2 className="text-lg font-bold text-center mb-4">
							تغییر تعداد روزها یا حذف لایتنر باکس
						</h2>
						<p className="text-center mb-2">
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
							<button
								onClick={handleCloseDialog}
								className="bg-gray-400 text-white px-4 py-2 rounded-lg hover:bg-gray-500 transition-colors"
							>
								لغو
							</button>
						</div>
						{/* <button
							onClick={handleDeleteStage}
							className="bg-red-600 text-white w-full py-2 rounded-lg mt-4 hover:bg-red-700 transition-colors"
						>
							حذف لایتنر باکس
						</button> */}
					</div>
				</div>
			)}

			{/* Add Stage Dialog */}
			{showAddStageDialog && (
				<div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
					<div className="bg-white rounded-lg p-6 w-[90%] max-w-md">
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
							<button
								onClick={() => {
									setShowAddStageDialog(false);
									setNewStageInterval("");
								}}
								className="px-6 py-2 text-gray-500 border border-gray-500 rounded-lg hover:bg-gray-100"
							>
								لغو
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
              postData(`videos/video-is-viewed/leitner-box-screen/`, {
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
		</div>
	);
}

export default LightnerBox;