import { useState, useRef, useEffect } from "react";
import {
	MdOutlineAddAPhoto,
	MdMic,
	MdStop,
	MdPlayArrow,
	MdPause,
	MdDelete,
} from "react-icons/md";
import { FaVideo } from "react-icons/fa"; // اضافه کردن آیکون ویدیو
import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import axios from "axios"; // Make sure to import axios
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

const AudioRecorder = ({ onAudioRecorded, side }) => {
	const [isRecording, setIsRecording] = useState(false);
	const [isPlaying, setIsPlaying] = useState(false);
	const [audioBlob, setAudioBlob] = useState(null);
	const mediaRecorder = useRef(null);
	const audioPlayer = useRef(new Audio());
	const chunksRef = useRef([]);

	const startRecording = async () => {
		try {
			const stream = await navigator.mediaDevices.getUserMedia({
				audio: true,
			});
			mediaRecorder.current = new MediaRecorder(stream);
			chunksRef.current = [];

			mediaRecorder.current.ondataavailable = (e) => {
				chunksRef.current.push(e.data);
			};

			mediaRecorder.current.onstop = () => {
				const blob = new Blob(chunksRef.current, { type: "audio/wav" });
				setAudioBlob(blob);
				onAudioRecorded(blob, side);
			};

			mediaRecorder.current.start();
			setIsRecording(true);
		} catch (err) {
			console.error("Error accessing microphone:", err);
			alert(
				"Error accessing microphone. Please ensure you have granted permission."
			);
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
		if (audioBlob) {
			const audioUrl = URL.createObjectURL(audioBlob);
			audioPlayer.current.src = audioUrl;
			audioPlayer.current.play();
			setIsPlaying(true);

			audioPlayer.current.onended = () => {
				setIsPlaying(false);
			};
		}
	};

	const stopAudio = () => {
		audioPlayer.current.pause();
		audioPlayer.current.currentTime = 0;
		setIsPlaying(false);
	};

	const deleteAudio = () => {
		setAudioBlob(null);
		onAudioRecorded(null, side);
	};

	return (
		<div className="flex items-center gap-2 bg-gray-100 p-2 rounded-lg">
			{!audioBlob ? (
				<button
					onClick={isRecording ? stopRecording : startRecording}
					className={`p-2 rounded-full ${
						isRecording ? "bg-red-500" : "bg-blue-500"
					} text-white`}
				>
					{isRecording ? <MdStop size={24} /> : <MdMic size={24} />}
				</button>
			) : (
				<div className="flex items-center gap-2">
					<button
						onClick={isPlaying ? stopAudio : playAudio}
						className="p-2 rounded-full bg-blue-500 text-white"
					>
						{isPlaying ? (
							<MdPause size={24} />
						) : (
							<MdPlayArrow size={24} />
						)}
					</button>
					<button
						onClick={deleteAudio}
						className="p-2 rounded-full bg-red-500 text-white"
					>
						<MdDelete size={24} />
					</button>
				</div>
			)}
			<span className="text-sm text-gray-600">
				{isRecording
					? "در حال ضبط..."
					: audioBlob
					? "فایل صوتی"
					: "ضبط صدا"}
			</span>
		</div>
	);
};

const ImageUploader = ({ onImageSelected, side }) => {
	const [selectedImage, setSelectedImage] = useState(null);
	const [previewUrl, setPreviewUrl] = useState(null);
	const fileInputRef = useRef(null);
	const dropAreaRef = useRef(null);

	// تابع مشترک برای پردازش فایل تصویر
	const processImageFile = (file) => {
		// بررسی نوع فایل
		if (!file.type.startsWith("image/")) {
			alert("لطفاً یک فایل تصویری انتخاب کنید");
			return;
		}

		// بررسی سایز فایل (مثلاً حداکثر 5MB)
		if (file.size > 5 * 1024 * 1024) {
			alert("حجم فایل باید کمتر از 5 مگابایت باشد");
			return;
		}

		console.log("Selected image:", file);
		setSelectedImage(file);
		onImageSelected(file, side);

		// ایجاد پیش‌نمایش
		const reader = new FileReader();
		reader.onloadend = () => {
			setPreviewUrl(reader.result);
		};
		reader.readAsDataURL(file);
	};

	// انتخاب فایل از طریق دکمه
	const handleImageSelect = (event) => {
		const file = event.target.files[0];
		if (file) {
			processImageFile(file);
		}
	};

	// حذف تصویر انتخاب شده
	const handleDelete = () => {
		setSelectedImage(null);
		setPreviewUrl(null);
		onImageSelected(null, side);
		if (fileInputRef.current) {
			fileInputRef.current.value = "";
		}
	};

	// مدیریت درگ-اند-دراپ
	const handleDragOver = (e) => {
		e.preventDefault();
		e.stopPropagation();
		if (dropAreaRef.current) {
			dropAreaRef.current.classList.add("bg-blue-100", "border-blue-500");
		}
	};

	const handleDragLeave = (e) => {
		e.preventDefault();
		e.stopPropagation();
		if (dropAreaRef.current) {
			dropAreaRef.current.classList.remove(
				"bg-blue-100",
				"border-blue-500"
			);
		}
	};

	const handleDrop = (e) => {
		e.preventDefault();
		e.stopPropagation();

		if (dropAreaRef.current) {
			dropAreaRef.current.classList.remove(
				"bg-blue-100",
				"border-blue-500"
			);
		}

		if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
			const file = e.dataTransfer.files[0];
			processImageFile(file);
		}
	};

	// مدیریت کپی-پیست
	useEffect(() => {
		const handlePaste = (e) => {
			// فقط زمانی که این کامپوننت فعال است (هنوز تصویری انتخاب نشده) به پیست واکنش نشان دهد
			if (selectedImage === null) {
				const items = e.clipboardData?.items;
				if (items) {
					for (let i = 0; i < items.length; i++) {
						if (items[i].type.indexOf("image") !== -1) {
							const file = items[i].getAsFile();
							processImageFile(file);
							break;
						}
					}
				}
			}
		};

		// اضافه کردن event listener برای paste
		document.addEventListener("paste", handlePaste);

		// پاکسازی event listener
		return () => {
			document.removeEventListener("paste", handlePaste);
		};
	}, [selectedImage, onImageSelected, side]);

	return (
		<div className="w-auto">
			{!selectedImage ? (
				<div
					ref={dropAreaRef}
					className="flex flex-col items-center gap-2 bg-gray-100 p-4 rounded-lg border-2 border-dashed border-gray-300 transition-colors"
					onClick={() => fileInputRef.current.click()}
					onDragOver={handleDragOver}
					onDragLeave={handleDragLeave}
					onDrop={handleDrop}
				>
					<button className="p-2 rounded-full bg-blue-500 text-white">
						<MdOutlineAddAPhoto size={24} />
					</button>
					<div className="text-center">
						<span className="text-sm text-gray-600 block">
							افزودن تصویر
						</span>
						<span className="text-xs text-gray-500 block mt-1">
							می‌توانید تصویر را بکشید و اینجا رها کنید یا از
							کلیپ‌بورد پیست کنید
						</span>
					</div>
					<input
						type="file"
						accept="image/*"
						className="hidden"
						ref={fileInputRef}
						onChange={handleImageSelect}
					/>
				</div>
			) : (
				<div className="relative w-[300px]">
					<div className="aspect-w-16 aspect-h-9 rounded-lg overflow-hidden">
						<img
							src={previewUrl}
							alt="Preview"
							className="w-full h-full object-cover rounded-lg"
						/>
					</div>
					<button
						onClick={handleDelete}
						className="absolute top-2 right-2 p-2 rounded-full bg-red-500 text-white shadow-lg hover:bg-red-600 transition-colors"
					>
						<MdDelete size={20} />
					</button>
				</div>
			)}
		</div>
	);
};

