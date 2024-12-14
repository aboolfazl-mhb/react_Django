import React, { useState } from "react";
import { useSearchParams, useNavigate, useLocation } from "react-router-dom";
import "react-quill/dist/quill.snow.css";
import ReactQuill from "react-quill";

// In TextEditor.js
const TextEditor = () => {
	const [searchParams] = useSearchParams();
	const navigate = useNavigate();
	const location = useLocation();

	const type = searchParams.get("type"); // "front" or "back"
	const deckId = searchParams.get("deckId");
	const initialContent = searchParams.get("content") || "";

	const [text, setText] = useState(initialContent);

	const handleSave = () => {
		const currentGrammar = text; // Text being edited in the current editor

		navigate(`/add-card?deckId=${deckId}`, {
			state: {
				...location.state, // Preserve the entire state
				frontGrammar:
					type === "front"
						? currentGrammar
						: location.state?.frontGrammar || "",
				backGrammar:
					type === "back"
						? currentGrammar
						: location.state?.backGrammar || "",
			},
		});
	};

	return (
		<div className="font-Dana min-h-screen bg-[#0f130d] text-white p-4">
			{/* Top Bar */}
			<div className="flex items-center justify-between px-4 py-3 bg-[#90C78B] text-black rounded-md">
				<button
					onClick={handleSave}
					className="bg-black text-white py-2 px-4 rounded-lg shadow-md hover:bg-gray-800"
				>
					Save
				</button>
				<h1 className="text-lg font-bold text-right">
					{type === "front" ? "Front" : "Back"}
				</h1>
			</div>

			{/* Text Editor */}
			<div className="mt-4">
				<ReactQuill
					theme="snow"
					value={text}
					onChange={setText}
					className="bg-white text-black rounded-lg h-[400px] overflow-hidden"
					style={{ height: "400px" }} // Increase height
				/>
			</div>
		</div>
	);
};

export default TextEditor;
