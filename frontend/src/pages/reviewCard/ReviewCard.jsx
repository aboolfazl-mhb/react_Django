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
import { createPortal } from "react-dom";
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
	MdReplay10,
	MdForward10,
	MdPause,
	MdPlayArrow,
} from "react-icons/md";
import { GiTrophyCup } from "react-icons/gi";
import { IoVolumeMediumOutline } from "react-icons/io5";
import { postData, getData, deleteData } from "../../services/api";

// ==========================================
// SVG Flags Components (از کد جدید)
// ==========================================
const USFlag = () => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 50 30"
		width="24"
		height="16"
	>
		<rect width="50" height="30" fill="#B22234" />
		<rect y="3" width="50" height="4" fill="#3C3B6E" />
		<rect y="9" width="50" height="4" fill="#3C3B6E" />
		<rect y="15" width="50" height="4" fill="#3C3B6E" />
		<rect y="21" width="50" height="4" fill="#3C3B6E" />
		<rect y="27" width="50" height="3" fill="#3C3B6E" />
		<rect width="50" height="30" fill="none" />
		<g fill="#FFF">
			<rect y="3" width="50" height="2" />
			<rect y="9" width="50" height="2" />
			<rect y="15" width="50" height="2" />
			<rect y="21" width="50" height="2" />
			<rect y="27" width="50" height="2" />
		</g>
		<rect width="20" height="16" fill="#3C3B6E" />
	</svg>
);

const UKFlag = () => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 60 30"
		width="24"
		height="16"
	>
		<clipPath id="t">
			<path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
		</clipPath>
		<path d="M0,0 v30 h60 v-30 z" fill="#00247d" />
		<path d="M0,0 L60,30 M60,0 L0,30" stroke="#fff" strokeWidth="6" />
		<path
			d="M0,0 L60,30 M60,0 L0,30"
			clipPath="url(#t)"
			stroke="#cf142b"
			strokeWidth="4"
		/>
		<path d="M30,0 v30 M0,15 h60" stroke="#fff" strokeWidth="10" />
		<path d="M30,0 v30 M0,15 h60" stroke="#cf142b" strokeWidth="6" />
	</svg>
);

