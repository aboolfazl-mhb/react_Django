import { useState, useRef } from "react";
import { MdOutlineAddAPhoto, MdRecordVoiceOver } from "react-icons/md";
import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import axios from "axios"; // Make sure to import axios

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
			console.log("Front Grammar:", frontGrammar);
			console.log("Back Grammar:", backGrammar);

			const formData = new FormData();
			// Add text fields
			formData.append("deckId", deckId.toString());
			formData.append("deck", deckId.toString());
			formData.append("front_grammar", frontGrammar);
			formData.append("back_grammar", backGrammar);

			// Add files if exist
			if (frontPhoto) {
				formData.append("frontPhoto", frontPhoto);
			}
			if (backPhoto) {
				formData.append("backPhoto", backPhoto);
			}
			if (frontVoice) {
				formData.append("frontVoice", frontVoice);
			}
			if (backVoice) {
				formData.append("backVoice", backVoice);
			}

			console.log(formData);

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

			if (response.status === 200 || response.status === 201) {
				alert("Card added successfully!");
				setFrontGrammar("");
				setBackGrammar("");
			} else {
				alert("Error adding card. Please try again.");
			}
		} catch (error) {
			console.error("Error saving card:", error);
			alert("An error occurred while saving the card.");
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
					className="bg-blue-500 text-white py-2 px-4 rounded-lg shadow-md hover:bg-blue-600 transition-colors"
				>
					Save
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
					<button
						className="bg-green-500 p-4 rounded-lg shadow-md hover:bg-green-600 transition-colors"
						onClick={() => audioInputRef.current.click()}
					>
						<MdRecordVoiceOver className="w-7 h-7 mx-auto text-white" />
					</button>
					{/* Image Upload */}
					<button
						className="bg-green-500 p-4 rounded-lg shadow-md hover:bg-green-600 transition-colors"
						onClick={() => imageInputRef.current.click()}
					>
						<MdOutlineAddAPhoto className="w-7 h-7 mx-auto text-white" />
					</button>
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
					<button
						className="bg-green-500 p-4 rounded-lg shadow-md hover:bg-green-600 transition-colors"
						onClick={() => audioInputRef.current.click()}
					>
						<MdRecordVoiceOver className="w-7 h-7 mx-auto text-white" />
					</button>
					{/* Image Upload */}
					<button
						className="bg-green-500 p-4 rounded-lg shadow-md hover:bg-green-600 transition-colors"
						onClick={() => imageInputRef.current.click()}
					>
						<MdOutlineAddAPhoto className="w-7 h-7 mx-auto text-white" />
					</button>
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
					<div className="bg-white text-gray-800 p-6 rounded-lg shadow-lg w-[90%] max-w-[600px]">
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
