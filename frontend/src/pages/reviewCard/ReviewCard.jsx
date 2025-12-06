import React, {
	useState,
	useEffect,
	useRef,
	useCallback,
	useMemo,
} from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import {
	BiTrash,
	BiCheck,
	BiX,
	BiChevronLeft,
	BiRefresh,
	BiTransfer,
	BiEdit,
	BiChevronRight,
	BiCheckDouble,
	BiPlay,
	BiPause,
	BiRewind,
	BiFastForward,
	BiZoomIn,
	BiZoomOut,
	BiErrorCircle,
	BiChevronDown,
	BiFolder,
	BiLayer,
} from "react-icons/bi";
import {
	MdOutlineAddAPhoto,
	MdMic,
	MdStop,
	MdDelete,
	MdClose,
	MdSpeed,
	MdPause,
	MdPlayArrow,
	MdReplay10, // جایگزین BiRewind
	MdForward10, // جایگزین BiFastForward
} from "react-icons/md";
import { GiTrophyCup } from "react-icons/gi";
import { IoVolumeMediumOutline } from "react-icons/io5";
import { postData, getData, deleteData } from "../../services/api"; // patchData اگر استفاده نمی‌شود حذف کنید

// ==========================================
// 1. Enhanced Audio Player (Updated Speed & Icons)
// ==========================================
const EnhancedAudioPlayer = ({ audioUrl }) => {
	const [isExpanded, setIsExpanded] = useState(false);
	const [isPlaying, setIsPlaying] = useState(false);
	const [currentTime, setCurrentTime] = useState(0);
	const [duration, setDuration] = useState(0);
	const [playbackRate, setPlaybackRate] = useState(1.0);
	const [showSpeedMenu, setShowSpeedMenu] = useState(false);
	const audioRef = useRef(null);

	// لیست سرعت‌های جدید طبق درخواست شما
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
		e.stopPropagation(); // جلوگیری از بسته شدن کارت هنگام کلیک روی دکمه پلی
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
					{/* e.stopPropagation در اینجا مهم است تا کلیک داخل پلیر باعث بسته شدن منوی سرعت نشود */}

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
									e.stopPropagation(); // جلوگیری از بسته شدن با کلیک روی دکمه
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

// ==========================================
// 2. Enhanced Image Viewer (With Zoom & Pan)
// ==========================================
const EnhancedImageViewer = ({ imageUrl, altText, flipImage }) => {
	const [isLoading, setIsLoading] = useState(true);
	const [hasError, setHasError] = useState(false);
	const [showPreview, setShowPreview] = useState(false);

	// Zoom State
	const [scale, setScale] = useState(1);
	const [position, setPosition] = useState({ x: 0, y: 0 });
	const [isDragging, setIsDragging] = useState(false);
	const dragStart = useRef({ x: 0, y: 0 });

	useEffect(() => {
		setIsLoading(true);
		setHasError(false);
	}, [imageUrl]);

	// Pan Logic
	const handleMouseDown = (e) => {
		if (scale > 1) {
			setIsDragging(true);
			dragStart.current = {
				x: e.clientX - position.x,
				y: e.clientY - position.y,
			};
		}
	};

	const handleMouseMove = (e) => {
		if (isDragging) {
			e.preventDefault();
			setPosition({
				x: e.clientX - dragStart.current.x,
				y: e.clientY - dragStart.current.y,
			});
		}
	};

	const handleMouseUp = () => {
		setIsDragging(false);
	};

	// Zoom Logic
	const zoomIn = () => setScale((prev) => Math.min(prev + 0.5, 4));
	const zoomOut = () => {
		setScale((prev) => {
			const newScale = Math.max(prev - 0.5, 1);
			if (newScale === 1) setPosition({ x: 0, y: 0 }); // Reset pos if zoomed out
			return newScale;
		});
	};

	if (!imageUrl) return null;

	return (
		<>
			{/* Thumbnail */}
			<div
				className="relative w-full h-full flex items-center justify-center cursor-zoom-in group rounded-xl overflow-hidden bg-slate-50 border border-slate-100"
				onClick={(e) => {
					e.stopPropagation();
					setShowPreview(true);
				}}
			>
				{isLoading && (
					<div className="absolute inset-0 flex items-center justify-center">
						<div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
					</div>
				)}

				{hasError ? (
					<div className="flex flex-col items-center text-slate-400 gap-2">
						<BiErrorCircle size={32} />
						<span className="text-xs">خطا در بارگذاری</span>
					</div>
				) : (
					<img
						src={imageUrl}
						alt={altText}
						onLoad={() => setIsLoading(false)}
						onError={() => {
							setIsLoading(false);
							setHasError(true);
						}}
						className={`max-w-full max-h-full object-contain transition-transform duration-300 ${
							flipImage ? "-scale-x-100" : ""
						} ${isLoading ? "opacity-0" : "opacity-100"}`}
					/>
				)}

				<div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-300" />
			</div>

			{/* Full Screen Modal */}
			{showPreview && (
				<div
					className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center overflow-hidden"
					onClick={() => setShowPreview(false)} // Close on background click
					onMouseMove={handleMouseMove}
					onMouseUp={handleMouseUp}
					onMouseLeave={handleMouseUp}
				>
					{/* Toolbar */}
					<div
						className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-50 bg-gradient-to-b from-black/60 to-transparent"
						onClick={(e) => e.stopPropagation()}
					>
						<button
							onClick={() => setShowPreview(false)}
							className="p-2 bg-white/10 rounded-full text-white hover:bg-white/20 transition-colors"
						>
							<MdClose size={24} />
						</button>
						<div className="flex gap-3">
							<button
								onClick={zoomOut}
								className="p-2 bg-white/10 rounded-full text-white hover:bg-white/20"
							>
								<BiZoomOut size={24} />
							</button>
							<button
								onClick={zoomIn}
								className="p-2 bg-white/10 rounded-full text-white hover:bg-white/20"
							>
								<BiZoomIn size={24} />
							</button>
						</div>
					</div>

					{/* Image Container */}
					<div
						className="w-full h-full flex items-center justify-center p-4"
						onClick={(e) => e.stopPropagation()} // Prevent close when clicking image area (unless handled elsewhere)
					>
						<img
							src={imageUrl}
							alt="Full View"
							onMouseDown={handleMouseDown}
							draggable={false}
							style={{
								transform: `scale(${scale}) translate(${
									position.x / scale
								}px, ${position.y / scale}px) ${
									flipImage ? "scaleX(-1)" : ""
								}`,
								cursor:
									scale > 1
										? isDragging
											? "grabbing"
											: "grab"
										: "default",
								transition: isDragging
									? "none"
									: "transform 0.2s ease-out",
							}}
							className="max-w-full max-h-full object-contain select-none"
						/>
					</div>
				</div>
			)}
		</>
	);
};

// ==========================================
// 3. Audio Recorder (For Edit Modal)
// ==========================================
const AudioRecorder = ({ onAudioRecorded, side, initialAudio }) => {
	// ... (همان کد قبلی با قابلیت Cleanup)
	const [isRecording, setIsRecording] = useState(false);
	const [isPlaying, setIsPlaying] = useState(false);
	const [audioBlob, setAudioBlob] = useState(null);
	const [existingAudio, setExistingAudio] = useState(initialAudio);
	const mediaRecorder = useRef(null);
	const audioPlayer = useRef(new Audio());
	const chunksRef = useRef([]);

	useEffect(() => {
		return () => {
			if (audioPlayer.current) {
				audioPlayer.current.pause();
				audioPlayer.current.currentTime = 0;
			}
		};
	}, []);

	useEffect(() => {
		setExistingAudio(initialAudio);
		setAudioBlob(null);
	}, [initialAudio]);

	const startRecording = async () => {
		try {
			const stream = await navigator.mediaDevices.getUserMedia({
				audio: true,
			});
			mediaRecorder.current = new MediaRecorder(stream);
			chunksRef.current = [];
			mediaRecorder.current.ondataavailable = (e) =>
				chunksRef.current.push(e.data);
			mediaRecorder.current.onstop = () => {
				const blob = new Blob(chunksRef.current, { type: "audio/wav" });
				setAudioBlob(blob);
				setExistingAudio(null);
				onAudioRecorded(blob, side);
			};
			mediaRecorder.current.start();
			setIsRecording(true);
		} catch (err) {
			alert("دسترسی به میکروفون امکان‌پذیر نیست.");
		}
	};

	const stopRecording = () => {
		if (mediaRecorder.current && isRecording) {
			mediaRecorder.current.stop();
			setIsRecording(false);
			mediaRecorder.current.stream
				.getTracks()
				.forEach((track) => track.stop());
		}
	};

	const playAudio = () => {
		const src = audioBlob ? URL.createObjectURL(audioBlob) : existingAudio;
		if (src) {
			const secureSrc =
				typeof src === "string"
					? src.replace("http://", "https://")
					: src;
			audioPlayer.current.src = secureSrc;
			audioPlayer.current.play();
			setIsPlaying(true);
			audioPlayer.current.onended = () => setIsPlaying(false);
		}
	};

	const stopAudio = () => {
		audioPlayer.current.pause();
		audioPlayer.current.currentTime = 0;
		setIsPlaying(false);
	};

	const deleteAudio = () => {
		setAudioBlob(null);
		setExistingAudio(null);
		onAudioRecorded("DELETE", side);
	};

	const hasAudio = audioBlob || existingAudio;

	return (
		<div className="flex items-center gap-2 bg-gray-100 p-2 rounded-lg">
			{!hasAudio ? (
				<button
					onClick={isRecording ? stopRecording : startRecording}
					className={`p-2 rounded-full ${
						isRecording ? "bg-red-500" : "bg-blue-500"
					} text-white`}
				>
					{isRecording ? <MdStop size={20} /> : <MdMic size={20} />}
				</button>
			) : (
				<div className="flex items-center gap-2">
					<button
						onClick={isPlaying ? stopAudio : playAudio}
						className="p-2 rounded-full bg-blue-500 text-white"
					>
						{isPlaying ? (
							<MdPause size={20} />
						) : (
							<MdPlayArrow size={20} />
						)}
					</button>
					<button
						onClick={deleteAudio}
						className="p-2 rounded-full bg-red-500 text-white"
					>
						<MdDelete size={20} />
					</button>
				</div>
			)}
			<span className="text-xs text-gray-600">
				{isRecording
					? "در حال ضبط..."
					: hasAudio
					? "فایل صوتی"
					: "ضبط صدا"}
			</span>
		</div>
	);
};

// --- ImageUploader Component (For Edit Modal) ---
const ImageUploader = ({ onImageSelected, side, initialImage }) => {
	const [selectedImage, setSelectedImage] = useState(null);
	const [previewUrl, setPreviewUrl] = useState(initialImage);
	const fileInputRef = useRef(null);
	const dropAreaRef = useRef(null);

	useEffect(() => {
		if (initialImage)
			setPreviewUrl(initialImage.replace("http://", "https://"));
		else setPreviewUrl(null);
		setSelectedImage(null);
	}, [initialImage]);

	const processImageFile = (file) => {
		if (!file.type.startsWith("image/"))
			return alert("فایل تصویری انتخاب کنید");
		setSelectedImage(file);
		onImageSelected(file, side);
		const reader = new FileReader();
		reader.onloadend = () => setPreviewUrl(reader.result);
		reader.readAsDataURL(file);
	};

	const handleImageSelect = (e) => {
		if (e.target.files[0]) processImageFile(e.target.files[0]);
	};

	const handleDelete = () => {
		setSelectedImage(null);
		setPreviewUrl(null);
		onImageSelected("DELETE", side);
		if (fileInputRef.current) fileInputRef.current.value = "";
	};

	// Drag & Drop Handlers
	const handleDragOver = (e) => {
		e.preventDefault();
		e.stopPropagation();
		if (dropAreaRef.current)
			dropAreaRef.current.classList.add("bg-blue-100", "border-blue-500");
	};
	const handleDragLeave = (e) => {
		e.preventDefault();
		e.stopPropagation();
		if (dropAreaRef.current)
			dropAreaRef.current.classList.remove(
				"bg-blue-100",
				"border-blue-500"
			);
	};
	const handleDrop = (e) => {
		e.preventDefault();
		e.stopPropagation();
		if (dropAreaRef.current)
			dropAreaRef.current.classList.remove(
				"bg-blue-100",
				"border-blue-500"
			);
		if (e.dataTransfer.files && e.dataTransfer.files.length > 0)
			processImageFile(e.dataTransfer.files[0]);
	};

	// Paste Handler
	useEffect(() => {
		const handlePaste = (e) => {
			if (!selectedImage && !previewUrl) {
				const items = e.clipboardData?.items;
				if (items) {
					for (let i = 0; i < items.length; i++) {
						if (items[i].type.indexOf("image") !== -1) {
							processImageFile(items[i].getAsFile());
							break;
						}
					}
				}
			}
		};
		document.addEventListener("paste", handlePaste);
		return () => document.removeEventListener("paste", handlePaste);
	}, [selectedImage, previewUrl]);

	return (
		<div className="w-auto">
			{!previewUrl ? (
				<div
					ref={dropAreaRef}
					onClick={() => fileInputRef.current.click()}
					onDragOver={handleDragOver}
					onDragLeave={handleDragLeave}
					onDrop={handleDrop}
					className="flex items-center gap-2 bg-gray-100 p-2 rounded-lg border-2 border-dashed border-gray-300 cursor-pointer hover:bg-gray-200 transition-colors"
				>
					<button className="p-2 rounded-full bg-blue-500 text-white pointer-events-none">
						<MdOutlineAddAPhoto size={20} />
					</button>
					<span className="text-xs text-gray-600 pointer-events-none">
						تصویر (کلیک/Paste)
					</span>
					<input
						type="file"
						accept="image/*"
						className="hidden"
						ref={fileInputRef}
						onChange={handleImageSelect}
					/>
				</div>
			) : (
				<div className="relative w-24 h-24 group">
					<img
						src={previewUrl}
						alt="Preview"
						className="w-full h-full object-cover rounded-lg border"
					/>
					<button
						onClick={(e) => {
							e.stopPropagation();
							handleDelete();
						}}
						className="absolute -top-2 -right-2 p-1 rounded-full bg-red-500 text-white shadow-sm hover:bg-red-600"
					>
						<MdDelete size={14} />
					</button>
				</div>
			)}
		</div>
	);
};

// ==========================================
// 4. TTS Component (Web Audio API - Optimized)
// ==========================================
const AmericanBritishTTS = ({
	frontText,
	backText,
	isFlipped,
	isReversed,
	disabled,
}) => {
	const [loadingAccent, setLoadingAccent] = useState(null);
	const [playingAccent, setPlayingAccent] = useState(null);

	const audioContextRef = useRef(null);
	const sourcesRef = useRef([]);
	const audioBufferCache = useRef({});

	// استخراج متن انگلیسی
	const getEnglishText = useCallback(() => {
		const extractText = (html) => {
			if (!html) return "";
			const tempDiv = document.createElement("div");
			tempDiv.innerHTML = html;
			return tempDiv.textContent || tempDiv.innerText || "";
		};

		const currentSide = isFlipped
			? isReversed
				? "front"
				: "back"
			: isReversed
			? "back"
			: "front";

		const currentText = currentSide === "front" ? frontText : backText;
		const text = extractText(currentText);
		const isEnglish = (text) => /[a-zA-Z]/.test(text);

		if (isEnglish(text)) return text.trim();

		const oppositeSide = currentSide === "front" ? "back" : "front";
		const oppositeText = oppositeSide === "front" ? frontText : backText;
		const oppositeExtracted = extractText(oppositeText);

		if (isEnglish(oppositeExtracted)) return oppositeExtracted.trim();
		return null;
	}, [frontText, backText, isFlipped, isReversed]);

	// تقسیم متن
	const createChunks = useCallback((text) => {
		const cleanText = text.replace(/\s+/g, " ").trim();
		const words = cleanText.split(" ");
		if (words.length <= 3) return [cleanText];
		return words
			.map((word) => word.replace(/[.,/#!$%^&*;:{}=\-_`~()?"«»]/g, ""))
			.filter((w) => w.length > 0);
	}, []);

	// دانلود و کش کردن
	const fetchAndDecodeAudio = async (text, type, context) => {
		const cacheKey = `${text}_${type}`;
		if (audioBufferCache.current[cacheKey]) {
			return audioBufferCache.current[cacheKey];
		}
		const url = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(
			text
		)}&type=${type}`;
		try {
			const response = await fetch(url);
			const arrayBuffer = await response.arrayBuffer();
			const audioBuffer = await context.decodeAudioData(arrayBuffer);
			audioBufferCache.current[cacheKey] = audioBuffer;
			return audioBuffer;
		} catch (error) {
			console.error("Audio decode error:", error);
			return null;
		}
	};

	// Pre-load logic
	useEffect(() => {
		const text = getEnglishText();
		if (!text) return;

		const OfflineCtx = window.AudioContext || window.webkitAudioContext;
		const tempCtx = new OfflineCtx();
		const chunks = createChunks(text);
		audioBufferCache.current = {};

		["en-US", "en-GB"].forEach(async (accent) => {
			const type = accent === "en-US" ? "2" : "1";
			await Promise.all(
				chunks.map((chunk) => fetchAndDecodeAudio(chunk, type, tempCtx))
			);
		});
		if (tempCtx.state !== "closed") tempCtx.close();
	}, [getEnglishText, createChunks]);

	// Play Logic
	const playTTS = useCallback(
		async (accent) => {
			const text = getEnglishText();
			if (!text) {
				alert("متن انگلیسی پیدا نشد.");
				return;
			}

			if (audioContextRef.current) {
				await audioContextRef.current.close();
			}
			sourcesRef.current.forEach((source) => {
				try {
					source.stop();
				} catch (e) {}
			});
			sourcesRef.current = [];

			setLoadingAccent(accent);
			setPlayingAccent(accent);

			const AudioCtx = window.AudioContext || window.webkitAudioContext;
			const context = new AudioCtx();
			audioContextRef.current = context;

			const chunks = createChunks(text);
			const type = accent === "en-US" ? "2" : "1";
			const isSequence = chunks.length > 1;

			const buffers = [];
			for (const chunk of chunks) {
				if (context.state === "closed") return;
				const buffer = await fetchAndDecodeAudio(chunk, type, context);
				if (buffer) buffers.push(buffer);
			}

			setLoadingAccent(null);

			let nextStartTime = context.currentTime + 0.1;
			const speed = isSequence ? 1.2 : 1.0;
			const overlap = isSequence ? 0.12 : 0;

			buffers.forEach((buffer, index) => {
				const source = context.createBufferSource();
				source.buffer = buffer;
				source.playbackRate.value = speed;
				source.connect(context.destination);
				source.start(nextStartTime);
				sourcesRef.current.push(source);

				const duration = buffer.duration / speed;
				nextStartTime += duration - overlap;

				if (index === buffers.length - 1) {
					source.onended = () => {
						if (audioContextRef.current === context) {
							setPlayingAccent(null);
						}
					};
				}
			});
		},
		[getEnglishText, createChunks]
	);

	useEffect(() => {
		return () => {
			if (audioContextRef.current) {
				audioContextRef.current.close();
			}
			sourcesRef.current.forEach((source) => {
				try {
					source.stop();
				} catch (e) {}
			});
			audioBufferCache.current = {};
		};
	}, []);

	useEffect(() => {
		const handleKeyDown = (e) => {
			if (disabled) return;
			if (
				e.target.tagName === "INPUT" ||
				e.target.tagName === "TEXTAREA" ||
				e.target.isContentEditable
			)
				return;
			if (e.key.toLowerCase() === "s") playTTS("en-US");
			else if (e.key.toLowerCase() === "k") playTTS("en-GB");
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [disabled, playTTS]);

	const LoadingSpinner = () => (
		<div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin ml-1"></div>
	);

	return (
		<div className="flex items-center gap-3 font-DanaDemiBold">
			<button
				onClick={(e) => {
					e.stopPropagation();
					playTTS("en-US");
				}}
				disabled={
					loadingAccent === "en-US" ||
					(playingAccent && playingAccent !== "en-US")
				}
				className={`flex items-center gap-2 px-4 md:px-5 py-2 rounded-xl border text-sm transition-all shadow-sm active:scale-95 ${
					playingAccent === "en-US"
						? "bg-blue-100 text-blue-700 border-blue-300 ring-2 ring-blue-200"
						: "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
				}`}
			>
				{loadingAccent === "en-US" ? (
					<LoadingSpinner />
				) : (
					<span>🇺🇸</span>
				)}
				<span>US</span>
			</button>

			<button
				onClick={(e) => {
					e.stopPropagation();
					playTTS("en-GB");
				}}
				disabled={
					loadingAccent === "en-GB" ||
					(playingAccent && playingAccent !== "en-GB")
				}
				className={`flex items-center gap-2 px-4 md:px-5 py-2 rounded-xl border text-sm transition-all shadow-sm active:scale-95 ${
					playingAccent === "en-GB"
						? "bg-emerald-100 text-emerald-700 border-emerald-300 ring-2 ring-emerald-200"
						: "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
				}`}
			>
				{loadingAccent === "en-GB" ? (
					<LoadingSpinner />
				) : (
					<span>🇬🇧</span>
				)}
				<span>UK</span>
			</button>
		</div>
	);
};

// --- ProgressBar ---
const ProgressBar = ({ current, total }) => {
	const progress = total > 0 ? (current / total) * 100 : 0;
	return (
		<div className="w-full mt-2">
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

// --- Storage Modal ---
const StorageLoadingModal = ({ isOpen, currentCard, totalCards }) => {
	const progress = totalCards > 0 ? (currentCard / totalCards) * 100 : 0;
	if (!isOpen) return null;
	return (
		<div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-Dana">
			<div className="bg-white rounded-2xl p-6 w-full max-w-xs shadow-2xl text-center">
				<h3 className="text-slate-800 font-DanaDemiBold mb-4">
					در حال پردازش...
				</h3>
				<div className="relative w-20 h-20 mx-auto mb-4">
					<svg className="w-full h-full -rotate-90">
						<circle
							cx="40"
							cy="40"
							r="36"
							stroke="#e2e8f0"
							strokeWidth="6"
							fill="none"
						/>
						<circle
							cx="40"
							cy="40"
							r="36"
							stroke="#276CB5"
							strokeWidth="6"
							fill="none"
							strokeDasharray={`${progress * 2.26} 226`}
							strokeLinecap="round"
							className="transition-all duration-300"
						/>
					</svg>
					<div className="absolute inset-0 flex items-center justify-center text-xs font-DanaBold text-slate-700">
						{Math.round(progress)}%
					</div>
				</div>
				<p className="text-sm text-slate-500">
					{currentCard} از {totalCards} کارت
				</p>
			</div>
		</div>
	);
};

// --- EditModal Component ---
const EditModal = ({ isOpen, onClose, card, onUpdate }) => {
	const [frontContent, setFrontContent] = useState("");
	const [backContent, setBackContent] = useState("");
	const [frontImage, setFrontImage] = useState(null);
	const [backImage, setBackImage] = useState(null);
	const [frontAudio, setFrontAudio] = useState(null);
	const [backAudio, setBackAudio] = useState(null);
	const [activeTab, setActiveTab] = useState("front");
	const [isSaving, setIsSaving] = useState(false);

	useEffect(() => {
		if (card && isOpen) {
			setFrontContent(card.card.front_grammar || "");
			setBackContent(card.card.back_grammar || "");
			setFrontImage(null);
			setBackImage(null);
			setFrontAudio(null);
			setBackAudio(null);
		}
	}, [card, isOpen]);

	const handleSave = async () => {
		setIsSaving(true);
		console.log("Saving changes...", {
			frontImage,
			backImage,
			frontAudio,
			backAudio,
		});

		try {
			const formData = new FormData();
			formData.append("front_grammar", frontContent);
			formData.append("back_grammar", backContent);

			if (frontImage === "DELETE") {
				formData.append("front_photo", new File([""], ""));
			} else if (frontImage) {
				formData.append("front_photo", frontImage, frontImage.name);
			}

			if (backImage === "DELETE") {
				formData.append("back_photo", new File([""], ""));
			} else if (backImage) {
				formData.append("back_photo", backImage, backImage.name);
			}

			if (frontAudio === "DELETE") {
				formData.append("front_voice", new File([""], ""));
			} else if (frontAudio) {
				formData.append("front_voice", frontAudio, "front.wav");
			}

			if (backAudio === "DELETE") {
				formData.append("back_voice", new File([""], ""));
			} else if (backAudio) {
				formData.append("back_voice", backAudio, "back.wav");
			}

			const response = await axios.patch(
				`https://apiweb.flashcardleitner.com/api/leitner/cards/${card.card.id}/`,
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

			if (response.status === 200 || response.status === 201) {
				console.log("Update Success:", response.data);
				onUpdate(response.data);
				onClose();
			}
		} catch (error) {
			console.error("Error updating card:", error);
			alert("خطا در ذخیره تغییرات.");
		} finally {
			setIsSaving(false);
		}
	};

	if (!isOpen) return null;

	const modules = {
		toolbar: [
			[{ header: [1, 2, 3, false] }],
			["bold", "italic", "underline", "strike"],
			[{ color: [] }, { background: [] }],
			[{ list: "ordered" }, { list: "bullet" }],
			[{ direction: "rtl" }],
			[{ align: [] }],
			["clean"],
		],
	};

	return (
		<div className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 font-Dana">
			<div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
				<div className="p-4 border-b flex justify-between items-center bg-gray-50 rounded-t-2xl">
					<h3 className="font-DanaDemiBold text-lg">
						ویرایش سریع کارت
					</h3>
					<button
						onClick={onClose}
						className="p-2 hover:bg-gray-200 rounded-full transition-colors"
					>
						<BiX size={24} />
					</button>
				</div>

				<div className="flex border-b">
					<button
						onClick={() => setActiveTab("front")}
						className={`flex-1 py-3 font-DanaMedium transition-colors ${
							activeTab === "front"
								? "border-b-2 border-blue-600 text-blue-600 bg-blue-50"
								: "text-gray-500 hover:bg-gray-50"
						}`}
					>
						روی کارت (سوال)
					</button>
					<button
						onClick={() => setActiveTab("back")}
						className={`flex-1 py-3 font-DanaMedium transition-colors ${
							activeTab === "back"
								? "border-b-2 border-blue-600 text-blue-600 bg-blue-50"
								: "text-gray-500 hover:bg-gray-50"
						}`}
					>
						پشت کارت (جواب)
					</button>
				</div>

				<div className="flex-1 overflow-y-auto p-6">
					<div className={activeTab === "front" ? "block" : "hidden"}>
						<div className="space-y-2 mb-6">
							<label className="text-sm text-gray-500 font-DanaMedium">
								متن روی کارت:
							</label>
							<ReactQuill
								theme="snow"
								value={frontContent}
								onChange={setFrontContent}
								modules={modules}
								className="h-40 mb-12"
							/>
						</div>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
							<div className="space-y-2">
								<label className="text-sm text-gray-500 font-DanaMedium">
									تصویر روی کارت:
								</label>
								<ImageUploader
									key="front-img"
									onImageSelected={setFrontImage}
									side="front"
									initialImage={card.card.front_photo}
								/>
							</div>
							<div className="space-y-2">
								<label className="text-sm text-gray-500 font-DanaMedium">
									صدای روی کارت:
								</label>
								<AudioRecorder
									key="front-audio"
									onAudioRecorded={setFrontAudio}
									side="front"
									initialAudio={card.card.front_voice}
								/>
							</div>
						</div>
					</div>

					<div className="activeTab === 'back' ? 'block' : 'hidden'">
						<div
							className={
								activeTab === "back" ? "block" : "hidden"
							}
						>
							<div className="space-y-2 mb-6">
								<label className="text-sm text-gray-500 font-DanaMedium">
									متن پشت کارت:
								</label>
								<ReactQuill
									theme="snow"
									value={backContent}
									onChange={setBackContent}
									modules={modules}
									className="h-40 mb-12"
								/>
							</div>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
								<div className="space-y-2">
									<label className="text-sm text-gray-500 font-DanaMedium">
										تصویر پشت کارت:
									</label>
									<ImageUploader
										key="back-img"
										onImageSelected={setBackImage}
										side="back"
										initialImage={card.card.back_photo}
									/>
								</div>
								<div className="space-y-2">
									<label className="text-sm text-gray-500 font-DanaMedium">
										صدای پشت کارت:
									</label>
									<AudioRecorder
										key="back-audio"
										onAudioRecorded={setBackAudio}
										side="back"
										initialAudio={card.card.back_voice}
									/>
								</div>
							</div>
						</div>
					</div>
				</div>

				<div className="p-4 border-t bg-gray-50 rounded-b-2xl flex justify-end gap-3">
					<button
						onClick={onClose}
						className="px-6 py-2.5 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-100 font-DanaMedium transition-colors"
					>
						لغو
					</button>
					<button
						onClick={handleSave}
						disabled={isSaving}
						className="px-6 py-2.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 font-DanaMedium shadow-md transition-all flex items-center gap-2"
					>
						{isSaving && (
							<div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
						)}
						<span>
							{isSaving ? "در حال ذخیره..." : "ذخیره تغییرات"}
						</span>
					</button>
				</div>
			</div>
		</div>
	);
};

// --- تابع تبدیل URL به فایل (برای ارسال به API) ---
const urlToFile = async (url, filename, mimeType) => {
	if (!url) return null;
	try {
		const res = await fetch(url);
		const buf = await res.arrayBuffer();
		return new File([buf], filename, { type: mimeType });
	} catch (err) {
		console.error("Error converting URL to file:", err);
		return null;
	}
};

// --- Logic to Convert Flat Decks to Tree (Updated: No Uncategorized Folder) ---
const buildDeckTree = (decks) => {
	const rootNodes = [];
	const nodeMap = {};

	decks.forEach((deck) => {
		let name = deck.name;
		let isWriting = false;
		let cleanName = name;

		// 1. Check Writing Mode (#W#)
		if (name.startsWith("#W#")) {
			isWriting = true;
			cleanName = name.replace(/#W#/g, "").replace(/^\/+|\/+$/g, "");
		}

		const prefix = isWriting ? "W_" : "R_";

		// 2. Parse Path
		if (cleanName.includes("/")) {
			// این دک داخل پوشه است
			const parts = cleanName.split("/");
			let currentPath = "";

			parts.forEach((part, index) => {
				currentPath = currentPath
					? `${currentPath}/${part}`
					: `${prefix}${part}`;

				// ایجاد یا دریافت نود
				if (!nodeMap[currentPath]) {
					const node = {
						id: currentPath,
						name: part,
						fullPath: currentPath,
						isWritingMode: isWriting,
						children: [],
						decks: [],
						isFolder: true, // نشانگر پوشه بودن
					};
					nodeMap[currentPath] = node;

					if (index === 0) {
						rootNodes.push(node);
					} else {
						const parentPath = currentPath.substring(
							0,
							currentPath.lastIndexOf("/")
						);
						if (nodeMap[parentPath]) {
							nodeMap[parentPath].children.push(node);
						}
					}
				}

				// اگر آخرین قسمت است، خود دک را به لیست دک‌های این پوشه اضافه کن
				if (index === parts.length - 1) {
					nodeMap[currentPath].decks.push({
						...deck,
						displayName: part,
					});
				}
			});
		} else {
			// 3. Root Level Deck (بدون پوشه)
			// تغییر: به جای ساخت پوشه Uncategorized، مستقیماً اضافه می‌شود
			rootNodes.push({
				id: deck.id, // شناسه واقعی دک
				name: cleanName,
				isWritingMode: isWriting,
				isFolder: false, // نشانگر دک بودن (نه پوشه)
				displayName: cleanName,
				// این‌ها برای سازگاری ساختار هستند
				children: [],
				decks: [],
			});
		}
	});

	return rootNodes;
};

// --- Recursive Tree Item Component (Updated) ---
const DeckTreeItem = ({ node, onSelectDeck, level = 0 }) => {
	const [isOpen, setIsOpen] = useState(false);

	// اگر نود خودش یک دک واقعی است (پوشه نیست)
	if (!node.isFolder) {
		return (
			<button
				onClick={() => onSelectDeck(node.id)}
				className={`flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-100 hover:border-violet-500 hover:bg-violet-50 transition-all group w-full text-right mb-1`}
				style={{ marginRight: `${level * 16}px` }} // Indentation
			>
				<BiLayer
					className={`text-xl ${
						node.isWritingMode ? "text-amber-500" : "text-blue-500"
					}`}
				/>
				<span className="font-Dana text-slate-700 text-sm">
					{node.displayName || node.name}
				</span>
			</button>
		);
	}

	// اگر پوشه است
	const hasChildren = node.children.length > 0 || node.decks.length > 0;

	return (
		<div className="w-full">
			{/* Folder Row */}
			<div
				onClick={() => hasChildren && setIsOpen(!isOpen)}
				className={`flex items-center gap-2 p-3 rounded-xl transition-all cursor-pointer select-none hover:bg-slate-50`}
				style={{ paddingRight: `${level * 16 + 8}px` }}
			>
				<div className="text-slate-400">
					{isOpen ? (
						<BiChevronDown size={20} />
					) : (
						<BiChevronLeft size={20} />
					)}
				</div>

				<BiFolder
					className={`text-xl ${
						node.isWritingMode ? "text-amber-500" : "text-blue-500"
					}`}
				/>

				<span className="font-DanaMedium text-slate-700 text-sm flex-1 text-right">
					{node.name}
				</span>
			</div>

			{/* Sub-items */}
			{isOpen && (
				<div className="flex flex-col gap-1 mt-1 border-r-2 border-slate-100 mr-4 pr-1">
					{/* Render Sub-Folders */}
					{node.children.map((childNode) => (
						<DeckTreeItem
							key={childNode.id}
							node={childNode}
							onSelectDeck={onSelectDeck}
							level={0} // Level reset because we utilize border indentation
						/>
					))}

					{/* Render Decks inside this folder */}
					{node.decks.map((deck) => (
						<button
							key={deck.id}
							onClick={() => onSelectDeck(deck.id)}
							className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-100 hover:border-violet-500 hover:bg-violet-50 transition-all group w-full text-right mb-1 mr-2"
						>
							<span className="w-1.5 h-1.5 rounded-full bg-slate-300 group-hover:bg-violet-500 transition-colors"></span>
							<BiLayer className="text-slate-400 group-hover:text-violet-500" />
							<span className="font-Dana text-slate-600 group-hover:text-violet-700 text-sm">
								{deck.displayName}
							</span>
						</button>
					))}
				</div>
			)}
		</div>
	);
};

function ReviewCard() {
	const navigate = useNavigate();
	const { encodedStageData } = useParams();

	const [stages, setStages] = useState([]);
	const [stageData, setStageData] = useState(null);
	const [currentCardIndex, setCurrentCardIndex] = useState(0);
	const [isFlipped, setIsFlipped] = useState(false);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [isEditModalOpen, setIsEditModalOpen] = useState(false);
	const [isAdmin, setIsAdmin] = useState(false);
	const [showMasteryConfirm, setShowMasteryConfirm] = useState(false);
	const [isReversed, setIsReversed] = useState(false);
	const [showDeckModal, setShowDeckModal] = useState(false);
	const [decks, setDecks] = useState([]);
	const [selectedDeck, setSelectedDeck] = useState(null);
	const [isLoading, setIsLoading] = useState(false);
	const [loadingAction, setLoadingAction] = useState(null);
	const [showStorageModal, setShowStorageModal] = useState(false);
	const [storageProgress, setStorageProgress] = useState({
		current: 0,
		total: 0,
	});
	const [processedCardIds, setProcessedCardIds] = useState(new Set());

	const isStorageStage = stageData?.stageNumber === 1;
	const modalsOpen =
		isModalOpen ||
		showMasteryConfirm ||
		showDeckModal ||
		showStorageModal ||
		isLoading ||
		isEditModalOpen;

	useEffect(() => {
		try {
			if (encodedStageData) {
				const decodedJson = decodeURIComponent(atob(encodedStageData));
				setStageData(JSON.parse(decodedJson));
			}
		} catch (error) {
			console.error("Error parsing stage data:", error);
			navigate("/");
		}
	}, [encodedStageData, navigate]);

	useEffect(() => {
		checkAdminStatus();
		fetchDecks();
		if (stageData) fetchStages();
	}, [stageData]);

	// محاسبه بالاترین مرحله
	const maxStage = useMemo(() => {
		if (stages && stages.length > 0) {
			return Math.max(...stages.map((s) => s.stage));
		}
		return 0;
	}, [stages]);

	// بررسی اینکه آیا در مرحله آخر هستیم
	const isLastStage =
		stageData && maxStage > 0 && stageData.stageNumber === maxStage;

	const currentCard = stageData?.cards[currentCardIndex];
	const isCurrentCardProcessed =
		currentCard && processedCardIds.has(currentCard.id);

	const detectLanguage = useCallback((htmlContent) => {
		if (!htmlContent) return "fa";
		const tempDiv = document.createElement("div");
		tempDiv.innerHTML = htmlContent;
		const text = tempDiv.textContent || tempDiv.innerText || "";

		const cleanText = text.trim();
		if (cleanText.length > 0 && /^[a-zA-Z]/.test(cleanText)) {
			return "en";
		}
		return "fa";
	}, []);

	useEffect(() => {
		const handleKeyDown = (e) => {
			if (modalsOpen) return;

			if (e.code === "Space") {
				e.preventDefault();
				if (!isCurrentCardProcessed && !isStorageStage) {
					submitReview("approve");
				} else if (
					isCurrentCardProcessed &&
					currentCardIndex < stageData.cards.length - 1
				) {
					handleNextCard();
				}
			} else if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
				setIsFlipped((prev) => !prev);
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [
		modalsOpen,
		isCurrentCardProcessed,
		isStorageStage,
		currentCardIndex,
		stageData,
	]);

	const markCardAsProcessed = (cardId) => {
		setProcessedCardIds((prev) => new Set(prev).add(cardId));
	};

	const handleNextCard = () => {
		if (currentCardIndex < stageData.cards.length - 1) {
			setCurrentCardIndex((prev) => prev + 1);
			setIsFlipped(false);
		} else {
			navigate(-1);
		}
	};

	const handlePreviousCard = () => {
		if (currentCardIndex > 0) {
			setCurrentCardIndex((prev) => prev - 1);
			setIsFlipped(false);
		}
	};

	const handleCardUpdate = (updatedCardData) => {
		if (!stageData || !stageData.cards) return;
		const newCards = [...stageData.cards];
		if (newCards[currentCardIndex]) {
			newCards[currentCardIndex].card = updatedCardData;
			setStageData({ ...stageData, cards: newCards });
		}
	};

	const handleStorageAction = async (multiplier) => {
		try {
			setShowStorageModal(true);
			setStorageProgress({ current: 0, total: multiplier });
			const availableCards = stageData.cards.slice(currentCardIndex);
			const cardsToProcess = availableCards.slice(0, multiplier);

			for (let i = 0; i < cardsToProcess.length; i++) {
				const card = cardsToProcess[i];
				setStorageProgress({ current: i + 1, total: multiplier });

				if (!processedCardIds.has(card.id)) {
					const requestBody = {
						lightner_box_card_id: card.id,
						action: "stage",
						stage: stageData.stageNumber + 1,
					};
					const response = await postData(
						`leitner/lightner-boxes/${stageData.stageId}/reviews/`,
						requestBody
					);
					if (!response || !response.detail.includes("success"))
						throw new Error("Error");
					markCardAsProcessed(card.id);
				}
				await new Promise((resolve) => setTimeout(resolve, 200));
			}
			await new Promise((resolve) => setTimeout(resolve, 300));
			setShowStorageModal(false);

			const newIndex = currentCardIndex + cardsToProcess.length;
			if (newIndex < stageData.cards.length) {
				setCurrentCardIndex(newIndex);
				setIsFlipped(false);
			} else {
				navigate(-1);
			}
		} catch (error) {
			setShowStorageModal(false);
			alert("خطا در عملیات. لطفاً مجدداً تلاش کنید.");
		}
	};

	const submitReview = async (action) => {
		if (isCurrentCardProcessed) return;

		// --- اصلاح منطق برای استیج آخر ---
		if (action === "approve" && isLastStage) {
			markCardAsProcessed(currentCard.id);
			handleNextCard();
			return;
		}

		try {
			setIsLoading(true);
			setLoadingAction(action);
			const requestBody =
				action === "approve"
					? {
							lightner_box_card_id: currentCard.id,
							action: "stage",
							stage: stageData.stageNumber + 1,
					  }
					: { lightner_box_card_id: currentCard.id, action: action };

			const response = await postData(
				`leitner/lightner-boxes/${stageData.stageId}/reviews/`,
				requestBody
			);
			if (response && response.detail.includes("success")) {
				markCardAsProcessed(currentCard.id);
				handleNextCard();
			}
		} catch (error) {
			console.error("Error:", error);
		} finally {
			setIsLoading(false);
			setLoadingAction(null);
		}
	};

	async function fetchStages() {
		if (!stageData) return;
		try {
			const response = await getData(
				`leitner/lightner-boxes/${stageData.stageId}/`
			);
			setStages(response.stage_intervals || []);
		} catch (e) {}
	}
	async function fetchDecks() {
		try {
			const decks = await getData("leitner/decks/");
			setDecks(decks);
		} catch (e) {}
	}
	const checkAdminStatus = async () => {
		try {
			const response = await getData("users/is-admin/");
			setIsAdmin(response.is_admin);
		} catch (e) {
			setIsAdmin(false);
		}
	};

	const handleDeleteCard = async () => {
		if (window.confirm("حذف شود؟")) {
			await deleteData(`leitner/cards/${currentCard.card.id}/`);
			markCardAsProcessed(currentCard.id);
			handleNextCard();
		}
	};

	const handleMasteryConfirm = async () => {
		// --- اصلاح منطق جام برای استیج آخر ---
		if (isLastStage) {
			setShowMasteryConfirm(false);
			markCardAsProcessed(currentCard.id);
			handleNextCard();
			return;
		}

		const highest = Math.max(...stages.map((s) => s.stage));
		await postData(`leitner/lightner-boxes/${stageData.stageId}/reviews/`, {
			lightner_box_card_id: currentCard.id,
			action: "stage",
			stage: highest,
		});
		markCardAsProcessed(currentCard.id);
		setShowMasteryConfirm(false);
		handleNextCard();
	};

	const handleGoToStage = async (s) => {
		try {
			await postData(
				`leitner/lightner-boxes/${stageData.stageId}/reviews/`,
				{
					lightner_box_card_id: currentCard.id,
					action: "stage",
					stage: s,
				}
			);
			markCardAsProcessed(currentCard.id);
			setIsModalOpen(false);
			handleNextCard();
		} catch (error) {
			console.error("GoTo Error", error);
			alert("خطا در انتقال کارت.");
			setIsModalOpen(false);
		}
	};

	const handleTransferCard = async () => {
		if (!selectedDeck) return;
		setIsLoading(true);

		try {
			const formData = new FormData();
			formData.append("deck", selectedDeck);
			formData.append(
				"front_grammar",
				currentCard.card.front_grammar || "."
			);
			formData.append(
				"back_grammar",
				currentCard.card.back_grammar || "."
			);

			if (currentCard.card.front_photo) {
				const file = await urlToFile(
					currentCard.card.front_photo,
					"front.jpg",
					"image/jpeg"
				);
				if (file) formData.append("front_photo", file);
			}
			if (currentCard.card.back_photo) {
				const file = await urlToFile(
					currentCard.card.back_photo,
					"back.jpg",
					"image/jpeg"
				);
				if (file) formData.append("back_photo", file);
			}
			if (currentCard.card.front_voice) {
				const file = await urlToFile(
					currentCard.card.front_voice,
					"front.wav",
					"audio/wav"
				);
				if (file) formData.append("front_voice", file);
			}
			if (currentCard.card.back_voice) {
				const file = await urlToFile(
					currentCard.card.back_voice,
					"back.wav",
					"audio/wav"
				);
				if (file) formData.append("back_voice", file);
			}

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

			if (response.status === 200 || response.status === 201) {
				alert("کارت با موفقیت کپی شد");
				markCardAsProcessed(currentCard.id);
				setShowDeckModal(false);
				setSelectedDeck(null);
				handleNextCard();
			} else {
				throw new Error("Failed to transfer");
			}
		} catch (e) {
			console.error("Transfer Error:", e);
			alert("خطا در انتقال کارت. لطفا مجددا تلاش کنید.");
		} finally {
			setIsLoading(false);
		}
	};

	const deckTree = useMemo(() => buildDeckTree(decks), [decks]);

	const convertToHttps = (url) =>
		url ? url.replace("http://", "https://") : url;
	const getDisplayStageName = (n) =>
		n === 1 ? "Storage" : n === 2 ? "Free" : `مرحله ${n - 2}`;

	if (!currentCard)
		return (
			<div className="h-screen flex items-center justify-center font-Dana">
				<div className="w-10 h-10 border-4 border-primary-color border-t-transparent rounded-full animate-spin"></div>
			</div>
		);

	return (
		<div className="h-screen bg-slate-50 flex flex-col overflow-hidden font-Dana text-slate-800">
			<header className="flex-none bg-white border-b border-slate-200 px-4 py-3 z-10 shadow-sm">
				<div className="flex flex-col md:flex-row md:relative items-center justify-between gap-3 md:gap-0 mb-2 md:h-12">
					<div className="flex items-center gap-2 z-20 order-1 md:order-1 justify-center w-full md:w-auto">
						<button
							onClick={handlePreviousCard}
							disabled={currentCardIndex === 0}
							className={`p-2 bg-white text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors shadow-sm ${
								currentCardIndex === 0
									? "opacity-50 cursor-not-allowed"
									: ""
							}`}
							title="کارت قبلی"
						>
							<BiChevronRight size={20} />
						</button>
						<button
							onClick={() => setIsEditModalOpen(true)}
							className="p-2 bg-white text-emerald-600 border border-emerald-200 rounded-lg hover:bg-emerald-50 transition-colors shadow-sm"
							title="ویرایش"
						>
							<BiEdit size={18} />
						</button>
						<button
							onClick={() => setShowDeckModal(true)}
							className="p-2 bg-white text-violet-600 border border-violet-200 rounded-lg hover:bg-violet-50 transition-colors shadow-sm"
							title="انتقال"
						>
							<BiTransfer size={18} />
						</button>
						<button
							onClick={() => setIsReversed(!isReversed)}
							className="p-2 bg-white text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors shadow-sm"
							title="تغییر جهت"
						>
							<BiRefresh size={18} />
						</button>
						{isAdmin && (
							<button
								onClick={handleDeleteCard}
								className="p-2 bg-white text-rose-500 border border-rose-200 rounded-lg hover:bg-rose-50 transition-colors shadow-sm"
								title="حذف"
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
							disabled={modalsOpen}
						/>
					</div>

					<div className="hidden md:block z-20 order-3">
						<h1 className="text-base font-DanaDemiBold text-slate-700">
							مرور کارت‌ها
						</h1>
					</div>
				</div>
				<ProgressBar
					current={currentCardIndex + 1}
					total={stageData?.cards.length || 0}
				/>
			</header>

			{/* ... بقیه قسمت‌های رندر و مودال‌ها بدون تغییر ... */}
			{/* --- MAIN CARD AREA --- */}
			<main className="flex-1 w-full p-4 flex flex-col items-center justify-center overflow-hidden relative">
				<div className="w-full max-w-[95%] xl:max-w-[1400px] h-full card-perspective relative">
					<div
						onClick={() => setIsFlipped(!isFlipped)}
						className={`w-full h-full cursor-pointer card-container transition-transform duration-500 ${
							isFlipped ? "flipped" : ""
						}`}
						style={{ transformStyle: "preserve-3d" }}
					>
						{[0, 1].map((faceIndex) => {
							const isBackFace = faceIndex === 1;
							const cardClass = isBackFace
								? "card-back"
								: "card-front";
							const logicSide = isBackFace
								? isReversed
									? "front"
									: "back"
								: isReversed
								? "back"
								: "front";
							const faceContent = {
								text: currentCard.card[`${logicSide}_grammar`],
								image: currentCard.card[`${logicSide}_photo`],
								audio: currentCard.card[`${logicSide}_voice`],
							};
							const hasMedia = Boolean(
								faceContent.image || faceContent.audio
							);

							// تشخیص زبان برای تنظیم فونت
							const lang = detectLanguage(faceContent.text);
							const isEnglish = lang === "en";

							return (
								<div
									key={faceIndex}
									className={`absolute inset-0 w-full h-full bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden flex flex-col md:flex-row backface-hidden ${cardClass}`}
									style={{
										backfaceVisibility: "hidden",
										WebkitBackfaceVisibility: "hidden",
										transform: isBackFace
											? "rotateY(180deg)"
											: "rotateY(0deg)",
									}}
								>
									{hasMedia && (
										<div
											className="w-full md:w-[40%] h-[50%] md:h-full bg-slate-50 border-b md:border-b-0 md:border-l border-slate-200 flex flex-col items-center justify-center p-4 relative group"
											onClick={(e) => e.stopPropagation()}
										>
											{faceContent.image ? (
												<div className="w-full h-full flex flex-col items-center justify-center gap-3 overflow-hidden p-2">
													<div className="flex-1 w-full min-h-0 relative">
														<EnhancedImageViewer
															imageUrl={convertToHttps(
																faceContent.image
															)}
															altText="Visual Aid"
															flipImage={false}
														/>
													</div>
													{faceContent.audio && (
														<div className="flex-shrink-0 w-full flex justify-center pb-2">
															<EnhancedAudioPlayer
																audioUrl={convertToHttps(
																	faceContent.audio
																)}
															/>
														</div>
													)}
												</div>
											) : (
												<div className="w-full h-full flex flex-col items-center justify-center gap-3">
													{faceContent.audio ? (
														<div className="scale-110">
															<EnhancedAudioPlayer
																audioUrl={convertToHttps(
																	faceContent.audio
																)}
															/>
														</div>
													) : (
														<div className="text-slate-300 text-sm">
															بدون رسانه
														</div>
													)}
												</div>
											)}
										</div>
									)}

									{/* --- Text Section --- */}
									<div
										className={`relative ${
											hasMedia
												? "w-full md:w-[60%] h-[50%] md:h-full"
												: "w-full h-full"
										}`}
									>
										<div className="absolute inset-0 w-full h-full overflow-y-auto overscroll-contain scrollbar-thin scrollbar-thumb-slate-300 scrollbar-track-transparent">
											<div className="min-h-full w-full flex flex-col justify-center p-6 md:p-10">
												<div
													// استفاده از MorabbaLight برای انگلیسی
													className={`text-slate-800 text-xl md:text-2xl lg:text-4xl leading-loose w-full ql-content ${
														isEnglish
															? "font-MorabbaLight text-left"
															: "font-Dana text-right"
													}`}
													dir={
														isEnglish
															? "ltr"
															: "rtl"
													}
													dangerouslySetInnerHTML={{
														__html:
															faceContent.text ||
															'<span class="text-slate-300 text-sm font-Dana">بدون متن</span>',
													}}
												/>
											</div>
										</div>
									</div>
								</div>
							);
						})}
					</div>

					{isCurrentCardProcessed && (
						<div className="absolute top-4 left-4 z-10 pointer-events-none">
							<div className="bg-emerald-100/90 backdrop-blur-sm text-emerald-700 px-4 py-2 rounded-full shadow-sm border border-emerald-200 flex items-center gap-2 font-DanaDemiBold">
								<BiCheckDouble size={20} />
								<span>بررسی شده</span>
							</div>
						</div>
					)}

					<div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none z-0">
						<span className="text-xs font-DanaMedium text-slate-400 bg-white/80 backdrop-blur px-4 py-1.5 rounded-full shadow-sm border border-slate-100">
							برای چرخش کارت کلیک کنید
						</span>
					</div>
				</div>
			</main>

			{/* --- BOTTOM ACTION BUTTONS --- */}
			<footer className="flex-none bg-white border-t border-slate-200 p-4 z-10">
				{isStorageStage ? (
					<div className="flex gap-3 max-w-md mx-auto h-14 font-DanaDemiBold">
						<button
							onClick={() => handleStorageAction(30)}
							disabled={
								showStorageModal || isCurrentCardProcessed
							}
							className="flex-1 bg-violet-600 hover:bg-violet-700 text-white rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
						>
							X30
						</button>
						<button
							onClick={() => handleStorageAction(20)}
							disabled={
								showStorageModal || isCurrentCardProcessed
							}
							className="flex-1 bg-sky-600 hover:bg-sky-700 text-white rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
						>
							X20
						</button>
						<button
							onClick={() => handleStorageAction(10)}
							disabled={
								showStorageModal || isCurrentCardProcessed
							}
							className="flex-1 bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-md hover:shadow-lg transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
						>
							X10
						</button>
					</div>
				) : (
					<div className="flex gap-6 max-w-xl mx-auto h-16 items-center justify-between px-4">
						{isCurrentCardProcessed ? (
							<button
								onClick={handleNextCard}
								disabled={
									currentCardIndex ===
									stageData.cards.length - 1
								}
								className="w-full h-14 bg-slate-100 text-slate-600 rounded-xl font-DanaDemiBold hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
							>
								<span>کارت بعدی</span>
								<BiChevronLeft size={24} />
							</button>
						) : (
							<>
								<button
									onClick={() => submitReview("disapprove")}
									disabled={isLoading}
									className="w-16 h-16 flex items-center justify-center bg-rose-50 text-rose-500 rounded-full hover:bg-rose-100 hover:text-rose-600 transition-all active:scale-90 border border-rose-200 shadow-sm"
								>
									{isLoading &&
									loadingAction === "disapprove" ? (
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
									{isLoading &&
									loadingAction === "approve" ? (
										<div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
									) : (
										<BiCheck size={36} />
									)}
								</button>
								<button
									onClick={() => setIsModalOpen(true)}
									disabled={isLoading}
									className="flex-1 h-14 bg-primary-color text-white rounded-xl font-DanaDemiBold hover:bg-blue-700 transition-all active:scale-95 shadow-md ml-4"
								>
									برو به
								</button>
							</>
						)}
					</div>
				)}
			</footer>

			{/* --- MODALS (No Change) --- */}
			<StorageLoadingModal
				isOpen={showStorageModal}
				currentCard={storageProgress.current}
				totalCards={storageProgress.total}
			/>

			{isModalOpen && (
				<div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4 font-Dana">
					<div className="bg-white w-full max-w-md rounded-2xl shadow-2xl animate-slideUp max-h-[80vh] flex flex-col">
						<div className="p-4 border-b border-slate-100 font-DanaDemiBold text-center text-slate-700">
							انتخاب مرحله
						</div>
						<div className="flex-1 overflow-y-auto p-2 space-y-2">
							{stages.map((s) => {
								const intervalDays = s.interval.split(" ")[0];
								return (
									<button
										key={s.stage}
										onClick={() => handleGoToStage(s.stage)}
										dir="rtl"
										className="w-full p-3 flex justify-between items-center bg-slate-50 hover:bg-primary-color/10 rounded-xl border border-transparent hover:border-primary-color/30 transition-all group"
									>
										<div className="flex items-center gap-4">
											<span className="w-8 h-8 bg-primary-color text-white rounded-full flex items-center justify-center text-sm font-DanaMedium group-hover:scale-110 transition-transform">
												{s.stage}
											</span>
											<span className="text-slate-700 font-DanaMedium">
												{getDisplayStageName(s.stage)}
											</span>
										</div>
										{s.stage > 2 && (
											<span className="text-sm text-slate-500 font-Dana">
												{intervalDays === "00:00:00"
													? "0"
													: intervalDays}{" "}
												روز
											</span>
										)}
									</button>
								);
							})}
						</div>
						<button
							onClick={() => setIsModalOpen(false)}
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
					<div className="bg-white rounded-2xl w-full max-w-md shadow-2xl flex flex-col max-h-[85vh] animate-slideUp">
						{/* Header */}
						<div className="p-4 border-b border-slate-100 flex justify-between items-center bg-gray-50 rounded-t-2xl">
							<span className="font-DanaDemiBold text-slate-700">
								انتخاب فصل مقصد
							</span>
							<button
								onClick={() => setShowDeckModal(false)}
								className="p-1 hover:bg-gray-200 rounded-full text-slate-500 transition-colors"
							>
								<MdClose size={20} />
							</button>
						</div>

						{/* Tree View Content */}
						<div
							className="flex-1 overflow-y-auto p-2 scrollbar-thin scrollbar-thumb-slate-200"
							dir="rtl"
						>
							{isLoading ? (
								<div className="flex flex-col items-center justify-center py-10 gap-3 text-slate-400">
									<div className="w-6 h-6 border-2 border-slate-300 border-t-blue-500 rounded-full animate-spin"></div>
									<span className="text-xs">
										در حال بارگذاری...
									</span>
								</div>
							) : decks.length === 0 ? (
								<div className="flex flex-col items-center justify-center py-10 text-slate-400 gap-2">
									<BiLayer size={40} className="opacity-50" />
									<span className="text-sm">
										هیچ دسته‌ای یافت نشد
									</span>
								</div>
							) : (
								<div className="flex flex-col gap-1">
									{deckTree.map((node) => (
										<DeckTreeItem
											key={node.id}
											node={node}
											onSelectDeck={(deckId) => {
												setSelectedDeck(deckId);
												// بلافاصله عملیات انتقال را انجام می‌دهد (مشابه اپ)
												// یا می‌توانید این را در دکمه جداگانه نگه دارید،
												// اما در کد زیر با انتخاب دکمه انتقال فعال می‌شود.
											}}
											selectedDeckId={selectedDeck}
										/>
									))}
								</div>
							)}
						</div>

						{/* Footer Actions */}
						<div className="p-4 border-t border-slate-100 bg-gray-50 rounded-b-2xl flex gap-3 font-DanaMedium">
							<button
								onClick={() => {
									setShowDeckModal(false);
									setSelectedDeck(null);
								}}
								className="flex-1 py-2.5 bg-white border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-colors"
							>
								لغو
							</button>
							<button
								onClick={handleTransferCard}
								disabled={!selectedDeck}
								className="flex-1 py-2.5 bg-violet-600 text-white rounded-xl hover:bg-violet-700 shadow-md disabled:opacity-50 disabled:shadow-none transition-all flex items-center justify-center gap-2"
							>
								{isLoading ? (
									<div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
								) : (
									<>
										<BiTransfer />
										<span>انتقال</span>
									</>
								)}
							</button>
						</div>
					</div>
				</div>
			)}

			<EditModal
				isOpen={isEditModalOpen}
				onClose={() => setIsEditModalOpen(false)}
				card={currentCard}
				onUpdate={handleCardUpdate}
			/>

			<style jsx>{`
				.card-perspective {
					perspective: 1500px;
				}
				.card-container.flipped {
					transform: rotateY(180deg);
				}
				.backface-hidden {
					backface-visibility: hidden;
					-webkit-backface-visibility: hidden;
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
				@keyframes fadeIn {
					from {
						opacity: 0;
					}
					to {
						opacity: 1;
					}
				}
				.animate-slideUp {
					animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
				}
				.animate-fadeIn {
					animation: fadeIn 0.3s ease-out;
				}

				/* Quill Content Styles */
				.ql-content h1 {
					font-size: 2em;
					font-weight: bold;
					margin-bottom: 0.5em;
				}
				.ql-content h2 {
					font-size: 1.5em;
					font-weight: bold;
					margin-bottom: 0.5em;
				}
				.ql-content h3 {
					font-size: 1.17em;
					font-weight: bold;
					margin-bottom: 0.5em;
				}
				.ql-content ul {
					list-style-type: disc;
					padding-right: 1.5em;
				}
				.ql-content ol {
					list-style-type: decimal;
					padding-right: 1.5em;
				}
				.ql-content strong {
					font-weight: bold;
				}
				.ql-content em {
					font-style: italic;
				}
				.ql-content u {
					text-decoration: underline;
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

export default ReviewCard;
