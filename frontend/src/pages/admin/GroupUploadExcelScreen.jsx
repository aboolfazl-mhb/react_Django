import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { IoIosArrowBack } from "react-icons/io";
import axios from "axios";

const GroupUploadExcelScreen = () => {
	const navigate = useNavigate();
	const { id } = useParams();

	const [deckName, setDeckName] = useState("");
	const [selectedFile, setSelectedFile] = useState(null);
	const [isSpellingMode, setIsSpellingMode] = useState(false);
	const [isLoading, setIsLoading] = useState(false);
	const [error, setError] = useState(null);

	const handleFileChange = (e) => {
		if (e.target.files && e.target.files[0]) {
			setSelectedFile(e.target.files[0]);
		}
	};

	const handleUpload = async (e) => {
		e.preventDefault();
		if (!deckName || !selectedFile) {
			alert("لطفا تمامی مقادیر را وارد کنید");
			return;
		}

		// اضافه کردن #W# اگر در حالت املا باشد
		const finalDeckName = isSpellingMode ? `#W#${deckName}` : deckName;

		setIsLoading(true);
		setError(null);

		try {
			const formData = new FormData();
			formData.append("deck_name", finalDeckName);
			formData.append("group_ids", id); // تغییر به group_ids مطابق API کاتلین

			// اضافه کردن فایل بدون مشخص کردن نام فیلد (مطابق با API کاتلین)
			// یا با نام excel_file (مطابق با کد موفق)
			formData.append("excel_file", selectedFile);

			const authToken = localStorage.getItem("authToken");

			console.log("FormData entries:");
			for (let pair of formData.entries()) {
				console.log(pair[0] + ": " + pair[1]);
			}

			const response = await axios.post(
				"https://apiweb.flashcardleitner.com/api/leitner/upload-excel/",
				formData,
				{
					headers: {
						"Content-Type": "multipart/form-data",
						Authorization: `Bearer ${authToken}`,
					},
				}
			);

			if (response.status === 200 || response.status === 201) {
				alert("فایل با موفقیت ارسال شد");
				navigate(-1);
			} else {
				setError("خطا در ارسال فایل");
			}
		} catch (error) {
			setError("خطا در ارسال فایل");
			console.error("Error uploading file:", error);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="min-h-screen bg-gray-50 font-Dana">
			{/* Header / TopAppBar */}
			<div className="flex items-center px-4 py-3 bg-white shadow-sm">
				<button onClick={() => navigate(-1)} className="p-2">
					<IoIosArrowBack size={24} />
				</button>
				<h1 className="text-xl font-medium flex-1 text-center mr-8">
					آپلود فایل اکسل گروه
				</h1>
			</div>

			{/* Content */}
			<div className="px-4 py-6 flex flex-col items-center">
				<form className="w-full max-w-md" onSubmit={handleUpload}>
					{/* Deck Name Field */}
					<div className="mb-5">
						<label className="block text-gray-700 mb-2">
							نام فصل
						</label>
						<input
							type="text"
							value={deckName}
							onChange={(e) => setDeckName(e.target.value)}
							className="w-full p-3 border border-gray-300 rounded-lg text-right"
							placeholder="نام فصل را وارد کنید"
						/>
					</div>

					{/* Deck Type Selector */}
					<div
						className={`mb-5 p-4 rounded-lg ${
							isSpellingMode ? "bg-red-50" : "bg-green-50"
						}`}
					>
						<p className="text-center font-semibold mb-3">
							نوع فصل:
						</p>
						<div className="flex items-center justify-between">
							<span
								className={`${
									!isSpellingMode
										? "text-green-600 font-semibold"
										: "text-gray-500"
								}`}
							>
								مرور لغت
							</span>

							<label className="relative inline-flex items-center cursor-pointer">
								<input
									type="checkbox"
									className="sr-only peer"
									checked={isSpellingMode}
									onChange={() =>
										setIsSpellingMode(!isSpellingMode)
									}
								/>
								<div
									className={`w-11 h-6 rounded-full peer ${
										isSpellingMode
											? 'bg-red-200 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[""] after:absolute after:top-[2px] after:left-[2px] after:bg-red-500 after:border-red-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all'
											: 'bg-green-200 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[""] after:absolute after:top-[2px] after:right-[2px] after:bg-green-500 after:border-green-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all'
									}`}
								></div>
							</label>

							<span
								className={`${
									isSpellingMode
										? "text-red-600 font-semibold"
										: "text-gray-500"
								}`}
							>
								املا کلمات
							</span>
						</div>
					</div>

					{/* File Upload */}
					<div className="mb-5">
						<button
							type="button"
							onClick={() =>
								document.getElementById("excelFile").click()
							}
							className="w-full p-3 text-center bg-blue-500 text-white rounded-md cursor-pointer hover:bg-blue-600 transition-colors"
						>
							انتخاب فایل اکسل
						</button>
						<input
							id="excelFile"
							type="file"
							accept=".xls,.xlsx"
							className="hidden"
							onChange={handleFileChange}
						/>
						{selectedFile && (
							<p className="mt-2 text-sm text-gray-600 text-center">
								فایل انتخاب‌شده: {selectedFile.name}
							</p>
						)}
					</div>

					{/* Upload Button */}
					<button
						type="submit"
						disabled={isLoading || !deckName || !selectedFile}
						className={`w-full py-3 rounded-lg text-white font-medium ${
							isLoading || !deckName || !selectedFile
								? "bg-gray-400"
								: "bg-blue-500 hover:bg-blue-600"
						}`}
					>
						{isLoading ? "در حال ارسال..." : "ارسال"}
					</button>

					{/* Error Message */}
					{error && (
						<div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg text-center">
							{error}
						</div>
					)}
				</form>
			</div>
		</div>
	);
};

export default GroupUploadExcelScreen;
