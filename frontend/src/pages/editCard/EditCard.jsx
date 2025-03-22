// src/pages/EditCard.jsx
import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { MdRecordVoiceOver, MdOutlineAddAPhoto } from "react-icons/md";
import { getData, patchData } from "../../services/api";

function EditCard() {
	const navigate = useNavigate();
	const { cardId } = useParams();
	const [cardData, setCardData] = useState(null);
	const [frontContent, setFrontContent] = useState("");
	const [backContent, setBackContent] = useState("");
	const [modalVisible, setModalVisible] = useState(false);
	const [currentEditing, setCurrentEditing] = useState("front");
	const [editorContent, setEditorContent] = useState("");

	const imageInputRef = useRef(null);
	const audioInputRef = useRef(null);

	const [frontImage, setFrontImage] = useState(null);
	const [frontAudio, setFrontAudio] = useState(null);
	const [backImage, setBackImage] = useState(null);
	const [backAudio, setBackAudio] = useState(null);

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

	const handleImageUpload = (e, side) => {
		const file = e.target.files[0];
		if (file) {
			if (side === "front") {
				setFrontImage(file);
			} else {
				setBackImage(file);
			}
		}
	};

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
			const formData = new FormData();
			formData.append("front_grammar", frontContent);
			formData.append("back_grammar", backContent);

			// اضافه کردن فایل‌های جدید اگر انتخاب شده باشند
			if (frontImage) formData.append("front_photo", frontImage);
			if (frontAudio) formData.append("front_voice", frontAudio);
			if (backImage) formData.append("back_photo", backImage);
			if (backAudio) formData.append("back_voice", backAudio);

			const response = await patchData(
				`leitner/cards/${cardId}/`,
				formData
			);

			console.log(response);

			if (response) {
				localStorage.setItem(
					`editedCard_${cardId}`,
					JSON.stringify(response)
				);
				alert("کارت با موفقیت ویرایش شد");
				navigate(-1);
				// اضافه کردن یک تایمر کوتاه برای رفرش صفحه بعد از navigate
				setTimeout(() => {
					window.location.reload();
				}, 100);
			}
		} catch (error) {
			console.error("Error updating card:", error);
			alert("خطا در ویرایش کارت");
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

export default EditCard;
