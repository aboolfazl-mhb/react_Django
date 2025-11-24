// src/pages/EditCard.jsx
import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import {
	MdOutlineAddAPhoto,
	MdRecordVoiceOver,
	MdMic,
	MdStop,
	MdPlayArrow,
	MdPause,
	MdDelete,
} from "react-icons/md";
import { getData, patchData } from "../../services/api";

// --- AudioRecorder Component ---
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

// --- ImageUploader Component (Updated with Paste & Drag-Drop) ---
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

	// مدیریت کپی-پیست (CTRL+V)
	useEffect(() => {
		const handlePaste = (e) => {
			// فقط زمانی که تصویری انتخاب نشده است عمل کند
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

		// اضافه کردن event listener
		document.addEventListener("paste", handlePaste);

		// پاکسازی
		return () => {
			document.removeEventListener("paste", handlePaste);
		};
	}, [selectedImage]);

	return (
		<div className="w-auto">
			{!selectedImage ? (
				<div
					ref={dropAreaRef}
					className="flex flex-col items-center gap-2 bg-gray-100 p-4 rounded-lg border-2 border-dashed border-gray-300 transition-colors cursor-pointer hover:bg-gray-200"
					onClick={() => fileInputRef.current.click()}
					onDragOver={handleDragOver}
					onDragLeave={handleDragLeave}
					onDrop={handleDrop}
				>
					<button className="p-2 rounded-full bg-blue-500 text-white pointer-events-none">
						<MdOutlineAddAPhoto size={24} />
					</button>
					<div className="text-center pointer-events-none">
						<span className="text-sm text-gray-600 block">
							افزودن تصویر
						</span>
						<span className="text-xs text-gray-500 block mt-1">
							تصویر را بکشید و رها کنید یا Paste (Ctrl+V) کنید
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
						onClick={(e) => {
							e.stopPropagation();
							handleDelete();
						}}
						className="absolute top-2 right-2 p-2 rounded-full bg-red-500 text-white shadow-lg hover:bg-red-600 transition-colors"
					>
						<MdDelete size={20} />
					</button>
				</div>
			)}
		</div>
	);
};

