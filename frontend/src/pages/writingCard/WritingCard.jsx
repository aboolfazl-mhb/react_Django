import React, {
	useState,
	useEffect,
	useRef,
	useCallback,
	useMemo,
} from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
	BiTrash,
	BiTransfer,
	BiEdit,
	BiCheck,
	BiX,
	BiPlay,
	BiPause,
	BiRewind, // اگر در EnhancedPlayer استفاده شده باشد
	BiFastForward, // اگر در EnhancedPlayer استفاده شده باشد
} from "react-icons/bi";
import {
	MdPause,
	MdPlayArrow,
	MdSpeed,
	MdReplay10,
	MdForward10,
} from "react-icons/md";
import { GiTrophyCup } from "react-icons/gi";
import { IoVolumeMediumOutline } from "react-icons/io5";
import { postData, getData, deleteData } from "../../services/api";

// ==========================================
// 1. Enhanced Audio Player (From ReviewCard)
// ==========================================
const EnhancedAudioPlayer = ({ audioUrl }) => {
	const [isExpanded, setIsExpanded] = useState(false);
	const [isPlaying, setIsPlaying] = useState(false);
	const [currentTime, setCurrentTime] = useState(0);
	const [duration, setDuration] = useState(0);
	const [playbackRate, setPlaybackRate] = useState(1.0);
	const [showSpeedMenu, setShowSpeedMenu] = useState(false);
	const audioRef = useRef(null);

	// لیست سرعت‌ها
	const speedOptions = [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 3.0];

	const waveform = useMemo(
		() => Array.from({ length: 40 }, () => Math.random() * 0.7 + 0.3),
		[]
	);

	// بستن منوی سرعت با کلیک در هر جای صفحه
	useEffect(() => {
		const handleClickOutside = () => {
			if (showSpeedMenu) setShowSpeedMenu(false);
		};

		if (showSpeedMenu) {
			document.addEventListener("click", handleClickOutside);
		}

		return () => {
			document.removeEventListener("click", handleClickOutside);
		};
	}, [showSpeedMenu]);

	useEffect(() => {
		setIsExpanded(false);
		setIsPlaying(false);
		setCurrentTime(0);
		setDuration(0);
		if (audioRef.current) {
			audioRef.current.pause();
			audioRef.current.src = audioUrl || "";
			audioRef.current.load();
		}
	}, [audioUrl]);

	useEffect(() => {
		return () => {
			if (audioRef.current) audioRef.current.pause();
		};
	}, []);

	useEffect(() => {
		if (audioRef.current) {
			audioRef.current.playbackRate = playbackRate;
		}
	}, [playbackRate]);

	const formatTime = (time) => {
		if (isNaN(time)) return "00:00";
		const min = Math.floor(time / 60);
		const sec = Math.floor(time % 60);
		return `${min.toString().padStart(2, "0")}:${sec
			.toString()
			.padStart(2, "0")}`;
	};

	const togglePlay = (e) => {
		e.stopPropagation();
		if (!audioRef.current) return;

		if (isPlaying) {
			audioRef.current.pause();
			setIsPlaying(false);
		} else {
			audioRef.current
				.play()
				.catch((err) => console.error("Play error:", err));
			setIsPlaying(true);
		}
	};

	const handleContainerClick = (e) => {
		e.stopPropagation();
		if (!isExpanded) {
			setIsExpanded(true);
			setTimeout(() => togglePlay(e), 100);
		}
	};

	const skipTime = (seconds) => {
		if (audioRef.current) {
			audioRef.current.currentTime += seconds;
		}
	};

	const handleWaveClick = (e, index) => {
		e.stopPropagation();
		if (duration > 0 && audioRef.current) {
			const newTime = (index / waveform.length) * duration;
			audioRef.current.currentTime = newTime;
		}
	};

	if (!audioUrl) return null;

	return (
		<div
			onClick={handleContainerClick}
			className={`
                relative transition-all duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)]
                ${
					isExpanded
						? "w-full max-w-[350px] bg-indigo-600 rounded-2xl p-4 shadow-xl z-30"
						: "w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center shadow-sm cursor-pointer hover:bg-indigo-100 hover:scale-105 border border-indigo-200"
				}
            `}
		>
			<audio
				ref={audioRef}
				onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
				onLoadedMetadata={(e) => setDuration(e.target.duration)}
				onEnded={() => setIsPlaying(false)}
				className="hidden"
			/>

			{!isExpanded ? (
				<IoVolumeMediumOutline size={24} />
			) : (
				<div
					className="flex flex-col gap-4 animate-fadeIn"
					onClick={(e) => e.stopPropagation()}
				>
					{/* Top Row */}
					<div className="flex items-center gap-3">
						<button
							onClick={togglePlay}
							className="w-10 h-10 flex-shrink-0 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
						>
							{isPlaying ? (
								<BiPause size={24} />
							) : (
								<BiPlay size={24} />
							)}
						</button>

						<div className="flex-1 h-8 flex items-center gap-[2px] cursor-pointer">
							{waveform.map((barHeight, i) => {
								const progress =
									duration > 0 ? currentTime / duration : 0;
								const isPlayed = i / waveform.length < progress;
								return (
									<div
										key={i}
										onClick={(e) => handleWaveClick(e, i)}
										className={`flex-1 rounded-full transition-all duration-200 ${
											isPlayed
												? "bg-white"
												: "bg-white/30 hover:bg-white/50"
										}`}
										style={{
											height: `${barHeight * 100}%`,
										}}
									/>
								);
							})}
						</div>
					</div>

					{/* Bottom Row */}
					<div className="flex items-center justify-between text-white">
						<span className="text-xs font-mono w-10">
							{formatTime(currentTime)}
						</span>

						{/* Speed Control */}
						<div className="relative">
							<button
								onClick={(e) => {
									e.stopPropagation();
									setShowSpeedMenu(!showSpeedMenu);
								}}
								className="flex items-center gap-1 bg-black/20 px-2 py-1 rounded-lg text-xs hover:bg-black/30 transition-colors"
							>
								<MdSpeed size={14} />
								<span>{playbackRate}x</span>
							</button>

							{showSpeedMenu && (
								<div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 bg-slate-800 text-white rounded-lg shadow-xl border border-slate-600 overflow-hidden flex flex-col z-50 h-40 overflow-y-auto scrollbar-thin scrollbar-thumb-slate-500">
									{speedOptions.map((rate) => (
										<button
											key={rate}
											onClick={(e) => {
												e.stopPropagation();
												setPlaybackRate(rate);
												setShowSpeedMenu(false);
											}}
											className={`px-3 py-2 text-xs hover:bg-white/10 w-full text-center ${
												playbackRate === rate
													? "text-indigo-400 font-bold bg-white/5"
													: ""
											}`}
										>
											{rate}x
										</button>
									))}
								</div>
							)}
						</div>

						{/* Skip Buttons (Updated Icons) */}
						<div className="flex gap-2">
							<button
								onClick={(e) => {
									e.stopPropagation();
									skipTime(-10);
								}}
								className="p-1 hover:bg-white/10 rounded-full"
								title="-10s"
							>
								<MdReplay10 size={24} />
							</button>
							<button
								onClick={(e) => {
									e.stopPropagation();
									skipTime(10);
								}}
								className="p-1 hover:bg-white/10 rounded-full"
								title="+10s"
							>
								<MdForward10 size={24} />
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
};

// --- TextToSpeech Component (Shared) ---
const AmericanBritishTTS = ({
	frontText,
	backText,
	isFlipped,
	isReversed,
	disabled,
}) => {
	const [isAmericanSpeaking, setIsAmericanSpeaking] = useState(false);
	const [isBritishSpeaking, setIsBritishSpeaking] = useState(false);
	const [errorCount, setErrorCount] = useState(0);
	const audioRef = useRef(null);
	const VOICERSS_API_KEY = "4a96db70734d4b3c8feb760c5b9c0be1";

	const getEnglishText = useCallback(() => {
		const extractText = (html) => {
			if (!html) return "";
			const tempDiv = document.createElement("div");
			tempDiv.innerHTML = html;
			return tempDiv.textContent || tempDiv.innerText || "";
		};

		// در حالت نوشتاری معمولاً پشت کارت انگلیسی است
		// اما ما منطق کلی را حفظ می‌کنیم
		const currentSide = isFlipped
			? isReversed
				? "front"
				: "back"
			: isReversed
			? "back"
			: "front";

		const currentText = currentSide === "front" ? frontText : backText;
		const text = extractText(currentText);
		const isEnglish = (text) => /^[a-zA-Z\s.,!?'-]+$/.test(text.trim());

		if (isEnglish(text)) return text;

		const oppositeSide = currentSide === "front" ? "back" : "front";
		const oppositeText = oppositeSide === "front" ? frontText : backText;
		const oppositeExtracted = extractText(oppositeText);

		if (isEnglish(oppositeExtracted)) return oppositeExtracted;

		return null;
	}, [frontText, backText, isFlipped, isReversed]);

	const cleanupAudio = () => {
		window.speechSynthesis.cancel();
		if (audioRef.current) {
			audioRef.current.pause();
			audioRef.current.src = "";
			audioRef.current.removeAttribute("src");
			audioRef.current.load();
		}
		setIsAmericanSpeaking(false);
		setIsBritishSpeaking(false);
	};

	const speakWithWebSpeech = async (text, accent, setIsSpeaking) => {
		if (!("speechSynthesis" in window)) return false;
		try {
			window.speechSynthesis.cancel();
			await new Promise((resolve) => setTimeout(resolve, 50));
			const utterance = new SpeechSynthesisUtterance(text);
			utterance.lang = accent;
			utterance.rate = 0.9;
			const voices = window.speechSynthesis.getVoices();
			const voice = voices.find(
				(v) =>
					v.lang === accent || v.lang.startsWith(accent.split("-")[0])
			);
			if (voice) utterance.voice = voice;

			let hasStarted = false;
			utterance.onstart = () => {
				hasStarted = true;
				setIsSpeaking(true);
			};
			utterance.onend = () => setIsSpeaking(false);
			utterance.onerror = () => {
				setIsSpeaking(false);
				return false;
			};

			window.speechSynthesis.speak(utterance);

			return new Promise((resolve) => {
				setTimeout(() => {
					if (!hasStarted && !window.speechSynthesis.speaking) {
						window.speechSynthesis.cancel();
						resolve(false);
					} else {
						resolve(true);
					}
				}, 500);
			});
		} catch (error) {
			return false;
		}
	};

	const speakWithVoiceRSS = async (text, accent, setIsSpeaking) => {
		try {
			const trimmedText =
				text.length > 100 ? text.substring(0, 100) + "..." : text;
			const lang = accent === "en-US" ? "en-us" : "en-gb";
			const url = `https://api.voicerss.org/?key=${VOICERSS_API_KEY}&hl=${lang}&c=MP3&src=${encodeURIComponent(
				trimmedText
			)}`;
			if (!audioRef.current) audioRef.current = new Audio();
			audioRef.current.src = url;
			audioRef.current.onplay = () => setIsSpeaking(true);
			audioRef.current.onended = () => setIsSpeaking(false);
			audioRef.current.onerror = () => {
				setIsSpeaking(false);
				return false;
			};
			await audioRef.current.play();
			return true;
		} catch (error) {
			return false;
		}
	};

	const speak = useCallback(
		async (accent, setIsSpeaking) => {
			const englishText = getEnglishText();
			if (!englishText) return;

			cleanupAudio();
			let success = await speakWithWebSpeech(
				englishText,
				accent,
				setIsSpeaking
			);
			if (!success)
				success = await speakWithVoiceRSS(
					englishText,
					accent,
					setIsSpeaking
				);

			if (!success) {
				setErrorCount((prev) => prev + 1);
				if (errorCount > 2) console.warn("TTS Failed");
			}
		},
		[getEnglishText]
	);

	useEffect(() => {
		return () => cleanupAudio();
	}, []);
	useEffect(() => {
		if ("speechSynthesis" in window) speechSynthesis.getVoices();
	}, []);

	// Keyboard Shortcuts for TTS
	useEffect(() => {
		const handleTTSKeydown = (e) => {
			if (disabled) return;
			if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")
				return;

			if (e.key.toLowerCase() === "s") {
				speak("en-US", setIsAmericanSpeaking);
			} else if (e.key.toLowerCase() === "k") {
				speak("en-GB", setIsBritishSpeaking);
			}
		};

		window.addEventListener("keydown", handleTTSKeydown);
		return () => window.removeEventListener("keydown", handleTTSKeydown);
	}, [disabled, speak]);

	return (
		<div className="flex items-center gap-3 font-DanaDemiBold">
			<button
				onClick={
					isAmericanSpeaking
						? () => cleanupAudio()
						: (e) => {
								e.stopPropagation();
								speak("en-US", setIsAmericanSpeaking);
						  }
				}
				className={`flex items-center gap-2 px-4 md:px-6 py-2 md:py-2.5 rounded-xl border text-sm md:text-base transition-all shadow-sm active:scale-95 ${
					isAmericanSpeaking
						? "bg-blue-100 text-blue-700 border-blue-300 animate-pulse ring-2 ring-blue-200"
						: "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300"
				}`}
				title="کلید میانبر: S"
			>
				<span className="text-lg md:text-xl">🇺🇸</span>
				<span>US</span>
			</button>
			<button
				onClick={
					isBritishSpeaking
						? () => cleanupAudio()
						: (e) => {
								e.stopPropagation();
								speak("en-GB", setIsBritishSpeaking);
						  }
				}
				className={`flex items-center gap-2 px-4 md:px-6 py-2 md:py-2.5 rounded-xl border text-sm md:text-base transition-all shadow-sm active:scale-95 ${
					isBritishSpeaking
						? "bg-emerald-100 text-emerald-700 border-emerald-300 animate-pulse ring-2 ring-emerald-200"
						: "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300"
				}`}
				title="کلید میانبر: K"
			>
				<span className="text-lg md:text-xl">🇬🇧</span>
				<span>UK</span>
			</button>
		</div>
	);
};

// --- ProgressBar Component ---
const ProgressBar = ({ current, total }) => {
	const progress = total > 0 ? (current / total) * 100 : 0;
	return (
		<div className="w-full mt-2 md:mt-3">
			<div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
				<div
					className="h-full bg-primary-color transition-all duration-500"
					style={{ width: `${progress}%` }}
				></div>
			</div>
			<div className="text-center mt-1">
				<span className="text-[10px] text-slate-400 font-DanaMedium">
					{current} / {total}
				</span>
			</div>
		</div>
	);
};

// --- Main WritingCard Component ---
function WritingCard() {
	const navigate = useNavigate();
	const { encodedData } = useParams();

	const [cards, setCards] = useState([]);
	const [stageData, setStageData] = useState(null);
	const [currentCardIndex, setCurrentCardIndex] = useState(0);
	const [isFlipped, setIsFlipped] = useState(false);
	const [isReversed, setIsReversed] = useState(false);

	const [userInput, setUserInput] = useState("");
	const [stageId, setStageId] = useState(null);
	const [isAdmin, setIsAdmin] = useState(false);

	const [showDeckModal, setShowDeckModal] = useState(false);
	const [showMasteryConfirm, setShowMasteryConfirm] = useState(false);
	const [showStageDialog, setShowStageDialog] = useState(false);
	const [stages, setStages] = useState([]);
	const [decks, setDecks] = useState([]);
	const [selectedDeck, setSelectedDeck] = useState(null);
	const [isLoading, setIsLoading] = useState(true);
	const [loadingAction, setLoadingAction] = useState(null);

	const inputRef = useRef(null);

	useEffect(() => {
		try {
			if (encodedData) {
				const decodedJson = decodeURIComponent(atob(encodedData));
				const decoded = JSON.parse(decodedJson);
				setStageId(decoded.stageId);
				const fetchData = async () => {
					setIsLoading(true);
					try {
						const allReviews = await getData(
							`leitner/lightner-boxes/${decoded.stageId}/reviews/`
						);
						const filteredWords = allReviews.filter(
							(word) => word.stage === decoded.stageNumber
						);
						setCards(filteredWords);
						setStageData({
							cards: filteredWords,
							stageId: decoded.stageId,
							stageNumber: decoded.stageNumber,
						});
						const userInfo = localStorage.getItem("userInfo");
						if (userInfo)
							setIsAdmin(JSON.parse(userInfo).isAdmin || false);
						fetchDecks();
						fetchStages(decoded.stageId);
					} catch (error) {
						console.error(error);
					} finally {
						setIsLoading(false);
					}
				};
				fetchData();
			}
		} catch (error) {
			console.error("Error parsing data:", error);
			navigate("/");
		}
	}, [encodedData, navigate]);

	async function fetchStages(id) {
		try {
			const response = await getData(`leitner/lightner-boxes/${id}/`);
			if (response.stage_intervals)
				setStages(
					response.stage_intervals.sort((a, b) => a.stage - b.stage)
				);
		} catch (e) {}
	}
	async function fetchDecks() {
		try {
			const decks = await getData("leitner/decks/");
			setDecks(decks);
		} catch (e) {}
	}

	const currentCard = cards[currentCardIndex];

	const handleNextCard = () => {
		setUserInput("");
		setIsFlipped(false);
		if (currentCardIndex < cards.length - 1) {
			setCurrentCardIndex((prev) => prev + 1);
		} else {
			navigate(-1);
		}
	};

	const handlePreviousCard = () => {
		if (currentCardIndex > 0) {
			setCurrentCardIndex((prev) => prev - 1);
			setUserInput("");
			setIsFlipped(false);
		}
	};

	// --- Writing Specific Logic ---
	const handleSubmitAnswer = () => {
		if (userInput.trim() !== "") setIsFlipped(true);
	};

	const stripHtml = (html) => {
		if (!html) return "";
		const doc = new DOMParser().parseFromString(html, "text/html");
		return doc.body.textContent || "";
	};

	const calculateAccuracy = () => {
		if (!isFlipped || !currentCard)
			return { accuracy: 0, correctChars: 0, totalChars: 0 };

		const backText = stripHtml(currentCard.card.back_grammar || "").trim();
		const targetWord = backText.toLowerCase();
		const inputLower = userInput.trim().toLowerCase();

		let correctChars = 0;
		const minLength = Math.min(targetWord.length, inputLower.length);
		for (let i = 0; i < minLength; i++) {
			if (targetWord[i] === inputLower[i]) correctChars++;
		}

		const accuracy =
			targetWord.length > 0
				? Math.round((correctChars / targetWord.length) * 100)
				: 0;
		return { accuracy, correctChars, totalChars: targetWord.length };
	};

	useEffect(() => {
		if (!isFlipped && inputRef.current) {
			setTimeout(() => inputRef.current.focus(), 100);
		}
	}, [currentCardIndex, isFlipped]);

	const submitReview = async (action) => {
		try {
			setLoadingAction(action);
			const requestBody =
				action === "approve"
					? {
							lightner_box_card_id: currentCard.id,
							action: "stage",
							stage: (stageData?.stageNumber || 0) + 1,
					  }
					: { lightner_box_card_id: currentCard.id, action: action };
			if (action === "approve") {
				const currentStageIndex = stages.findIndex(
					(s) => s.stage === stageData.stageNumber
				);
				const nextStage =
					currentStageIndex < stages.length - 1
						? stages[currentStageIndex + 1].stage
						: stageData.stageNumber;
				requestBody.stage = nextStage;
			}
			await postData(
				`leitner/lightner-boxes/${stageId}/reviews/`,
				requestBody
			);
			handleNextCard();
		} catch (error) {
			console.error(error);
		} finally {
			setLoadingAction(null);
		}
	};
	const handleEditCard = () => {
		if (currentCard?.card?.id) {
			localStorage.setItem("lastCardIndex", currentCardIndex.toString());
			navigate(`/edit-card/${currentCard.card.id}`);
		}
	};
	const handleDeleteCard = async () => {
		if (window.confirm("حذف شود؟")) {
			await deleteData(`leitner/cards/${currentCard.card.id}/`);
			const newCards = [...cards];
			newCards.splice(currentCardIndex, 1);
			setCards(newCards);
			if (newCards.length === 0) navigate(-1);
			else if (currentCardIndex >= newCards.length)
				setCurrentCardIndex((prev) => prev - 1);
		}
	};
	const handleMasteryConfirm = async () => {
		const highest = Math.max(...stages.map((s) => s.stage));
		await postData(`leitner/lightner-boxes/${stageId}/reviews/`, {
			lightner_box_card_id: currentCard.id,
			action: "stage",
			stage: highest,
		});
		setShowMasteryConfirm(false);
		handleNextCard();
	};
	const handleGoToStage = async (s) => {
		await postData(`leitner/lightner-boxes/${stageId}/reviews/`, {
			lightner_box_card_id: currentCard.id,
			action: "stage",
			stage: s,
		});
		setShowStageDialog(false);
		handleNextCard();
	};
	const handleTransferCard = async () => {
		if (!selectedDeck) return;
		alert("کارت با موفقیت منتقل شد");
		setShowDeckModal(false);
		handleNextCard();
	};
	useEffect(() => {
		const handleKeyDown = (e) => {
			if (e.target.tagName === "INPUT" && !isFlipped) {
				if (e.key === "Enter") handleSubmitAnswer();
				return;
			}
			if (showDeckModal || showMasteryConfirm || showStageDialog) return;
			if (isFlipped) {
				if (e.code === "Space" || e.key === "Enter") {
					e.preventDefault();
					submitReview("approve");
				}
			}
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [
		isFlipped,
		showDeckModal,
		showMasteryConfirm,
		showStageDialog,
		currentCardIndex,
	]);

	const convertToHttps = (url) =>
		url ? url.replace("http://", "https://") : url;
	const getDisplayStageName = (n) =>
		n === 1 ? "Storage" : n === 2 ? "Free" : `مرحله ${n - 2}`;

	if (isLoading || !currentCard)
		return (
			<div className="h-screen flex items-center justify-center font-Dana">
				<div className="w-10 h-10 border-4 border-primary-color border-t-transparent rounded-full animate-spin"></div>
			</div>
		);

	const accuracyData = calculateAccuracy();
	const frontGrammar = stripHtml(currentCard.card.front_grammar || "").trim();
	const backGrammar = stripHtml(currentCard.card.back_grammar || "").trim();
	const trimmedUserInput = userInput.trim();

	const hasMedia = Boolean(
		currentCard.card.front_photo || currentCard.card.front_voice
	);

	return (
		<div className="h-screen bg-slate-50 flex flex-col overflow-hidden font-Dana text-slate-800">
			{/* --- HEADER --- */}
			<header className="flex-none bg-white border-b border-slate-200 px-4 py-3 z-10 shadow-sm">
				<div className="flex flex-col md:flex-row md:relative items-center justify-between gap-3 md:gap-0 mb-2 md:h-12">
					<div className="flex items-center gap-2 z-20 order-1 md:order-1 justify-center w-full md:w-auto">
						<button
							onClick={handleEditCard}
							className="p-2 bg-white text-emerald-600 border border-emerald-200 rounded-lg hover:bg-emerald-50 transition-colors shadow-sm"
						>
							<BiEdit size={18} />
						</button>
						<button
							onClick={() => setShowDeckModal(true)}
							className="p-2 bg-white text-violet-600 border border-violet-200 rounded-lg hover:bg-violet-50 transition-colors shadow-sm"
						>
							<BiTransfer size={18} />
						</button>
						{isAdmin && (
							<button
								onClick={handleDeleteCard}
								className="p-2 bg-white text-rose-500 border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors shadow-sm"
							>
								<BiTrash size={18} />
							</button>
						)}
					</div>
					<div className="order-2 md:order-2 w-full md:w-auto flex justify-center md:absolute md:left-1/2 md:top-1/2 md:transform md:-translate-x-1/2 md:-translate-y-1/2 z-10">
						<AmericanBritishTTS
							frontText={currentCard.card.front_grammar}
							backText={currentCard.card.back_grammar}
							isFlipped={isFlipped}
							isReversed={isReversed}
							disabled={showDeckModal || showMasteryConfirm}
						/>
					</div>
					<div className="hidden md:block z-20 order-3">
						<h1 className="text-base font-DanaDemiBold text-slate-700">
							تمرین املا
						</h1>
					</div>
				</div>
				<ProgressBar
					current={currentCardIndex + 1}
					total={cards.length}
				/>
			</header>

			<main className="flex-1 w-full p-4 flex flex-col items-center justify-center overflow-hidden relative">
				<div className="w-full max-w-[95%] xl:max-w-[1400px] h-full card-perspective relative">
					<div className="w-full h-full bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden flex flex-col md:flex-row">
						{!isFlipped ? (
							// --- FRONT: INPUT MODE ---
							<div className="w-full h-full flex flex-col items-center justify-center p-6 animate-fadeIn">
								<div
									className="text-slate-800 text-2xl md:text-4xl font-Dana mb-8 text-center"
									dir="rtl"
								>
									{frontGrammar}
								</div>

								{currentCard.card.front_photo && (
									<img
										src={convertToHttps(
											currentCard.card.front_photo
										)}
										alt="Visual"
										className="h-48 object-contain mb-6 rounded-lg shadow-sm"
									/>
								)}
								{currentCard.card.front_voice && (
									<div className="mb-6 w-full flex justify-center">
										<EnhancedAudioPlayer
											audioUrl={convertToHttps(
												currentCard.card.front_voice
											)}
										/>
									</div>
								)}

								<div className="w-full max-w-md">
									<input
										ref={inputRef}
										type="text"
										value={userInput}
										onChange={(e) =>
											setUserInput(e.target.value)
										}
										placeholder="کلمه انگلیسی را بنویسید..."
										className="w-full p-4 text-xl text-center border-2 border-slate-200 rounded-xl focus:border-primary-color focus:ring-4 focus:ring-primary-color/10 outline-none transition-all font-Dana"
										dir="ltr"
										autoComplete="off"
									/>
									<button
										onClick={handleSubmitAnswer}
										className="w-full mt-4 bg-primary-color hover:bg-blue-700 text-white font-DanaDemiBold py-3.5 rounded-xl shadow-md transition-all active:scale-95"
									>
										بررسی پاسخ
									</button>
								</div>
							</div>
						) : (
							// --- BACK: RESULT MODE ---
							<div className="w-full h-full flex flex-col items-center justify-center p-6 animate-fadeIn">
								<div className="bg-slate-50 rounded-2xl p-6 w-full max-w-2xl mb-8 border border-slate-100">
									<div className="grid grid-cols-2 gap-8 text-center">
										<div>
											<p className="text-sm text-slate-400 mb-2 font-DanaMedium">
												پاسخ شما
											</p>
											<p className="text-xl md:text-2xl font-DanaBold text-slate-700 dir-ltr">
												{trimmedUserInput}
											</p>
										</div>
										<div>
											<p className="text-sm text-slate-400 mb-2 font-DanaMedium">
												پاسخ صحیح
											</p>
											<p className="text-xl md:text-2xl font-DanaBold text-emerald-600 dir-ltr">
												{backGrammar}
											</p>
										</div>
									</div>
								</div>

								<div className="flex flex-wrap justify-center gap-2 mb-8 dir-ltr">
									{backGrammar
										.split("")
										.map((char, index) => {
											const userChar =
												trimmedUserInput[index] || "";
											const isCorrect =
												userChar.toLowerCase() ===
												char.toLowerCase();
											return (
												<div
													key={index}
													className="flex flex-col items-center gap-1"
												>
													<div
														className={`w-10 h-10 md:w-12 md:h-12 flex items-center justify-center rounded-lg text-lg font-bold border-2 ${
															isCorrect
																? "bg-emerald-50 border-emerald-200 text-emerald-700"
																: "bg-rose-50 border-rose-200 text-rose-700"
														}`}
													>
														{userChar}
													</div>
													{!isCorrect && (
														<span className="text-xs font-bold text-slate-400">
															{char}
														</span>
													)}
												</div>
											);
										})}
								</div>

								<div
									className={`px-6 py-2 rounded-full font-DanaBold text-sm ${
										accuracyData.accuracy === 100
											? "bg-emerald-100 text-emerald-700"
											: accuracyData.accuracy >= 50
											? "bg-amber-100 text-amber-700"
											: "bg-rose-100 text-rose-700"
									}`}
								>
									دقت: {accuracyData.accuracy}٪
								</div>
							</div>
						)}
					</div>
				</div>
			</main>

			{/* --- BOTTOM ACTION BUTTONS --- */}
			{isFlipped && (
				<footer className="flex-none bg-white border-t border-slate-200 p-4 z-10">
					<div className="flex gap-6 max-w-xl mx-auto h-16 items-center justify-between px-4">
						<button
							onClick={() => submitReview("disapprove")}
							disabled={isLoading}
							className="w-16 h-16 flex items-center justify-center bg-rose-50 text-rose-500 rounded-full hover:bg-rose-100 hover:text-rose-600 transition-all active:scale-90 border border-rose-200 shadow-sm"
						>
							{isLoading && loadingAction === "disapprove" ? (
								<div className="w-6 h-6 border-2 border-rose-500 border-t-transparent rounded-full animate-spin"></div>
							) : (
								<BiX size={36} />
							)}
						</button>
						<button
							onClick={() => setShowMasteryConfirm(true)}
							disabled={isLoading}
							className="w-14 h-14 flex items-center justify-center bg-amber-50 text-amber-500 rounded-full hover:bg-amber-100 hover:text-amber-600 transition-all active:scale-90 border border-amber-200 shadow-sm"
						>
							<GiTrophyCup size={26} />
						</button>
						<button
							onClick={() => submitReview("approve")}
							disabled={isLoading}
							className="w-16 h-16 flex items-center justify-center bg-emerald-50 text-emerald-500 rounded-full hover:bg-emerald-100 hover:text-emerald-600 transition-all active:scale-90 border border-emerald-200 shadow-sm"
						>
							{isLoading && loadingAction === "approve" ? (
								<div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
							) : (
								<BiCheck size={36} />
							)}
						</button>
						<button
							onClick={() => setShowStageDialog(true)}
							disabled={isLoading}
							className="flex-1 h-14 bg-primary-color text-white rounded-xl font-DanaDemiBold hover:bg-blue-700 transition-all active:scale-95 shadow-md ml-4"
						>
							برو به
						</button>
					</div>
				</footer>
			)}

			{/* --- MODALS (بدون تغییر) --- */}
			{showStageDialog && (
				<div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 font-Dana">
					<div className="bg-white w-full max-w-md rounded-2xl shadow-2xl animate-slideUp max-h-[80vh] flex flex-col">
						<div className="p-4 border-b border-slate-100 font-DanaDemiBold text-center text-slate-700">
							انتخاب مرحله
						</div>
						<div className="flex-1 overflow-y-auto p-2 space-y-2">
							{stages.map((s) => (
								<button
									key={s.stage}
									onClick={() => handleGoToStage(s.stage)}
									className="w-full p-3 flex justify-between items-center bg-slate-50 hover:bg-primary-color/10 rounded-xl border border-transparent hover:border-primary-color/30 transition-all group"
								>
									<span className="w-8 h-8 bg-primary-color text-white rounded-full flex items-center justify-center text-sm font-DanaMedium group-hover:scale-110 transition-transform">
										{s.stage}
									</span>
									<span className="text-slate-700 font-DanaMedium">
										{getDisplayStageName(s.stage)}
									</span>
								</button>
							))}
						</div>
						<button
							onClick={() => setShowStageDialog(false)}
							className="m-4 p-3 bg-slate-100 text-slate-600 rounded-xl font-DanaDemiBold hover:bg-slate-200 transition-colors"
						>
							بستن
						</button>
					</div>
				</div>
			)}
			{showMasteryConfirm && (
				<div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 font-Dana">
					<div className="bg-white rounded-2xl p-6 w-full max-w-sm text-center shadow-2xl">
						<h3 className="text-lg font-DanaBold text-slate-800 mb-6">
							آیا از تسلط کامل اطمینان دارید؟
						</h3>
						<div className="flex gap-3 font-DanaMedium">
							<button
								onClick={() => setShowMasteryConfirm(false)}
								className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-colors"
							>
								خیر
							</button>
							<button
								onClick={handleMasteryConfirm}
								className="flex-1 py-3 bg-emerald-500 text-white rounded-xl hover:bg-emerald-600 shadow-md transition-colors"
							>
								بله، مسلطم
							</button>
						</div>
					</div>
				</div>
			)}
			{showDeckModal && (
				<div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 font-Dana">
					<div className="bg-white rounded-2xl w-full max-w-md shadow-2xl flex flex-col max-h-[80vh]">
						<div className="p-4 border-b border-slate-100 font-DanaDemiBold text-center text-slate-700">
							انتخاب فصل مقصد
						</div>
						<div className="flex-1 overflow-y-auto p-2 space-y-2">
							{decks.map((d, i) => (
								<button
									key={d.id}
									onClick={() => setSelectedDeck(d.id)}
									className={`w-full p-3 flex items-center gap-3 rounded-xl border transition-all ${
										selectedDeck === d.id
											? "bg-violet-50 border-violet-500"
											: "bg-white border-slate-100 hover:bg-slate-50"
									}`}
								>
									<span
										className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-DanaMedium ${
											selectedDeck === d.id
												? "bg-violet-500 text-white"
												: "bg-slate-200 text-slate-600"
										}`}
									>
										{i + 1}
									</span>
									<span className="text-slate-700 font-DanaMedium">
										{d.name}
									</span>
								</button>
							))}
						</div>
						<div className="p-4 border-t border-slate-100 flex gap-3 font-DanaMedium">
							<button
								onClick={() => setShowDeckModal(false)}
								className="flex-1 py-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-colors"
							>
								لغو
							</button>
							<button
								onClick={handleTransferCard}
								disabled={!selectedDeck}
								className="flex-1 py-3 bg-violet-600 text-white rounded-xl hover:bg-violet-700 shadow-md disabled:opacity-50 disabled:shadow-none transition-all"
							>
								انتقال
							</button>
						</div>
					</div>
				</div>
			)}

			<style jsx>{`
				/* ... استایل‌ها ... */
				.card-perspective {
					perspective: 1500px;
				}
				@keyframes fadeIn {
					from {
						opacity: 0;
						transform: scale(0.98);
					}
					to {
						opacity: 1;
						transform: scale(1);
					}
				}
				.animate-fadeIn {
					animation: fadeIn 0.3s ease-out forwards;
				}
				@keyframes slideUp {
					from {
						transform: translateY(100%);
						opacity: 0;
					}
					to {
						transform: translateY(0);
						opacity: 1;
					}
				}
				.animate-slideUp {
					animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
				}
				::-webkit-scrollbar {
					width: 5px;
				}
				::-webkit-scrollbar-track {
					background: transparent;
				}
				::-webkit-scrollbar-thumb {
					background-color: #cbd5e1;
					border-radius: 10px;
				}
				::-webkit-scrollbar-thumb:hover {
					background-color: #94a3b8;
				}
			`}</style>
		</div>
	);
}

export default WritingCard;