// --- ProgressBar --- (از کد جدید)
const ProgressBar = ({ current, total }) => {
	const progress = total > 0 ? (current / total) * 100 : 0;
	return (
		<div className="w-full mt-2">
			<div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
				<div
					className="h-full bg-blue-600 transition-all duration-500"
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

// ==========================================
// 1. Global Audio Player (از کد جدید)
// ==========================================
const GlobalAudioPlayer = ({ audioUrl, onClose }) => {
	const [isPlaying, setIsPlaying] = useState(false);
	const [currentTime, setCurrentTime] = useState(0);
	const [duration, setDuration] = useState(0);
	const [playbackRate, setPlaybackRate] = useState(1.0);
	const [showSpeedMenu, setShowSpeedMenu] = useState(false);
	const audioRef = useRef(null);
	const speedOptions = [0.5, 0.75, 1.0, 1.25, 1.5, 1.75, 2.0, 3.0];
	const waveform = useMemo(
		() => Array.from({ length: 50 }, () => Math.random() * 0.5 + 0.3),
		[]
	);

	useEffect(() => {
		const handleClickOutside = () => {
			if (showSpeedMenu) setShowSpeedMenu(false);
		};
		if (showSpeedMenu)
			document.addEventListener("click", handleClickOutside);
		return () => document.removeEventListener("click", handleClickOutside);
	}, [showSpeedMenu]);

	useEffect(() => {
		setIsPlaying(false);
		setCurrentTime(0);
		setDuration(0);
		if (audioRef.current) {
			audioRef.current.pause();
			audioRef.current.src = audioUrl || "";
			audioRef.current.load();
			audioRef.current
				.play()
				.then(() => setIsPlaying(true))
				.catch(() => {});
		}
	}, [audioUrl]);

	useEffect(() => {
		return () => {
			if (audioRef.current) {
				audioRef.current.pause();
			}
		};
	}, []);

	useEffect(() => {
		if (audioRef.current) audioRef.current.playbackRate = playbackRate;
	}, [playbackRate]);

	const formatTime = (time) => {
		if (isNaN(time)) return "00:00";
		const min = Math.floor(time / 60);
		const sec = Math.floor(time % 60);
		return `${min.toString().padStart(2, "0")}:${sec
			.toString()
			.padStart(2, "0")}`;
	};
	const togglePlay = () => {
		if (!audioRef.current) return;
		if (isPlaying) {
			audioRef.current.pause();
			setIsPlaying(false);
		} else {
			audioRef.current.play();
			setIsPlaying(true);
		}
	};
	const skipTime = (seconds) => {
		if (audioRef.current) audioRef.current.currentTime += seconds;
	};

	return (
		<div className="w-full bg-indigo-50 border-b border-indigo-200 p-2 md:px-4 flex items-center justify-between gap-3 animate-slideDown shadow-sm relative z-30 rounded-b-xl">
			<audio
				ref={audioRef}
				onTimeUpdate={(e) => setCurrentTime(e.target.currentTime)}
				onLoadedMetadata={(e) => setDuration(e.target.duration)}
				onEnded={() => setIsPlaying(false)}
				className="hidden"
			/>
			<button
				onClick={togglePlay}
				className="w-10 h-10 flex-shrink-0 bg-indigo-600 text-white rounded-full flex items-center justify-center hover:bg-indigo-700 shadow-sm transition-transform active:scale-95"
			>
				{isPlaying ? <BiPause size={24} /> : <BiPlay size={24} />}
			</button>
			<div className="flex-1 flex flex-col justify-center gap-1 min-w-0">
				<div
					className="flex items-center gap-[2px] h-6 cursor-pointer opacity-70 hover:opacity-100 transition-opacity"
					onClick={(e) => {
						const rect = e.currentTarget.getBoundingClientRect();
						const x = e.clientX - rect.left;
						if (duration > 0 && audioRef.current)
							audioRef.current.currentTime =
								(x / rect.width) * duration;
					}}
				>
					{waveform.map((h, i) => {
						const progress =
							duration > 0 ? currentTime / duration : 0;
						return (
							<div
								key={i}
								className={`flex-1 rounded-full transition-colors ${
									i / waveform.length < progress
										? "bg-indigo-600"
										: "bg-indigo-200"
								}`}
								style={{ height: `${h * 100}%` }}
							/>
						);
					})}
				</div>
				<div className="flex justify-between text-[10px] text-indigo-500 font-mono px-1">
					<span>{formatTime(currentTime)}</span>
					<span>{formatTime(duration)}</span>
				</div>
			</div>
			<div className="flex items-center gap-1 md:gap-2">
				<div className="hidden sm:flex gap-1">
					<button
						onClick={() => skipTime(-10)}
						className="p-1.5 text-indigo-600 hover:bg-indigo-100 rounded-full"
					>
						<MdReplay10 size={22} />
					</button>
					<button
						onClick={() => skipTime(10)}
						className="p-1.5 text-indigo-600 hover:bg-indigo-100 rounded-full"
					>
						<MdForward10 size={22} />
					</button>
				</div>
				<div className="relative">
					<button
						onClick={(e) => {
							e.stopPropagation();
							setShowSpeedMenu(!showSpeedMenu);
						}}
						className="flex items-center gap-0.5 px-2 py-1 bg-white border border-indigo-200 rounded-lg text-xs font-bold text-indigo-600 hover:bg-indigo-50"
					>
						<span>{playbackRate}x</span>
					</button>
					{showSpeedMenu && (
						<div className="absolute top-full right-0 mt-1 bg-white border border-slate-200 rounded-lg shadow-xl overflow-hidden z-50 flex flex-col w-16">
							{speedOptions.map((rate) => (
								<button
									key={rate}
									onClick={() => {
										setPlaybackRate(rate);
										setShowSpeedMenu(false);
									}}
									className={`px-2 py-1.5 text-xs hover:bg-indigo-50 ${
										playbackRate === rate
											? "bg-indigo-100 text-indigo-700"
											: "text-slate-600"
									}`}
								>
									{rate}x
								</button>
							))}
						</div>
					)}
				</div>
				<button
					onClick={onClose}
					className="p-1.5 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-full transition-colors"
				>
					<MdClose size={22} />
				</button>
			</div>
		</div>
	);
};

// ==========================================
// Other Helper Components (از کد جدید)
// ==========================================
const EnhancedImageViewer = ({ imageUrl, altText, flipImage }) => {
	const [isLoading, setIsLoading] = useState(true);
	const [hasError, setHasError] = useState(false);
	const [showPreview, setShowPreview] = useState(false);
	const [scale, setScale] = useState(1);
	const [position, setPosition] = useState({ x: 0, y: 0 });
	const [isDragging, setIsDragging] = useState(false);
	const dragStart = useRef({ x: 0, y: 0 });

	useEffect(() => {
		setIsLoading(true);
		setHasError(false);
	}, [imageUrl]);
	useEffect(() => {
		if (!showPreview) {
			setScale(1);
			setPosition({ x: 0, y: 0 });
		}
	}, [showPreview]);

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
	const zoomIn = () => setScale((prev) => Math.min(prev + 0.5, 4));
	const zoomOut = () => {
		setScale((prev) => {
			const newScale = Math.max(prev - 0.5, 1);
			if (newScale === 1) setPosition({ x: 0, y: 0 });
			return newScale;
		});
	};
	const handleWheel = (e) => {
		e.stopPropagation();
		if (e.deltaY < 0) setScale((p) => Math.min(p + 0.25, 5));
		else
			setScale((p) => {
				const n = Math.max(p - 0.25, 1);
				if (n === 1) setPosition({ x: 0, y: 0 });
				return n;
			});
	};

	if (!imageUrl) return null;

	const modalContent = showPreview ? (
		<div
			className="fixed inset-0 z-[99999] bg-black/95 backdrop-blur-sm flex items-center justify-center overflow-hidden"
			onClick={() => setShowPreview(false)}
			onMouseMove={handleMouseMove}
			onMouseUp={handleMouseUp}
			onMouseLeave={handleMouseUp}
			onWheel={handleWheel}
		>
			<div
				className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center z-50 bg-gradient-to-b from-black/60 to-transparent pointer-events-auto"
				onClick={(e) => e.stopPropagation()}
			>
				<button
					onClick={() => setShowPreview(false)}
					className="p-2 bg-white/10 rounded-full text-white hover:bg-white/20 transition-colors"
				>
					{" "}
					<MdClose size={24} />{" "}
				</button>
				<div className="flex gap-3">
					<button
						onClick={zoomOut}
						className="p-2 bg-white/10 rounded-full text-white hover:bg-white/20"
					>
						{" "}
						<BiZoomOut size={24} />{" "}
					</button>
					<button
						onClick={zoomIn}
						className="p-2 bg-white/10 rounded-full text-white hover:bg-white/20"
					>
						{" "}
						<BiZoomIn size={24} />{" "}
					</button>
				</div>
			</div>
			<div
				className="w-full h-full flex items-center justify-center p-4"
				onClick={(e) => e.stopPropagation()}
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
							: "transform 0.1s ease-out",
					}}
					className="max-w-full max-h-full object-contain select-none"
				/>
			</div>
		</div>
	) : null;

	return (
		<>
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
						<span className="text-xs">خطا</span>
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
			{showPreview && createPortal(modalContent, document.body)}
		</>
	);
};

