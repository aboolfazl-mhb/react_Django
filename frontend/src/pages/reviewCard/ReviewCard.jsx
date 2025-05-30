import React, { useState, useEffect, useRef } from "react";
import { useParams, useLocation, useNavigate } from "react-router-dom";
import axios from "axios"; // Make sure to import axios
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
import { FaVideo } from "react-icons/fa"; // اضافه کردن FaVideo
import { GiTrophyCup } from "react-icons/gi";
import { postData, getData, deleteData } from "../../services/api";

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

// ImageDisplay component
const ImageDisplay = ({ imageUrl, isFlipped }) => {
	return (
		<div className="w-full max-w-[250px] aspect-square mx-auto mt-4">
			<img
				src={imageUrl}
				alt="Card"
				className={`w-full h-full object-cover rounded-lg transform transition-transform duration-500 ${
					isFlipped ? "scale-x-[-1]" : ""
				}`}
			/>
		</div>
	);
};

function ReviewCard() {
	const navigate = useNavigate();
	const { encodedStageData } = useParams();

	const [stages, setStages] = useState([]);
	const [stageData, setStageData] = useState(null);
	const [currentCardIndex, setCurrentCardIndex] = useState(0);
	const [isMenuOpen, setIsMenuOpen] = useState(false);
	const [isFlipped, setIsFlipped] = useState(false);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isAdmin, setIsAdmin] = useState(false);
	const [showMasteryConfirm, setShowMasteryConfirm] = useState(false);
	const [isReversed, setIsReversed] = useState(false);
	const [showDeckModal, setShowDeckModal] = useState(false);
	const [decks, setDecks] = useState([]);
	const [selectedDeck, setSelectedDeck] = useState(null);

	const [isLoading, setIsLoading] = useState(false);
	const [loadingAction, setLoadingAction] = useState(null);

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
				"videos/video-unviewed/review-card-screen/"
			);

			console.log("Video API response:", response);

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
				// فیلتر کردن ویدیوها برای صفحه بررسی کارت با استفاده از slug
				const reviewCardVideos = response.filter(
					(video) => video.slug === "review-card-screen"
				);
				setTutorialVideos(reviewCardVideos);

				console.log("Review card videos:", reviewCardVideos);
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
				await postData(`videos/video-is-viewed/review-card-screen/`, {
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

	// Decode data from URL params and handle edited card (if any)
	useEffect(() => {
		try {
			if (encodedStageData) {
				const decodedJson = decodeURIComponent(atob(encodedStageData));
				const decodedStageData = JSON.parse(decodedJson);

				// بررسی وجود ایندکس ذخیره شده
				const savedIndex = localStorage.getItem("lastCardIndex");
				const savedIndexNumber =
					savedIndex !== null ? parseInt(savedIndex) : 0;

				// بررسی کارت ویرایش شده
				const currentCardId =
					decodedStageData.cards[savedIndexNumber]?.card.id;
				const editedCardData = localStorage.getItem(
					`editedCard_${currentCardId}`
				);

				if (editedCardData) {
					const editedCard = JSON.parse(editedCardData);
					decodedStageData.cards[savedIndexNumber].card = editedCard;
					localStorage.removeItem(`editedCard_${currentCardId}`);
				}

				setStageData(decodedStageData);

				if (savedIndex !== null) {
					setCurrentCardIndex(savedIndexNumber);
					localStorage.removeItem("lastCardIndex");
				}

				// دریافت ویدیوی آموزشی پس از بارگذاری داده‌ها
				fetchTutorialVideo();
				fetchAllTutorialVideos(); // اضافه کردن این خط
			}
		} catch (error) {
			console.error("Error parsing stage data:", error);
			navigate("/");
		}
	}, [encodedStageData, navigate]); // حذف currentCardIndex از dependencies

	const currentCard = stageData?.cards[currentCardIndex];
	console.log(currentCard);

	// Toggle menu (3 dots)
	const toggleMenu = () => {
		setIsMenuOpen(!isMenuOpen);
	};

	// Flip card
	const handleCardFlip = () => {
		setIsFlipped(!isFlipped);
	};

	// Strips HTML tags to plain text
	const stripHtml = (html) => {
		const doc = new DOMParser().parseFromString(html, "text/html");
		return doc.body.textContent || "";
	};

	// Approve/disapprove card (move to next stage, or reset, etc.)
	const submitReview = async (action) => {
		try {
			setIsLoading(true);
			setLoadingAction(action); // مشخص می‌کنیم کدام دکمه در حال لودینگ است

			let requestBody;

			if (action === "approve") {
				requestBody = {
					lightner_box_card_id: currentCard.id,
					action: "stage",
					stage: stageData.stageNumber + 1,
				};
			} else {
				requestBody = {
					lightner_box_card_id: currentCard.id,
					action: action,
				};
			}

			const response = await postData(
				`leitner/lightner-boxes/${stageData.stageId}/reviews/`,
				requestBody
			);

			console.log("API Response:", response);

			if (
				response &&
				(response.detail === "Card stage updated successfully." ||
					response.detail === "Card updated successfully.")
			) {
				// Move to next card
				if (currentCardIndex < stageData.cards.length - 1) {
					setCurrentCardIndex((prev) => prev + 1);
					setIsFlipped(false);
				} else {
					// If it was the last card, go back
					navigate(-1);
				}
			} else {
				console.log("Unexpected response:", response);
			}
		} catch (error) {
			console.error("Error submitting review:", error);
		} finally {
			setIsLoading(false);
			setLoadingAction(null);
		}
	};

	useEffect(() => {
		console.log("Current card index changed to:", currentCardIndex);
	}, [currentCardIndex]);

	// Fetch stages from the backend
	async function fetchStages() {
		if (!stageData) return;
		try {
			const response = await getData(
				`leitner/lightner-boxes/${stageData.stageId}/`
			);
			console.log(response.stage_intervals);
			setStages(response.stage_intervals || []);
		} catch (error) {
			console.error("Failed to fetch Lightner box stages:", error);
		}
	}

	// Fetch all decks (to transfer a card to another deck)
	async function fetchDecks() {
		try {
			const decks = await getData("leitner/decks/");
			setDecks(decks);
		} catch (error) {
			console.error("Failed to fetch decks ");
		}
	}

	// Move card to a specific stage
	const handleGoToStage = async (selectedStage) => {
		try {
			const requestBody = {
				lightner_box_card_id: currentCard.id,
				action: "stage",
				stage: selectedStage,
			};

			const response = await postData(
				`leitner/lightner-boxes/${stageData.stageId}/reviews/`,
				requestBody
			);

			if (response.detail) {
				// Move to next card
				if (currentCardIndex < stageData.cards.length - 1) {
					setCurrentCardIndex((prev) => prev + 1);
					setIsFlipped(false);
				} else {
					navigate(-1);
				}
			}
		} catch (error) {
			console.error("Error updating stage:", error);
		} finally {
			setIsModalOpen(false);
		}
	};

	// Check if user is admin
	const checkAdminStatus = async () => {
		try {
			const response = await getData("users/is-admin/");
			setIsAdmin(response.is_admin);
		} catch (error) {
			console.error("Error checking admin status:", error);
			setIsAdmin(false);
		}
	};

	// Delete current card (admin only)
	const handleDeleteCard = async () => {
		if (!currentCard || !isAdmin) return;

		if (window.confirm("آیا از حذف این کارت اطمینان دارید؟")) {
			try {
				const response = await deleteData(
					`leitner/cards/${currentCard.card.id}/`
				);

				console.log(response);

				if (response.status === 204 || response.status === 200) {
					// Move to next card or go back if last card
					if (currentCardIndex < stageData.cards.length - 1) {
						setCurrentCardIndex((prev) => prev + 1);
					} else {
						navigate(-1);
					}
				}
			} catch (error) {
				console.error("Error deleting card:", error);
				alert("خطا در حذف کارت");
			}
		}
	};

	// Returns highest stage number
	const getHighestStage = () => {
		if (!stages || stages.length === 0) return null;
		return Math.max(...stages.map((stage) => stage.stage));
	};

	// User claims mastery (move card to highest stage)
	const handleTrophyClick = () => {
		setShowMasteryConfirm(true);
	};

	const handleMasteryConfirm = async () => {
		try {
			const highestStage = getHighestStage();
			if (!highestStage) {
				console.error("No stages available");
				return;
			}

			const requestBody = {
				lightner_box_card_id: currentCard.id,
				action: "stage",
				stage: highestStage,
			};

			const response = await postData(
				`leitner/lightner-boxes/${stageData.stageId}/reviews/`,
				requestBody
			);

			if (response.detail) {
				// Move to next card
				if (currentCardIndex < stageData.cards.length - 1) {
					setCurrentCardIndex((prev) => prev + 1);
					setIsFlipped(false);
				} else {
					navigate(-1);
				}
			}
		} catch (error) {
			console.error("Error updating card stage:", error);
			alert("خطا در بروزرسانی مرحله کارت");
		} finally {
			setShowMasteryConfirm(false);
		}
	};

	// Go to previous card
	const handlePreviousCard = () => {
		if (currentCardIndex > 0) {
			setCurrentCardIndex((prev) => prev - 1);
			setIsFlipped(false);
		} else {
			alert("این اولین کارت است");
		}
	};

	// Change the display order (front-back or back-front)
	const handleDisplayOrderChange = () => {
		setIsReversed((prev) => !prev);
		setIsFlipped(false);
		setIsMenuOpen(false);
	};

	// Transfer card to another deck
	const handleTransferCard = async () => {
		if (!selectedDeck) return;

		try {
			const formData = new FormData();
			formData.append("deckId", selectedDeck.toString());
			formData.append("deck", selectedDeck.toString());
			formData.append("front_grammar", currentCard.card.front_grammar);
			formData.append("back_grammar", currentCard.card.back_grammar);

			if (currentCard.card.front_photo)
				formData.append("front_photo", currentCard.card.front_photo);
			if (currentCard.card.front_voice)
				formData.append("front_voice", currentCard.card.front_voice);
			if (currentCard.card.front_video)
				formData.append("front_video", currentCard.card.front_video);

			if (currentCard.card.back_photo)
				formData.append("back_photo", currentCard.card.back_photo);
			if (currentCard.card.back_voice)
				formData.append("back_voice", currentCard.card.back_voice);
			if (currentCard.card.back_video)
				formData.append("back_video", currentCard.card.back_video);

			console.log(formData);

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

				if (currentCardIndex < stageData.cards.length - 1) {
					setCurrentCardIndex((prev) => prev + 1);
				} else {
					navigate(-1);
				}
			}
		} catch (error) {
			console.error("Error transferring card:", error);
			alert("خطا در انتقال کارت");
		}
	};

	const convertToHttps = (url) => {
		if (!url) return url;
		if (url.startsWith("http://")) {
			return url.replace("http://", "https://");
		}
		if (url.startsWith("/cards/")) {
			return `https://api.flashcardleitner.com${url}`;
		}
		return url;
	};

	const getDisplayStageName = (stageNumber) => {
		switch (stageNumber) {
			case 1:
				return "Storage :برو به مرحله";
			case 2:
				return "Free :برو به مرحله";
			default:
				return `برو به مرحله: ${stageNumber - 2}`;
		}
	};

	// On mount, check if user is admin and fetch decks
	useEffect(() => {
		checkAdminStatus();
		fetchDecks();
	}, []);

	// Fetch stages whenever stageData is ready
	useEffect(() => {
		if (stageData) {
			fetchStages();
		}
	}, [stageData]);

	return (
		<div className="flex flex-col h-screen bg-gray-100">
			{/* Header */}
			<div className="bg-white shadow px-4 py-2">
				<div className="flex items-center justify-between">
					{/* Left Section (buttons) */}
					<div className="flex items-center">
						<div className="relative">
							<button className="p-2" onClick={toggleMenu}>
								<BiDotsVerticalRounded className="text-xl text-gray-800" />
							</button>
							{/* Menu Dropdown */}
							{isMenuOpen && (
								<div className="absolute left-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10">
									<button
										className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-right"
										onClick={handleDisplayOrderChange}
									>
										تغییر ترتیب نمایش{" "}
										{isReversed
											? "(پشت به رو)"
											: "(رو به پشت)"}
									</button>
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
												currentCardIndex.toString()
											);
											navigate(
												`/edit-card/${currentCard?.card?.id}`
											);
										}}
									>
										ویرایش کلمه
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
								currentCardIndex === 0
									? "text-gray-400 cursor-not-allowed"
									: "text-gray-600 hover:text-gray-800"
							}`}
							onClick={handlePreviousCard}
							disabled={currentCardIndex === 0}
						>
							<BiArrowFromLeft className="text-xl" />
						</button>

						{isAdmin && (
							<button
								className="p-2 text-red-500 hover:text-red-700 transition-colors"
								onClick={handleDeleteCard}
							>
								<BiTrash className="text-xl" />
							</button>
						)}

						{/* دکمه نمایش ویدیوی آموزشی */}
						<TutorialButton onClick={handleShowTutorialVideo} />
					</div>

					{/* Title */}
					<div className="flex items-center">
						<h1 className="text-xl mr-4 text-gray-800">
							بررسی کارت
						</h1>
					</div>
				</div>
			</div>

			{/* Main Card */}
			<div className="flex-1 flex items-center justify-center p-4 bg-gray-100">
				<div
					className="w-full max-w-5xl bg-white rounded-xl shadow-lg overflow-hidden"
					onClick={handleCardFlip}
				>
					<div className="relative w-full h-full p-6 md:p-8 flex flex-col items-center justify-between cursor-pointer">
						{currentCard && (
							<>
								{/* Top Section - Text Content with improved styling */}
								<div className="w-full text-center mb-6">
									<div
										className="text-2xl md:text-3xl text-gray-700 leading-relaxed"
										dangerouslySetInnerHTML={{
											__html: isFlipped
												? isReversed
													? currentCard.card
															.front_grammar
													: currentCard.card
															.back_grammar
												: isReversed
												? currentCard.card.back_grammar
												: currentCard.card
														.front_grammar,
										}}
									/>
								</div>

								{/* Middle Section - Image (unchanged) */}
								<div className="flex-grow flex items-center justify-center w-full my-4">
									{isFlipped
										? isReversed
											? currentCard.card.front_photo && (
													<div className="w-full flex justify-center">
														<img
															src={convertToHttps(
																currentCard.card
																	.front_photo
															)}
															alt="Card"
															className="max-h-64 md:max-h-96 object-contain rounded-lg"
														/>
													</div>
											  )
											: currentCard.card.back_photo && (
													<div className="w-full flex justify-center">
														<img
															src={convertToHttps(
																currentCard.card
																	.back_photo
															)}
															alt="Card"
															className="max-h-64 md:max-h-96 object-contain rounded-lg"
														/>
													</div>
											  )
										: isReversed
										? currentCard.card.back_photo && (
												<div className="w-full flex justify-center">
													<img
														src={convertToHttps(
															currentCard.card
																.back_photo
														)}
														alt="Card"
														className="max-h-64 md:max-h-96 object-contain rounded-lg"
													/>
												</div>
										  )
										: currentCard.card.front_photo && (
												<div className="w-full flex justify-center">
													<img
														src={convertToHttps(
															currentCard.card
																.front_photo
														)}
														alt="Card"
														className="max-h-64 md:max-h-96 object-contain rounded-lg"
													/>
												</div>
										  )}
								</div>

								{/* Bottom Section - Audio Player (unchanged) */}
								<div className="w-full mt-6">
									<div className="flex justify-center">
										{isFlipped
											? isReversed
												? currentCard.card
														.front_voice && (
														<div className="audio-player-container">
															<AudioPlayer
																audioUrl={convertToHttps(
																	currentCard
																		.card
																		.front_voice
																)}
															/>
														</div>
												  )
												: currentCard.card
														.back_voice && (
														<div className="audio-player-container">
															<AudioPlayer
																audioUrl={convertToHttps(
																	currentCard
																		.card
																		.back_voice
																)}
															/>
														</div>
												  )
											: isReversed
											? currentCard.card.back_voice && (
													<div className="audio-player-container">
														<AudioPlayer
															audioUrl={convertToHttps(
																currentCard.card
																	.back_voice
															)}
														/>
													</div>
											  )
											: currentCard.card.front_voice && (
													<div className="audio-player-container">
														<AudioPlayer
															audioUrl={convertToHttps(
																currentCard.card
																	.front_voice
															)}
														/>
													</div>
											  )}
									</div>
								</div>

								{/* Card Flip Indicator (unchanged) */}
								<div className="absolute bottom-2 right-2 text-gray-400 text-sm">
									برای مشاهده {isFlipped ? "روی" : "پشت"} کارت
									کلیک کنید
								</div>
							</>
						)}
					</div>
				</div>
			</div>

			{/* Bottom Navigation */}
			<div className="bg-gray-200 p-4">
				<div className="flex justify-around max-w-md mx-auto">
					<button
						className="bg-red-500 text-white px-8 py-2 rounded-full hover:bg-red-600 transition-colors"
						onClick={() => submitReview("disapprove")}
						disabled={isLoading}
					>
						{isLoading && loadingAction === "disapprove" ? (
							<div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
						) : (
							<BiX className="text-2xl" />
						)}
					</button>
					<button
						className="bg-blue-900 text-white px-8 py-2 rounded-full hover:bg-blue-800 transition-colors"
						onClick={() => setIsModalOpen(true)}
						disabled={isLoading}
					>
						برو به
					</button>
					<button
						className="bg-green-500 text-white px-8 py-2 rounded-full hover:bg-green-600 transition-colors"
						onClick={() => submitReview("approve")}
						disabled={isLoading}
					>
						{isLoading && loadingAction === "approve" ? (
							<div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
						) : (
							<BiCheck className="text-2xl" />
						)}
					</button>
				</div>
			</div>

			{/* Custom Modal (Select Stage) */}
			{isModalOpen && (
				<div className="fixed inset-0 z-50 overflow-auto bg-black bg-opacity-50 flex items-center justify-center">
					<div className="relative bg-white text-gray-800 rounded-lg w-11/12 max-w-md mx-auto p-6">
						{/* Close button */}
						<button
							onClick={() => setIsModalOpen(false)}
							className="absolute top-4 left-4 text-gray-400 hover:text-gray-600 transition-colors"
						>
							<BiX className="text-2xl" />
						</button>

						{/* Modal Header */}
						<h2 className="text-2xl font-bold mb-6 text-center">
							انتخاب استیج
						</h2>

						{/* Stages List */}
						<div className="space-y-3 max-h-[60vh] overflow-y-auto">
							{stages.map((stage) => (
								<button
									key={stage.stage}
									onClick={() => {
										handleGoToStage(stage.stage);
										setIsModalOpen(false);
									}}
									className="w-full text-right py-3 px-4 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg transition-colors"
								>
									<span>
										{getDisplayStageName(stage.stage)}
									</span>
								</button>
							))}
						</div>

						{/* Close Button at Bottom */}
						<button
							onClick={() => setIsModalOpen(false)}
							className="mt-6 w-full py-2 bg-green-500 text-white hover:bg-green-600 rounded-full transition-colors"
						>
							بستن
						</button>
					</div>
				</div>
			)}

			{/* Confirmation Modal (Trophy) */}
			{showMasteryConfirm && (
				<div className="fixed inset-0 z-50 overflow-auto bg-black bg-opacity-50 flex items-center justify-center">
					<div className="bg-white rounded-lg p-6 max-w-sm mx-4 text-gray-800">
						<h3 className="text-lg font-semibold mb-4 text-right">
							آیا مطمئن هستید به این کلمه مسلط هستید؟
						</h3>
						<div className="flex justify-end space-x-4">
							<button
								className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 transition-colors"
								onClick={() => setShowMasteryConfirm(false)}
							>
								خیر
							</button>
							<button
								className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 transition-colors mr-4"
								onClick={handleMasteryConfirm}
							>
								بله
							</button>
						</div>
					</div>
				</div>
			)}

			{/* Deck Selection Modal (Transfer card) */}
			{showDeckModal && (
				<div className="fixed inset-0 z-50 overflow-auto bg-black bg-opacity-50 flex items-center justify-center">
					<div className="relative bg-white text-gray-800 rounded-lg w-11/12 max-w-md mx-auto p-6">
						<h2 className="text-2xl font-bold mb-6 text-center">
							انتخاب فصل
						</h2>

						<div className="space-y-3 max-h-[60vh] overflow-y-auto">
							{decks.map((deck) => (
								<button
									key={deck.id}
									onClick={() => setSelectedDeck(deck.id)}
									className={`w-full text-right py-3 px-4 rounded-lg transition-colors
                    ${
						selectedDeck === deck.id
							? "bg-blue-500 text-white"
							: "bg-gray-100 text-gray-800 hover:bg-gray-200"
					}`}
								>
									{deck.name}
								</button>
							))}
						</div>

						<div className="mt-6 flex justify-between">
							<button
								onClick={() => {
									setShowDeckModal(false);
									setSelectedDeck(null);
								}}
								className="px-6 py-2 bg-gray-400 text-white rounded-full hover:bg-gray-500 transition-colors"
							>
								بستن
							</button>
							<button
								onClick={handleTransferCard}
								disabled={!selectedDeck}
								className={`px-6 py-2 rounded-full transition-colors
                  ${
						selectedDeck
							? "bg-green-500 text-white hover:bg-green-600"
							: "bg-gray-300 text-gray-500 cursor-not-allowed"
					}`}
							>
								انتقال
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
								`videos/video-is-viewed/review-card-screen/`,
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
		</div>
	);
}

export default ReviewCard;