// --- EditCard Main Component ---
function EditCard() {
	const navigate = useNavigate();
	const { cardId } = useParams();
	const [cardData, setCardData] = useState(null);
	const [frontContent, setFrontContent] = useState("");
	const [backContent, setBackContent] = useState("");
	const [modalVisible, setModalVisible] = useState(false);
	const [currentEditing, setCurrentEditing] = useState("front");
	const [editorContent, setEditorContent] = useState("");

	// Ref ها برای آپلود فایل (اختیاری - چون کامپوننت‌های فرزند هندل می‌کنند)
	// اما اگر بخواهید از بیرون کنترل کنید، می‌توانید نگه دارید
	const audioInputRef = useRef(null);

	const [frontImage, setFrontImage] = useState(null);
	const [frontAudio, setFrontAudio] = useState(null);
	const [backImage, setBackImage] = useState(null);
	const [backAudio, setBackAudio] = useState(null);

	const [frontAudioBlob, setFrontAudioBlob] = useState(null);
	const [backAudioBlob, setBackAudioBlob] = useState(null);
	const [isSaving, setIsSaving] = useState(false);

	useEffect(() => {
		const fetchCardData = async () => {
			try {
				const response = await getData(`leitner/cards/${cardId}/`);
				setCardData(response);
				setFrontContent(response.front_grammar);
				setBackContent(response.back_grammar);
			} catch (error) {
				console.error("Error fetching card:", error);
				navigate(-1);
			}
		};

		fetchCardData();
	}, [cardId]);

	// توابع هندل آپلود صوتی از طریق اینپوت فایل مخفی (اگر نیاز شد)
	const handleAudioUpload = (e, side) => {
		const file = e.target.files[0];
		if (file) {
			if (side === "front") {
				setFrontAudio(file);
			} else {
				setBackAudio(file);
			}
		}
	};

	const handleSave = async () => {
		try {
			setIsSaving(true);
			console.log("Preparing form data...");
			const formData = new FormData();

			// Basic fields
			formData.append("front_grammar", frontContent);
			formData.append("back_grammar", backContent);

			// Handle front photo
			if (frontImage) {
				formData.append("front_photo", frontImage, frontImage.name);
				console.log("Front photo added:", frontImage);
			}

			// Handle back photo
			if (backImage) {
				formData.append("back_photo", backImage, backImage.name);
				console.log("Back photo added:", backImage);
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

			console.log("Sending request...");
			const response = await axios.patch(
				`https://apiweb.flashcardleitner.com/api/leitner/cards/${cardId}/`,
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
				// ذخیره اطلاعات در localStorage
				localStorage.setItem(
					`editedCard_${cardId}`,
					JSON.stringify({
						...response.data,
						front_grammar: frontContent,
						back_grammar: backContent,
					})
				);

				alert("Card updated successfully!");
				navigate(-1);
			}
		} catch (error) {
			console.error("Error updating card:", error);
			if (error.response) {
				console.error("Error response data:", error.response.data);
				alert(`Error: ${JSON.stringify(error.response.data)}`);
			} else {
				alert("An error occurred while updating the card.");
			}
		} finally {
			setIsSaving(false);
		}
	};

	const openModal = (side) => {
		setCurrentEditing(side);
		setEditorContent(side === "front" ? frontContent : backContent);
		setModalVisible(true);
	};

	const handleModalSave = () => {
		if (currentEditing === "front") {
			setFrontContent(editorContent);
		} else {
			setBackContent(editorContent);
		}
		setModalVisible(false);
	};

	// Extended ReactQuill configuration
	const modules = {
		toolbar: [
			[{ header: [1, 2, 3, 4, 5, 6, false] }],
			[{ size: [] }],
			["bold", "italic", "underline", "strike"],
			["blockquote", "code-block"],
			[{ list: "ordered" }, { list: "bullet" }],
			[{ indent: "-1" }, { indent: "+1" }],
			[{ direction: "rtl" }],
			[{ align: [] }],
			[{ color: [] }, { background: [] }],
			["link"],
			["clean"],
		],
	};

	const formats = [
		"header",
		"size",
		"bold",
		"italic",
		"underline",
		"strike",
		"blockquote",
		"code-block",
		"list",
		"bullet",
		"indent",
		"direction",
		"align",
		"color",
		"background",
		"link",
	];

	return (
		<div className="font-Dana min-h-screen bg-[#0f130d] text-white p-4">
			{/* Top Bar */}
			<div className="flex items-center justify-between px-2 py-4 bg-[#192017]">
				<button
					onClick={handleSave}
					disabled={isSaving}
					className={`${
						isSaving
							? "bg-gray-500 cursor-not-allowed"
							: "bg-[#90C78B] hover:bg-[#80B87C]"
					} text-black py-2 px-4 rounded-lg shadow-md transition-colors flex items-center gap-2`}
				>
					{isSaving ? (
						<>
							<div className="animate-spin rounded-full h-4 w-4 border-2 border-black border-t-transparent"></div>
							<span>Saving...</span>
						</>
					) : (
						"Save"
					)}
				</button>

				<h1 className="text-lg font-bold text-right flex-grow">
					Edit Flash Cards
				</h1>
			</div>

			{/* Question Section */}
			<div className="mt-6">
				<p className="text-center mb-2">question</p>
				<div className="flex justify-center">
					<button
						onClick={() => openModal("front")}
						className="w-[400px] py-3 bg-[#90C78B] text-black text-center rounded-lg shadow-md hover:bg-[#80B87C]"
					>
						Front
					</button>
				</div>

				{/* Icons for adding audio and image */}
				<div className="flex justify-center gap-4 items-center mt-4 px-4">
					<AudioRecorder
						onAudioRecorded={(blob) => setFrontAudioBlob(blob)}
						side="front"
					/>
					{/* ImageUploader Updated with Drag & Drop & Paste */}
					<ImageUploader
						onImageSelected={(file) => setFrontImage(file)}
						side="front"
					/>
				</div>
			</div>

			{/* Answer Section */}
			<div className="mt-6">
				<p className="text-center mb-2">answer</p>
				<div className="flex justify-center">
					<button
						onClick={() => openModal("back")}
						className="w-[400px] py-3 bg-[#90C78B] text-black text-center rounded-lg shadow-md hover:bg-[#80B87C]"
					>
						Back
					</button>
				</div>
				{/* Icons for adding audio and image */}
				<div className="flex justify-center gap-4 items-center mt-4 px-4">
					<AudioRecorder
						onAudioRecorded={(blob) => setBackAudioBlob(blob)}
						side="back"
					/>
					{/* ImageUploader Updated with Drag & Drop & Paste */}
					<ImageUploader
						onImageSelected={(file) => setBackImage(file)}
						side="back"
					/>
				</div>
			</div>

			{/* Hidden Inputs for File Upload (Audio Only now, image handled by component) */}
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
					<div className="bg-white text-black p-6 rounded-lg shadow-lg w-[90%] max-w-[600px]">
						<h2 className="text-xl font-bold mb-4">
							Edit {currentEditing === "front" ? "Front" : "Back"}{" "}
							Text
						</h2>
						<ReactQuill
							value={editorContent}
							onChange={setEditorContent}
							modules={modules}
							formats={formats}
							theme="snow"
							style={{ height: "400px" }}
						/>
						<div className="mt-20 flex justify-end gap-2">
							<button
								onClick={() => setModalVisible(false)}
								className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
							>
								Cancel
							</button>
							<button
								onClick={handleModalSave}
								className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
							>
								Save
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}

export default EditCard;