const AudioRecorder = ({ onAudioRecorded, side, initialAudio }) => {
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
					{" "}
					{isRecording ? (
						<MdStop size={20} />
					) : (
						<MdMic size={20} />
					)}{" "}
				</button>
			) : (
				<div className="flex items-center gap-2">
					{" "}
					<button
						onClick={isPlaying ? stopAudio : playAudio}
						className="p-2 rounded-full bg-blue-500 text-white"
					>
						{" "}
						{isPlaying ? (
							<MdPause size={20} />
						) : (
							<MdPlayArrow size={20} />
						)}{" "}
					</button>{" "}
					<button
						onClick={deleteAudio}
						className="p-2 rounded-full bg-red-500 text-white"
					>
						{" "}
						<MdDelete size={20} />{" "}
					</button>{" "}
				</div>
			)}
			<span className="text-xs text-gray-600">
				{" "}
				{isRecording
					? "در حال ضبط..."
					: hasAudio
					? "فایل صوتی"
					: "ضبط صدا"}{" "}
			</span>
		</div>
	);
};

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
					{" "}
					<button className="p-2 rounded-full bg-blue-500 text-white pointer-events-none">
						{" "}
						<MdOutlineAddAPhoto size={20} />{" "}
					</button>{" "}
					<span className="text-xs text-gray-600 pointer-events-none">
						{" "}
						تصویر (کلیک/Paste){" "}
					</span>{" "}
					<input
						type="file"
						accept="image/*"
						className="hidden"
						ref={fileInputRef}
						onChange={handleImageSelect}
					/>{" "}
				</div>
			) : (
				<div className="relative w-24 h-24 group">
					{" "}
					<img
						src={previewUrl}
						alt="Preview"
						className="w-full h-full object-cover rounded-lg border"
					/>{" "}
					<button
						onClick={(e) => {
							e.stopPropagation();
							handleDelete();
						}}
						className="absolute -top-2 -right-2 p-1 rounded-full bg-red-500 text-white shadow-sm hover:bg-red-600"
					>
						{" "}
						<MdDelete size={14} />{" "}
					</button>{" "}
				</div>
			)}
		</div>
	);
};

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
		if (/[a-zA-Z]/.test(text)) return text.trim();
		const oppositeSide = currentSide === "front" ? "back" : "front";
		const oppositeText = oppositeSide === "front" ? frontText : backText;
		const oppositeExtracted = extractText(oppositeText);
		if (/[a-zA-Z]/.test(oppositeExtracted)) return oppositeExtracted.trim();
		return null;
	}, [frontText, backText, isFlipped, isReversed]);

	const createChunks = useCallback((text) => {
		const cleanText = text.replace(/\s+/g, " ").trim();
		const words = cleanText.split(" ");
		if (words.length <= 3) return [cleanText];
		return words
			.map((word) => word.replace(/[.,/#!$%^&*;:{}=\-_`~()?"«»]/g, ""))
			.filter((w) => w.length > 0);
	}, []);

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
				{loadingAccent === "en-US" ? <LoadingSpinner /> : <USFlag />}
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
				{loadingAccent === "en-GB" ? <LoadingSpinner /> : <UKFlag />}
				<span>UK</span>
			</button>
		</div>
	);
};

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
					<div className={activeTab === "back" ? "block" : "hidden"}>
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

const buildDeckTree = (decks) => {
	const rootNodes = [];
	const nodeMap = {};
	decks.forEach((deck) => {
		let name = deck.name;
		let isWriting = false;
		let cleanName = name;
		if (name.startsWith("#W#")) {
			isWriting = true;
			cleanName = name.replace(/#W#/g, "").replace(/^\/+|\/+$/g, "");
		}
		const prefix = isWriting ? "W_" : "R_";
		if (cleanName.includes("/")) {
			const parts = cleanName.split("/");
			let currentPath = "";
			parts.forEach((part, index) => {
				currentPath = currentPath
					? `${currentPath}/${part}`
					: `${prefix}${part}`;
				if (!nodeMap[currentPath]) {
					const node = {
						id: currentPath,
						name: part,
						fullPath: currentPath,
						isWritingMode: isWriting,
						children: [],
						decks: [],
						isFolder: true,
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
				if (index === parts.length - 1) {
					nodeMap[currentPath].decks.push({
						...deck,
						displayName: part,
					});
				}
			});
		} else {
			rootNodes.push({
				id: deck.id,
				name: cleanName,
				isWritingMode: isWriting,
				isFolder: false,
				displayName: cleanName,
				children: [],
				decks: [],
			});
		}
	});
	return rootNodes;
};

const DeckTreeItem = ({ node, onSelectDeck, level = 0 }) => {
	const [isOpen, setIsOpen] = useState(false);
	if (!node.isFolder) {
		return (
			<button
				onClick={() => onSelectDeck(node.id)}
				className={`flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-100 hover:border-violet-500 hover:bg-violet-50 transition-all group w-full text-right mb-1`}
				style={{ marginRight: `${level * 16}px` }}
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
	const hasChildren = node.children.length > 0 || node.decks.length > 0;
	return (
		<div className="w-full">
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
			{isOpen && (
				<div className="flex flex-col gap-1 mt-1 border-r-2 border-slate-100 mr-4 pr-1">
					{node.children.map((childNode) => (
						<DeckTreeItem
							key={childNode.id}
							node={childNode}
							onSelectDeck={onSelectDeck}
							level={0}
						/>
					))}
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

// --- 5. Card Content Component ---
const CardContent = ({
	side,
	cardData,
	onPlayAudio,
	detectLanguage,
	convertToHttps,
}) => {
	const text = cardData[`${side}_grammar`];
	const image = cardData[`${side}_photo`];
	const audio = cardData[`${side}_voice`];
	const lang = detectLanguage(text);
	const isEnglish = lang === "en";
	const hasMedia = image || audio;

	return (
		<>
			{hasMedia && (
				<div className="w-full md:w-[40%] flex-shrink-0 bg-slate-50 border-b md:border-b-0 md:border-l border-slate-200 flex flex-col items-center justify-center relative p-4 z-10">
					{image ? (
						<div className="w-full h-full flex items-center justify-center">
							<div className="relative w-full h-[250px] sm:h-[350px] md:h-full max-h-full">
								<EnhancedImageViewer
									imageUrl={convertToHttps(image)}
									altText="Visual"
								/>
							</div>
						</div>
					) : (
						<div className="w-full h-40 md:h-full flex items-center justify-center text-slate-300">
							<IoVolumeMediumOutline
								size={64}
								className="opacity-20"
							/>
						</div>
					)}
					{audio && (
						<button
							onClick={(e) => {
								e.stopPropagation();
								onPlayAudio(convertToHttps(audio));
							}}
							className="absolute bottom-4 right-4 md:bottom-6 md:right-6 bg-white text-indigo-600 w-12 h-12 rounded-full flex items-center justify-center shadow-lg hover:scale-110 hover:bg-indigo-50 border border-indigo-100 transition-all z-20 group"
							title="پخش صدا"
						>
							<IoVolumeMediumOutline
								size={24}
								className="group-hover:animate-pulse"
							/>
						</button>
					)}
				</div>
			)}
			<div
				className={`relative flex-1 ${
					hasMedia ? "w-full md:w-[60%]" : "w-full"
				} h-full z-10`}
			>
				<div className="w-full h-full overflow-y-auto p-6 md:p-10 scrollbar-thin scrollbar-thumb-slate-300">
					<div
						className={`text-slate-800 text-xl md:text-2xl lg:text-3xl leading-loose w-full ql-content ${
							isEnglish
								? "font-MorabbaLight text-left tracking-wide"
								: "font-Dana text-right"
						}`}
						style={
							isEnglish
								? { wordSpacing: "0.2em", lineHeight: "2.2" }
								: {}
						}
						dir={isEnglish ? "ltr" : "rtl"}
						dangerouslySetInnerHTML={{
							__html:
								text ||
								'<span class="text-slate-300 text-sm font-Dana">بدون متن</span>',
						}}
					/>
				</div>
			</div>
		</>
	);
};

// --- 6. Main ReviewCard Component ---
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
	const [activeAudioUrl, setActiveAudioUrl] = useState(null);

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

	useEffect(() => {
		setIsFlipped(false);
		setActiveAudioUrl(null);
	}, [currentCardIndex]);

	const maxStage = useMemo(() => {
		if (stages && stages.length > 0) {
			return Math.max(...stages.map((s) => s.stage));
		}
		return 0;
	}, [stages]);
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

	// توابع کمکی از کد دیروز
	const deckTree = useMemo(() => buildDeckTree(decks), [decks]);
	const convertToHttps = (url) =>
		url ? url.replace("http://", "https://") : url;

	const getDisplayStageName = (n) =>
		n === 1 ? "Storage" : n === 2 ? "Free" : `مرحله ${n - 2}`;

	if (!currentCard)
		return (
			<div className="h-screen flex items-center justify-center font-Dana">
				<div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
			</div>
		);

	return (
		<div className="h-screen bg-slate-100 flex flex-col overflow-hidden font-Dana text-slate-800">
			{/* Header (از کد جدید) */}
			<header className="flex-none bg-white border-b border-slate-200 px-4 py-3 z-20 shadow-sm relative">
				<div className="flex flex-col md:flex-row md:relative items-center justify-between gap-3 md:gap-0 mb-2 md:h-12">
					<div className="flex items-center gap-2 z-20 order-1 justify-center w-full md:w-auto">
						<button
							onClick={handlePreviousCard}
							disabled={currentCardIndex === 0}
							className="p-2 bg-white text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-50"
						>
							<BiChevronRight size={20} />
						</button>
						<button
							onClick={() => setIsEditModalOpen(true)}
							className="p-2 bg-white text-emerald-600 border border-emerald-200 rounded-lg hover:bg-emerald-50"
						>
							<BiEdit size={18} />
						</button>
						<button
							onClick={() => setShowDeckModal(true)}
							className="p-2 bg-white text-violet-600 border border-violet-200 rounded-lg hover:bg-violet-50"
						>
							<BiTransfer size={18} />
						</button>
						<button
							onClick={() => setIsReversed(!isReversed)}
							className="p-2 bg-white text-blue-600 border border-blue-200 rounded-lg hover:bg-blue-50"
						>
							<BiRefresh size={18} />
						</button>
						{isAdmin && (
							<button
								onClick={handleDeleteCard}
								className="p-2 bg-white text-rose-500 border border-rose-200 rounded-lg hover:bg-rose-50"
							>
								<BiTrash size={18} />
							</button>
						)}
					</div>
					<div className="order-2 w-full md:w-auto flex justify-center md:absolute md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 z-10">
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

			{/* Global Audio Player (Wrapper constrains width) */}
			{activeAudioUrl && (
				<div className="flex-none z-10 w-full flex justify-center bg-slate-100 pb-2">
					{/* === START CHANGE HERE === */}
					<div className="w-full md:w-1/2 max-w-3xl">
						{/* === END CHANGE HERE === */}
						<GlobalAudioPlayer
							audioUrl={activeAudioUrl}
							onClose={() => setActiveAudioUrl(null)}
						/>
					</div>
				</div>
			)}

			{/* Main Content Area (از کد جدید با انیمیشن Fade) */}
			<main className="flex-1 w-full p-4 flex flex-col items-center justify-center overflow-hidden relative">
				<div
					className="w-full max-w-[95%] xl:max-w-[1400px] h-full relative cursor-pointer"
					onClick={() => {
						// اگر صدا در حال پخش بود، آن را متوقف و ببند
						if (activeAudioUrl) {
							setActiveAudioUrl(null);
						}
						// و سپس کارت را برگردان
						setIsFlipped((prev) => !prev);
					}}
				>
					{!isFlipped && (
						<div className="w-full h-full bg-white rounded-2xl shadow-lg border border-slate-200 flex flex-col md:flex-row overflow-hidden animate-fadeIn">
							<CardContent
								side={isReversed ? "back" : "front"}
								cardData={currentCard.card}
								onPlayAudio={setActiveAudioUrl}
								detectLanguage={detectLanguage}
								convertToHttps={convertToHttps}
							/>
						</div>
					)}
					{isFlipped && (
						<div className="w-full h-full bg-white rounded-2xl shadow-lg border border-slate-200 flex flex-col md:flex-row overflow-hidden animate-fadeIn">
							<CardContent
								side={isReversed ? "front" : "back"}
								cardData={currentCard.card}
								onPlayAudio={setActiveAudioUrl}
								detectLanguage={detectLanguage}
								convertToHttps={convertToHttps}
							/>
						</div>
					)}
					{!isFlipped && (
						<div className="absolute bottom-4 left-0 right-0 text-center pointer-events-none z-20">
							<span className="text-xs font-DanaMedium text-slate-500 bg-slate-200/80 backdrop-blur px-4 py-1.5 rounded-full shadow-sm">
								برای نمایش پاسخ کلیک کنید
							</span>
						</div>
					)}
				</div>
			</main>

			{/* Footer Buttons (با منطق کد دیروز) */}
			<footer className="flex-none bg-white border-t border-slate-200 p-4 z-20">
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
									className="w-16 h-16 flex items-center justify-center bg-rose-50 text-rose-500 rounded-full hover:bg-rose-100 hover:text-rose-600 transition-all border border-rose-200 shadow-sm"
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
									className="w-14 h-14 flex items-center justify-center bg-amber-50 text-amber-500 rounded-full hover:bg-amber-100 hover:text-amber-600 transition-all border border-amber-200 shadow-sm"
								>
									<GiTrophyCup size={26} />
								</button>
								<button
									onClick={() => submitReview("approve")}
									disabled={isLoading}
									className="w-16 h-16 flex items-center justify-center bg-emerald-50 text-emerald-500 rounded-full hover:bg-emerald-100 hover:text-emerald-600 transition-all border border-emerald-200 shadow-sm"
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
									className="flex-1 h-14 bg-blue-600 text-white rounded-xl font-DanaDemiBold hover:bg-blue-700 transition-all shadow-md ml-4"
								>
									برو به
								</button>
							</>
						)}
					</div>
				)}
			</footer>

			{/* Modals (با منطق کد دیروز) */}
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
							{stages.map((s) => (
								<button
									key={s.stage}
									onClick={() => handleGoToStage(s.stage)}
									className="w-full p-3 flex justify-between items-center bg-slate-50 hover:bg-blue-50/50 rounded-xl border border-transparent hover:border-blue-200 transition-all group"
								>
									<div className="flex items-center gap-4">
										<span className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center text-sm font-DanaMedium group-hover:scale-110 transition-transform">
											{s.stage}
										</span>
										<span className="text-slate-700 font-DanaMedium">
											{getDisplayStageName(s.stage)}
										</span>
									</div>
								</button>
							))}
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
											onSelectDeck={setSelectedDeck}
										/>
									))}
								</div>
							)}
						</div>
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
								disabled={!selectedDeck || isLoading}
								className="flex-1 py-2.5 bg-violet-600 text-white rounded-xl hover:bg-violet-700 shadow-md disabled:opacity-50 disabled:shadow-none transition-all flex items-center justify-center gap-2"
							>
								{loadingAction === "transfer" ? (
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
				@keyframes fadeIn {
					from {
						opacity: 0;
						transform: scale(0.99);
					}
					to {
						opacity: 1;
						transform: scale(1);
					}
				}
				.animate-fadeIn {
					animation: fadeIn 0.25s ease-out forwards;
				}
				@keyframes slideDown {
					from {
						transform: translateY(-100%);
						opacity: 0;
					}
					to {
						transform: translateY(0);
						opacity: 1;
					}
				}
				.animate-slideDown {
					animation: slideDown 0.3s ease-out forwards;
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

export default ReviewCard;
