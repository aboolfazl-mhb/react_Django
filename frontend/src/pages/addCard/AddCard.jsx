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

	const handleImageUpload = (event, side) => {
		const file = event.target.files[0];
		if (side === "front") {
			setFrontPhoto(file);
		} else {
			setBackPhoto(file);
		}
	};

	const handleAudioUpload = (event, side) => {
		const file = event.target.files[0];
		if (side === "front") {
			setFrontVoice(file);
		} else {
			setBackVoice(file);
		}
	};

	const openModal = (type) => {
		// Open the modal and load the appropriate grammar content
		setCurrentEditing(type);
		setEditorContent(type === "front" ? frontGrammar : backGrammar);
		setModalVisible(true);
	};

	const handleModalSave = () => {
		// Save the content from the editor to the respective grammar state
		if (currentEditing === "front") {
			setFrontGrammar(editorContent);
		} else if (currentEditing === "back") {
			setBackGrammar(editorContent);
		}
		setModalVisible(false);
	};

	const handleSave = async () => {
		try {
			console.log("Front Grammar:", frontGrammar);
			console.log("Back Grammar:", backGrammar);

			const formData = new FormData();

			// Add text fields to the FormData
			formData.append("deckId", deckId.toString());
			formData.append("deck", deckId.toString());
			formData.append("front_grammar", frontGrammar);
			formData.append("back_grammar", backGrammar);

			// Add files to the FormData if they exist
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

			// Send the request to the backend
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

	const modules = {
		toolbar: [
			[{ size: [] }],
			["bold", "italic", "underline"],
			[{ color: [] }, { background: [] }],
			["clean"],
		],
	};

	const formats = [
		"header",
		"bold",
		"italic",
		"underline",
		"strike",
		"color",
		"background",
		"font",
		"size",
		"align",
	];

	return (
		<div className="font-Dana min-h-screen bg-[#0f130d] text-white p-4">
			{/* Top Bar */}
			<div className="flex items-center justify-between px-2 py-4 bg-[#192017]">
				<button
					onClick={handleSave}
					className="bg-[#90C78B] text-black py-2 px-4 rounded-lg shadow-md hover:bg-[#80B87C]"
				>
					Save
				</button>
				<h1 className="text-lg font-bold text-right flex-grow">
					Add Flash Cards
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
					{/* Audio Upload */}
					<button
						className="bg-[#90C78B] p-4 rounded-lg shadow-md hover:bg-[#80B87C]"
						onClick={() => audioInputRef.current.click()} // Trigger file input for audio
					>
						<MdRecordVoiceOver className="w-7 h-7 mx-auto text-black" />
					</button>
					{/* Image Upload */}
					<button
						className="bg-[#90C78B] p-4 rounded-lg shadow-md hover:bg-[#80B87C]"
						onClick={() => imageInputRef.current.click()} // Trigger file input for image
					>
						<MdOutlineAddAPhoto className="w-7 h-7 mx-auto text-black" />
					</button>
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
					{/* Audio Upload */}
					<button
						className="bg-[#90C78B] p-4 rounded-lg shadow-md hover:bg-[#80B87C]"
						onClick={() => audioInputRef.current.click()} // Trigger file input for audio
					>
						<MdRecordVoiceOver className="w-7 h-7 mx-auto text-black" />
					</button>
					{/* Image Upload */}
					<button
						className="bg-[#90C78B] p-4 rounded-lg shadow-md hover:bg-[#80B87C]"
						onClick={() => imageInputRef.current.click()} // Trigger file input for image
					>
						<MdOutlineAddAPhoto className="w-7 h-7 mx-auto text-black" />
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

export default AddCard;
