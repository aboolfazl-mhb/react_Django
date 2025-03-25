import { useState, useRef } from "react";
import {
	MdOutlineAddAPhoto,
	MdRecordVoiceOver,
	MdMic,
	MdStop,
	MdPlayArrow,
	MdPause,
	MdDelete,
} from "react-icons/md";
import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import axios from "axios"; // Make sure to import axios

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
					className={`p-2 rounded-full ${isRecording ? "bg-red-500" : "bg-blue-500"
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

	const handleImageSelect = (event) => {
		const file = event.target.files[0];
		if (file) {
			// بررسی نوع فایل
			if (!file.type.startsWith("image/")) {
				alert("Please select an image file");
				return;
			}

			// بررسی سایز فایل (مثلاً حداکثر 5MB)
			if (file.size > 5 * 1024 * 1024) {
				alert("File size should be less than 5MB");
				return;
			}

			console.log("Selected image:", file);
			setSelectedImage(file);
			onImageSelected(file, side);

			// Create preview URL
			const reader = new FileReader();
			reader.onloadend = () => {
				setPreviewUrl(reader.result);
			};
			reader.readAsDataURL(file);
		}
	};

	const handleDelete = () => {
		setSelectedImage(null);
		setPreviewUrl(null);
		onImageSelected(null, side);
		if (fileInputRef.current) {
			fileInputRef.current.value = "";
		}
	};

	return (
		<div className="w-auto">
			{" "}
			{/* تغییر از w-full max-w-md به w-auto */}
			{!selectedImage ? (
				<div className="flex items-center gap-2 bg-gray-100 p-2 rounded-lg">
					<button
						onClick={() => fileInputRef.current.click()}
						className="p-2 rounded-full bg-blue-500 text-white"
					>
						<MdOutlineAddAPhoto size={24} />
					</button>
					<span className="text-sm text-gray-600">افزودن تصویر</span>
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
					{" "}
					{/* اضافه کردن عرض ثابت */}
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
				<button
					onClick={handleSave}
					disabled={isSaving}
					className={`${isSaving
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
							Edit {currentEditing === "front" ? "Front" : "Back"} Text
						</h2>

						{/* Container for ReactQuill with fixed height and scroll */}
						<div className="h-[calc(100vh-400px)] overflow-y-auto">
							<ReactQuill
								value={editorContent}
								onChange={setEditorContent}
								modules={modules}
								formats={formats}
								theme="snow"
								style={{ height: '300px' }}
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
		</div>
	);
}

export default AddCard;
