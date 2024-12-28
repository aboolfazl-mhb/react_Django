import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios"; // Make sure to import axios
import {
	BiArrowBack,
	BiDotsVerticalRounded,
	BiTrash,
	BiArrowFromLeft,
	BiCheck,
	BiX,
} from "react-icons/bi";
import { GiTrophyCup } from "react-icons/gi";
import { postData, getData, deleteData } from "../../services/api";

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

	useEffect(() => {
		try {
			const decodedStageData = JSON.parse(
				decodeURIComponent(encodedStageData)
			);

			// چک کردن وجود کارت ویرایش شده در localStorage
			const currentCardId =
				decodedStageData.cards[currentCardIndex]?.card.id;
			const editedCardData = localStorage.getItem(
				`editedCard_${currentCardId}`
			);

			if (editedCardData) {
				// جایگزینی اطلاعات کارت با نسخه ویرایش شده
				const editedCard = JSON.parse(editedCardData);
				decodedStageData.cards[currentCardIndex].card = editedCard;
				// پاک کردن داده از localStorage
				localStorage.removeItem(`editedCard_${currentCardId}`);
			}

			console.log("Decoded stage data:", decodedStageData);
			setStageData(decodedStageData);
		} catch (error) {
			console.error("Error parsing stage data:", error);
			navigate("/");
		}
	}, [encodedStageData, currentCardIndex, navigate]);

	const currentCard = stageData?.cards[currentCardIndex];
	console.log(currentCard);

	const toggleMenu = () => {
		setIsMenuOpen(!isMenuOpen);
	};

	const handleCardFlip = () => {
		setIsFlipped(!isFlipped);
	};

	const stripHtml = (html) => {
		const doc = new DOMParser().parseFromString(html, "text/html");
		return doc.body.textContent || "";
	};

	const submitReview = async (action) => {
		try {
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

			// اگر پاسخ موفقیت‌آمیز بود (با بررسی detail)
			if (
				response &&
				(response.detail === "Card stage updated successfully." ||
					response.detail === "Card updated successfully.")
			) {
				// حرکت به کارت بعدی
				if (currentCardIndex < stageData.cards.length - 1) {
					setCurrentCardIndex((prev) => {
						console.log("Moving to next card:", prev + 1);
						return prev + 1;
					});
					setIsFlipped(false); // برگرداندن کارت به حالت اول
				} else {
					// اگر آخرین کارت بود
					console.log("No more cards, navigating back");
					navigate(-1);
				}
			} else {
				console.log("Unexpected response:", response);
			}
		} catch (error) {
			console.error("Error submitting review:", error);
		}
	};

	useEffect(() => {
		console.log("Current card index changed to:", currentCardIndex);
	}, [currentCardIndex]);

	async function fetchStages() {
		try {
			// Fetch the Lightner box data for the given deck ID
			const response = await getData(
				`leitner/lightner-boxes/${stageData.stageId}/`
			);

			console.log(response.stage_intervals);

			// Update the state with the fetched stages
			setStages(response.stage_intervals || []);
		} catch (error) {
			console.error("Failed to fetch Lightner box stages:", error);
		}
	}

	async function fetchDecks() {
		try {
			const decks = await getData("leitner/decks/");
			setDecks(decks);
		} catch (error) {
			console.error("Failed to fetch decks ");
		}
	}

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
				// Move to next card after successful stage update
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
			setIsModalOpen(false); // Close modal after action
		}
	};

	const checkAdminStatus = async () => {
		const authToken = localStorage.getItem("authToken");

		if (!authToken) {
			navigate("/");
			return;
		}

		try {
			const response = await getData("users/is-admin/");
			setIsAdmin(response.is_admin);
		} catch (error) {
			console.error("Error checking admin status:", error);
			setIsAdmin(false);
		}
	};

	const handleDeleteCard = async () => {
		if (!currentCard || !isAdmin) return;

		if (window.confirm("آیا از حذف این کارت اطمینان دارید؟")) {
			try {
				const response = await deleteData(
					`leitner/cards/${currentCard.card.id}/`
				);

				console.log(response);

				if (response.status === 204 || response.status === 200) {
					// حذف موفقیت‌آمیز بود
					if (currentCardIndex < stageData.cards.length - 1) {
						// رفتن به کارت بعدی
						setCurrentCardIndex((prev) => prev + 1);
					} else {
						// برگشت به صفحه قبل اگر آخرین کارت بود
						navigate(-1);
					}
				}
			} catch (error) {
				console.error("Error deleting card:", error);
				alert("خطا در حذف کارت");
			}
		}
	};

	const getHighestStage = () => {
		if (!stages || stages.length === 0) return null;
		return Math.max(...stages.map((stage) => stage.stage));
	};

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
				// Move to next card after successful update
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

	const handlePreviousCard = () => {
		if (currentCardIndex > 0) {
			setCurrentCardIndex((prev) => prev - 1);
			setIsFlipped(false); // برگرداندن کارت به حالت اولیه
		} else {
			// اگر در اولین کارت هستیم، می‌توانیم یک پیام نمایش دهیم
			alert("این اولین کارت است");
			// یا از یک toast استفاده کنید
		}
	};

	const handleDisplayOrderChange = () => {
		setIsReversed((prev) => !prev);
		setIsFlipped(false); // برگرداندن کارت به حالت اولیه
		setIsMenuOpen(false); // بستن منو
	};

	const handleTransferCard = async () => {
		if (!selectedDeck) return;

		try {
			const formData = new FormData();

			// اضافه کردن داده‌های کارت به formData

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
				// حرکت به کارت بعدی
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

	useEffect(() => {
		checkAdminStatus();
		fetchDecks();
	}, []);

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
					<div className="flex items-center">
						<div className="relative">
							<button className="p-2" onClick={toggleMenu}>
								<BiDotsVerticalRounded className="text-xl" />
							</button>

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
										onClick={() =>
											navigate(
												`/edit-card/${currentCard.card.id}`
											)
										}
									>
										ویرایش کلمه
									</button>
									{/* <button className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-right">
										تلفظ لحجه امریکایی
									</button>
									<button className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-right">
										تلفظ لحجه بریتانیایی
									</button> */}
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
					</div>
					<div className="flex items-center">
						<h1 className="text-xl mr-4">بررسی کارت</h1>
					</div>
				</div>
			</div>

			{/* Main Card */}
			<div className="flex-1 flex items-center justify-center p-4">
				<div
					className={`w-full max-w-md aspect-[3/4] bg-white rounded-xl shadow-lg cursor-pointer transform transition-transform duration-500 ${
						isFlipped ? "rotate-y-180" : ""
					}`}
					onClick={handleCardFlip}
				>
					<div className="flex items-center justify-center h-full p-6">
						{currentCard && (
							<div
								className={`w-full text-center overflow-auto max-h-full ${
									isFlipped ? "" : ""
								}`}
							>
								<h2
									className="text-3xl break-words overflow-wrap-anywhere"
									dangerouslySetInnerHTML={{
										__html: isFlipped
											? isReversed
												? currentCard.card.front_grammar
												: currentCard.card.back_grammar
											: isReversed
											? currentCard.card.back_grammar
											: currentCard.card.front_grammar,
									}}
								/>
							</div>
						)}
					</div>
				</div>
			</div>

			{/* Bottom Navigation */}
			<div className="bg-gray-200 p-4">
				<div className="flex justify-around max-w-md mx-auto">
					<button
						className="bg-red-500 text-white px-8 py-2 rounded-full"
						onClick={() => submitReview("disapprove")}
					>
						<BiX className="text-2xl" />
					</button>
					<button
						className="bg-blue-900 text-white px-8 py-2 rounded-full"
						onClick={() => setIsModalOpen(true)}
					>
						برو به
					</button>
					<button
						className="bg-green-500 text-white px-8 py-2 rounded-full"
						onClick={() => submitReview("approve")}
					>
						<BiCheck className="text-2xl" />
					</button>
				</div>
			</div>

			{/* Custom Modal */}
			{isModalOpen && (
				<div className="fixed inset-0 z-50 overflow-auto bg-black bg-opacity-50 flex items-center justify-center">
					<div className="relative bg-[#1a2e1a] rounded-lg w-11/12 max-w-md mx-auto p-6">
						{/* Close button */}
						<button
							onClick={() => setIsModalOpen(false)}
							className="absolute top-4 left-4 text-gray-400 hover:text-white"
						>
							<BiX className="text-2xl" />
						</button>

						{/* Modal Header */}
						<h2 className="text-2xl font-bold mb-6 text-white text-center">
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
									className="w-full text-right py-3 px-4 bg-[#2a3a2a] hover:bg-[#3a4a3a] text-white rounded-lg transition-colors"
								>
									<span>برو به مرحله:‌ {stage.stage}</span>
								</button>
							))}
						</div>

						{/* Close Button at Bottom */}
						<button
							onClick={() => setIsModalOpen(false)}
							className="mt-6 w-full py-2 bg-[#90be90] hover:bg-[#80ae80] text-white rounded-full transition-colors"
						>
							بستن
						</button>
					</div>
				</div>
			)}

			{/* Confirmation Modal */}
			{showMasteryConfirm && (
				<div className="fixed inset-0 z-50 overflow-auto bg-black bg-opacity-50 flex items-center justify-center">
					<div className="bg-white rounded-lg p-6 max-w-sm mx-4">
						<h3 className="text-lg font-semibold mb-4 text-right">
							آیا مطمئن هستید به این کلمه مسلط هستید؟
						</h3>
						<div className="flex justify-end space-x-4">
							<button
								className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
								onClick={() => setShowMasteryConfirm(false)}
							>
								خیر
							</button>
							<button
								className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 mr-4"
								onClick={handleMasteryConfirm}
							>
								بله
							</button>
						</div>
					</div>
				</div>
			)}

			{/* show decks */}
			{showDeckModal && (
				<div className="fixed inset-0 z-50 overflow-auto bg-black bg-opacity-50 flex items-center justify-center">
					<div className="relative bg-[#1a2e1a] rounded-lg w-11/12 max-w-md mx-auto p-6">
						<h2 className="text-2xl font-bold mb-6 text-white text-center">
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
									? "bg-[#90be90] text-white"
									: "bg-[#2a3a2a] text-white hover:bg-[#3a4a3a]"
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
								className="px-6 py-2 bg-gray-500 text-white rounded-full hover:bg-gray-600 transition-colors"
							>
								بستن
							</button>
							<button
								onClick={handleTransferCard}
								disabled={!selectedDeck}
								className={`px-6 py-2 rounded-full transition-colors
                        ${
							selectedDeck
								? "bg-[#90be90] text-white hover:bg-[#80ae80]"
								: "bg-gray-400 text-gray-200 cursor-not-allowed"
						}`}
							>
								انتقال
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}

export default ReviewCard;
