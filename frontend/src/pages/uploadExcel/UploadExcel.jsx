import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { IoArrowBack } from "react-icons/io5";

const UploadExcel = () => {
	const navigate = useNavigate();
	const [selectedFile, setSelectedFile] = useState(null);
	const [chapterName, setChapterName] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [isSpellingMode, setIsSpellingMode] = useState(false); // حالت املا کلمات

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!selectedFile || !chapterName) {
			alert("Please enter chapter name and select Excel file.");
			return;
		}

		// اضافه کردن پیشوند #W# در حالت املا
		const finalChapterName = isSpellingMode
			? `#W#${chapterName}`
			: chapterName;

		const formData = new FormData();
		formData.append("excel_file", selectedFile);
		formData.append("deck_name", finalChapterName);

		const authToken = localStorage.getItem("authToken");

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
				alert("File uploaded successfully!");
				navigate(-1); // بازگشت به صفحه قبل پس از موفقیت
			} else {
				alert("An error occurred. Please try again.");
			}
		} catch (error) {
			console.error("Upload failed:", error);
			alert("Error sending request.");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="font-Dana min-h-screen bg-gray-50 text-gray-800">
			{/* Top Bar */}
			<div className="flex items-center justify-between px-4 py-3 bg-white shadow-md">
				<button
					onClick={() => navigate(-1)}
					className="p-2 rounded-full hover:bg-gray-100"
				>
					<IoArrowBack size={20} />
				</button>
				<h1 className="text-lg font-bold">آپلود فایل اکسل</h1>
			</div>

			{/* Content */}
			<div className="flex justify-center mt-12">
				<form
					className="flex flex-col w-full max-w-md px-4"
					onSubmit={handleSubmit}
				>
					{/* Chapter Name Input */}
					<input
						type="text"
						placeholder="نام فصل"
						className="w-full p-3 
              bg-white border border-gray-300 
              rounded-md text-right text-gray-800 
              placeholder-gray-400 
              focus:outline-none focus:ring-2 
              focus:ring-blue-300"
						value={chapterName}
						onChange={(e) => setChapterName(e.target.value)}
					/>

					<div className="mt-5"></div>

					{/* Type Selection Card */}
					<div
						className={`w-full p-4 rounded-xl shadow-sm ${
							isSpellingMode ? "bg-red-50" : "bg-green-50"
						}`}
					>
						<h3 className="text-center font-semibold mb-3">
							نوع فصل:
						</h3>
						<div className="flex items-center justify-between">
							<span
								className={`${
									!isSpellingMode
										? "font-semibold text-green-700"
										: "text-gray-500"
								}`}
							>
								مرور لغت
							</span>

							{/* Switch Component */}
							<div
								className={`relative inline-flex h-6 w-12 items-center rounded-full transition-colors ${
									isSpellingMode
										? "bg-red-200"
										: "bg-green-200"
								}`}
								onClick={() =>
									setIsSpellingMode(!isSpellingMode)
								}
							>
								<span
									className={`inline-block h-5 w-5 transform rounded-full transition-transform ${
										isSpellingMode
											? "translate-x-7 bg-red-500"
											: "translate-x-1 bg-green-500"
									}`}
								/>
							</div>

							<span
								className={`${
									isSpellingMode
										? "font-semibold text-red-600"
										: "text-gray-500"
								}`}
							>
								املا کلمات
							</span>
						</div>
					</div>

					<div className="mt-4"></div>

					{/* File Selection Button */}
					<button
						type="button"
						onClick={() =>
							document.getElementById("excelFile").click()
						}
						className="w-full p-3 text-center bg-blue-500 text-white 
              rounded-md cursor-pointer hover:bg-blue-600 transition-colors"
					>
						انتخاب فایل اکسل
					</button>
					<input
						id="excelFile"
						type="file"
						accept=".xls,.xlsx"
						className="hidden"
						onChange={(e) => setSelectedFile(e.target.files[0])}
					/>

					{/* Display Selected File */}
					{selectedFile && (
						<p className="mt-3 text-sm text-gray-600 text-center">
							فایل انتخاب‌شده: {selectedFile.name}
						</p>
					)}

					{/* Submit Button */}
					<button
						type="submit"
						disabled={isLoading}
						className={`mt-6 w-full p-3 text-center rounded-md 
              text-white transition-colors 
              ${
					isLoading
						? "bg-gray-400 cursor-not-allowed"
						: "bg-blue-500 hover:bg-blue-600"
				}`}
					>
						{isLoading ? "در حال ارسال..." : "ارسال"}
					</button>

					{/* Loading Indicator */}
					{isLoading && (
						<div className="flex justify-center mt-4">
							<div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
						</div>
					)}
				</form>
			</div>
		</div>
	);
};

export default UploadExcel;
