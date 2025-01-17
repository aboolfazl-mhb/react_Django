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
		<div className="font-Dana min-h-screen bg-gray-50 text-gray-800">
			{/* Top Bar */}
			<div className="flex items-center justify-end px-4 py-3 bg-white shadow-md">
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
					className="w-full max-w-md p-3 
                     bg-white border border-gray-300 
                     rounded-md text-right text-gray-800 
                     placeholder-gray-400 
                     focus:outline-none focus:ring-2 
                     focus:ring-blue-300"
					value={chapterName}
					onChange={(e) => setChapterName(e.target.value)}
				/>

				<div className="mt-6 w-full max-w-md">
					{/* File Selection Button */}
					<label
						htmlFor="excelFile"
						className="block w-full p-3 text-center bg-blue-500 text-white 
                       rounded-md cursor-pointer hover:bg-blue-600 transition-colors"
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
					<p className="mt-3 text-sm text-gray-600">
						فایل انتخاب‌شده: {selectedFile.name}
					</p>
				)}

				{/* Submit Button */}
				<button
					type="submit"
					disabled={isLoading}
					className={`mt-6 w-full max-w-md p-3 text-center rounded-md 
                      text-white transition-colors 
                      ${
							isLoading
								? "bg-gray-400 cursor-not-allowed"
								: "bg-blue-500 hover:bg-blue-600"
						}`}
				>
					{isLoading ? "در حال ارسال..." : "ارسال"}
				</button>
			</form>
		</div>
	);
};

export default UploadExcel;