function AddCard() {
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const location = useLocation();

	// Get deckId from query parameter
	const deckId = searchParams.get("deckId");

	const audioInputRef = useRef(null);
	const imageInputRef = useRef(null);
	const [frontGrammar, setFrontGrammar] = useState("");
	const [backGrammar, setBackGrammar] = useState("");
	const [frontPhoto, setFrontPhoto] = useState(null);
	const [backPhoto, setBackPhoto] = useState(null);
	const [frontVoice, setFrontVoice] = useState(null);
	const [backVoice, setBackVoice] = useState(null);
	const [modalVisible, setModalVisible] = useState(false);
	const [currentEditing, setCurrentEditing] = useState(""); // "front" or "back"
	const [editorContent, setEditorContent] = useState("");

	const [frontAudioBlob, setFrontAudioBlob] = useState(null);
	const [backAudioBlob, setBackAudioBlob] = useState(null);
	const [isSaving, setIsSaving] = useState(false);

	const [showVideoModal, setShowVideoModal] = useState(false);
	const [videoData, setVideoData] = useState(null);
	const [videoLoading, setVideoLoading] = useState(false);

	// اضافه کردن state‌های جدید برای ویدیوهای آموزشی
	const [tutorialVideos, setTutorialVideos] = useState([]);
	const [currentVideo, setCurrentVideo] = useState(null);

	// دریافت ویدیوی آموزشی برای صفحه افزودن کارت
	const fetchTutorialVideo = async () => {
		try {
			setVideoLoading(true);
			const response = await getData("videos/video-unviewed/add-card/");

			console.log("Video API response:", response);

			if (response && response.id) {
				// اگر پاسخ یک شیء باشد (نه آرایه)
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
				// فیلتر کردن ویدیوها برای صفحه افزودن کارت با استفاده از slug
				const addCardVideos = response.filter(
					(video) => video.slug === "add-card"
				);
				setTutorialVideos(addCardVideos);

				console.log("Add card videos:", addCardVideos);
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

	// علامت‌گذاری ویدیو به عنوان مشاهده شده
	const markVideoAsViewed = async (videoId) => {
		try {
			await postData(`videos/video-is-viewed/add-card/`, {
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

	// Handle image upload
	const handleImageUpload = (event, side) => {
		const file = event.target.files[0];
		if (side === "front") {
			setFrontPhoto(file);
		} else {
			setBackPhoto(file);
		}
	};

	// Handle audio upload
	const handleAudioUpload = (event, side) => {
		const file = event.target.files[0];
		if (side === "front") {
			setFrontVoice(file);
		} else {
			setBackVoice(file);
		}
	};

	// Open modal for either front or back grammar editing
	const openModal = (type) => {
		setCurrentEditing(type);
		setEditorContent(type === "front" ? frontGrammar : backGrammar);
		setModalVisible(true);
	};

	// Save changes from modal editor
	const handleModalSave = () => {
		if (currentEditing === "front") {
			setFrontGrammar(editorContent);
		} else if (currentEditing === "back") {
			setBackGrammar(editorContent);
		}
		setModalVisible(false);
	};

	// Save card (send data to the backend)
	const handleSave = async () => {
		try {
			setIsSaving(true);
			console.log("Preparing form data...");
			const formData = new FormData();

			// Basic fields
			formData.append("deck", deckId.toString());
			formData.append("front_grammar", frontGrammar);
			formData.append("back_grammar", backGrammar);

			// Handle front photo
			if (frontPhoto) {
				// تغییر نام فیلد به front_photo
				formData.append("front_photo", frontPhoto, frontPhoto.name);
				console.log("Front photo added:", frontPhoto);
			}

			// Handle back photo
			if (backPhoto) {
				// تغییر نام فیلد به back_photo
				formData.append("back_photo", backPhoto, backPhoto.name);
				console.log("Back photo added:", backPhoto);
			}

			// Handle front voice
			if (frontAudioBlob) {
				formData.append(
					"front_voice",
					frontAudioBlob,
					"front_audio.wav"
				);
				console.log("Front voice added");
			}

			// Handle back voice
			if (backAudioBlob) {
				formData.append("back_voice", backAudioBlob, "back_audio.wav");
				console.log("Back voice added");
			}

			// Log the FormData entries
			for (let pair of formData.entries()) {
				console.log(pair[0], pair[1]);
			}

			console.log("Sending request...");
			const response = await axios.post(
				`https://apiweb.flashcardleitner.com/api/leitner/decks/${deckId}/cards/`,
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

			console.log("Response:", response);

			if (response.status === 200 || response.status === 201) {
				// Reset all states
				setFrontGrammar("");
				setBackGrammar("");
				setFrontPhoto(null);
				setBackPhoto(null);
				setFrontAudioBlob(null);
				setBackAudioBlob(null);
				setEditorContent("");

				// Reset refs
				if (imageInputRef.current) {
					imageInputRef.current.value = "";
				}
				if (audioInputRef.current) {
					audioInputRef.current.value = "";
				}

				alert("Card added successfully!");
			}
		} catch (error) {
			console.error("Error saving card:", error);
			// بهبود پیام خطا
			if (error.response) {
				console.error("Error response data:", error.response.data);
				alert(`Error: ${JSON.stringify(error.response.data)}`);
			} else {
				alert("An error occurred while saving the card.");
			}
		} finally {
			setIsSaving(false); // پایان عملیات ذخیره‌سازی
		}
	};

	useEffect(() => {
		fetchTutorialVideo();
		fetchAllTutorialVideos(); // اضافه کردن این خط
	}, []);

	// Extended ReactQuill configuration with more toolbar options
	const modules = {
		toolbar: [
			// Header and font size
			[{ header: [1, 2, 3, 4, 5, 6, false] }],
			[{ size: [] }],

			// Text style
			["bold", "italic", "underline", "strike"],

			// Blockquotes and code blocks
			["blockquote", "code-block"],

			// Lists (ordered, bullet) and Indent
			[{ list: "ordered" }, { list: "bullet" }],
			[{ indent: "-1" }, { indent: "+1" }],

			// Text direction (e.g. RTL)
			[{ direction: "rtl" }],

			// Align
			[{ align: [] }],

			// Colors
			[{ color: [] }, { background: [] }],

			// Links, images, videos
			["link"],

			// Remove formatting
			["clean"],
		],
	};

	const formats = [
		// Headers
		"header",
		"size",

		// Basic text styles
		"bold",
		"italic",
		"underline",
		"strike",

		// Blockquotes & code blocks
		"blockquote",
		"code-block",

		// Lists, indent
		"list",
		"bullet",
		"indent",

		// Text direction
		"direction",

		// Align
		"align",

		// Colors
		"color",
		"background",

		// Media
		"link",
	];

	return (
		<div className="font-Dana min-h-screen bg-gray-50 text-gray-800 p-4">
			{/* Top Bar */}
			<div className="flex items-center justify-between px-2 py-4 bg-white shadow-md">
				<div className="flex items-center gap-2">
					<button
						onClick={handleSave}
						disabled={isSaving}
						className={`${
							isSaving
								? "bg-gray-500 cursor-not-allowed"
								: "bg-blue-500 hover:bg-blue-600"
						} text-white py-2 px-4 rounded-lg shadow-md transition-colors flex items-center gap-2`}
					>
						{isSaving ? (
							<>
								<div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
								<span>Saving...</span>
							</>
						) : (
							"Save"
						)}
					</button>

					{/* دکمه نمایش ویدیوی آموزشی */}
					<TutorialButton onClick={handleShowTutorialVideo} />
				</div>

				<h1 className="text-lg font-bold text-right flex-grow ml-4">
					Add Flash Cards
				</h1>
			</div>

			{/* Question Section */}
			<div className="mt-6">
				<p className="text-center mb-2 text-gray-800">question</p>
				<div className="flex justify-center">
					<button
						onClick={() => openModal("front")}
						className="w-[400px] py-3 bg-blue-500 text-white text-center rounded-lg shadow-md hover:bg-blue-600 transition-colors"
					>
						Front
					</button>
				</div>

				{/* Icons for adding audio and image */}
				<div className="flex justify-center gap-4 items-center mt-4 px-4">
					{/* Audio Upload */}
					<AudioRecorder
						onAudioRecorded={(blob, side) =>
							setFrontAudioBlob(blob)
						}
						side="front"
					/>

					{/* Image Upload */}
					<ImageUploader
						onImageSelected={(file) => setFrontPhoto(file)}
						side="front"
					/>
				</div>
			</div>

			{/* Answer Section */}
			<div className="mt-6">
				<p className="text-center mb-2 text-gray-800">answer</p>
				<div className="flex justify-center">
					<button
						onClick={() => openModal("back")}
						className="w-[400px] py-3 bg-blue-500 text-white text-center rounded-lg shadow-md hover:bg-blue-600 transition-colors"
					>
						Back
					</button>
				</div>

				{/* Icons for adding audio and image */}
				<div className="flex justify-center gap-4 items-center mt-4 px-4">
					{/* Audio Upload */}
					<AudioRecorder
						onAudioRecorded={(blob, side) => setBackAudioBlob(blob)}
						side="back"
					/>

					{/* Image Upload */}
					<ImageUploader
						onImageSelected={(file) => setBackPhoto(file)}
						side="back"
					/>
				</div>
			</div>

			{/* Hidden Inputs for File Upload */}
			<input
				type="file"
				accept="image/*"
				ref={imageInputRef}
				className="hidden"
				onChange={(e) => handleImageUpload(e, "front")}
			/>
			<input
				type="file"
				accept="audio/*"
				ref={audioInputRef}
				className="hidden"
				onChange={(e) => handleAudioUpload(e, "front")}
			/>

			{/* Modal */}
			{modalVisible && (
				<div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center">
					<div className="bg-white text-gray-800 p-6 rounded-lg shadow-lg w-[90%] max-w-[600px] relative">
						<h2 className="text-xl font-bold mb-4">
							Edit {currentEditing === "front" ? "Front" : "Back"}{" "}
							Text
						</h2>

						{/* Container for ReactQuill with fixed height and scroll */}
						<div className="h-[calc(100vh-400px)] overflow-y-auto">
							<ReactQuill
								value={editorContent}
								onChange={setEditorContent}
								modules={modules}
								formats={formats}
								theme="snow"
								style={{ height: "300px" }}
							/>
						</div>

						{/* Fixed buttons container */}
						<div className="sticky bottom-0 left-0 right-0 bg-white p-4  mt-4 flex justify-end gap-2">
							<button
								onClick={() => setModalVisible(false)}
								className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 transition-colors"
							>
								Cancel
							</button>
							<button
								onClick={handleModalSave}
								className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
							>
								Save
							</button>
						</div>
					</div>
				</div>
			)}

			{/* Modal ویدیوی آموزشی (نمایش خودکار) */}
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
							postData(`videos/video-is-viewed/add-card/`, {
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

export default AddCard;
