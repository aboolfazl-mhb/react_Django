import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
// files
import axios from "axios";

const UploadExcel = () => {
	const navigate = useNavigate();
	const [selectedFile, setSelectedFile] = useState(null); // State for the selected Excel file
	const [chapterName, setChapterName] = useState(""); // State for the chapter name
	const [isLoading, setIsLoading] = useState(false); // Loading state

	// Handle form submission
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!selectedFile || !chapterName) {
			alert("لطفاً نام فصل و فایل اکسل را انتخاب کنید.");
			return;
		}

		// Prepare form data
		const formData = new FormData();
		formData.append("excel_file", selectedFile);
		formData.append("deck_name", chapterName);

		const authToken = localStorage.getItem("authToken"); // Assuming you store the token in localStorage

		try {
			setIsLoading(true);
			const response = await axios.post(
				`https://apiweb.flashcardleitner.com/api/leitner/upload-excel/`,
				formData,
				{
					headers: {
						"Content-Type": "multipart/form-data",
						Authorization: `Bearer ${authToken}`,
					},
				}
			);

			if (response.status === 200 || response.status === 201) {
				alert("فایل با موفقیت آپلود شد!");
			} else {
				alert("خطایی رخ داده است. لطفاً دوباره تلاش کنید.");
			}
		} catch (error) {
			console.error("Upload failed:", error);
			alert("خطایی در ارسال درخواست رخ داد.");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="font-Dana min-h-screen bg-[#0f130d] text-white p-4">
			{/* Top Bar */}
			<div className="flex items-center justify-end px-4 py-3 bg-[#192017]">
				<h1 className="text-lg font-bold">آپلود فایل اکسل</h1>
			</div>

			{/* Content */}
			<form
				className="flex flex-col items-center justify-center mt-12"
				onSubmit={handleSubmit}
			>
				{/* Chapter Name Input */}
				<input
					type="text"
					placeholder="نام فصل"
					className="w-full max-w-md p-3 bg-[#0f130d] border border-[#98a399] rounded-md text-right text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#98a399]"
					value={chapterName}
					onChange={(e) => setChapterName(e.target.value)}
				/>

				<div className="mt-6 w-full max-w-md">
					{/* File Selection Button */}
					<label
						htmlFor="excelFile"
						className="block w-full p-3 text-center bg-[#98a399] text-[#0f130d] rounded-md cursor-pointer hover:bg-[#a8b4a6]"
					>
						انتخاب فایل اکسل
					</label>
					<input
						id="excelFile"
						type="file"
						accept=".xls,.xlsx"
						className="hidden"
						onChange={(e) => setSelectedFile(e.target.files[0])}
					/>
				</div>

				{/* Display Selected File */}
				{selectedFile && (
					<p className="mt-3 text-sm text-gray-400">
						فایل انتخاب‌شده: {selectedFile.name}
					</p>
				)}

				{/* Submit Button */}
				<button
					type="submit"
					disabled={isLoading}
					className={`mt-6 w-full max-w-md p-3 text-center text-[#0f130d] rounded-md ${
						isLoading
							? "bg-gray-500 cursor-not-allowed"
							: "bg-[#98a399] hover:bg-[#a8b4a6]"
					}`}
				>
					{isLoading ? "در حال ارسال..." : "ارسال"}
				</button>
			</form>
		</div>
	);
};

export default UploadExcel;
