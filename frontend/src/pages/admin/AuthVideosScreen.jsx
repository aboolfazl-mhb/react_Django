import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
	IoIosArrowBack,
	IoMdInformation,
	IoMdCheckmark,
	IoMdClose,
	IoMdCopy,
} from "react-icons/io";
import { MdVideoLibrary } from "react-icons/md";
import { patchData } from "../../services/api";

const AuthVideosScreen = () => {
	const navigate = useNavigate();
	const [videoUrls, setVideoUrls] = useState({
		login: "",
		signup: "",
	});
	const [isUpdating, setIsUpdating] = useState({});
	const [updateStatus, setUpdateStatus] = useState({});
	const [showUrlInfo, setShowUrlInfo] = useState({});

	// مشخصات صفحات احراز هویت
	const authPages = [
		{
			id: 1,
			title: "ویدیوی آموزش ورود به سیستم",
			slug: "login",
			content: "ورود به حساب کاربری",
		},
		{
			id: 2,
			title: "ویدیوی آموزش ثبت‌نام",
			slug: "signup",
			content: "ثبت‌نام در سیستم",
		},
	];

	const handleVideoUrlChange = (slug, url) => {
		setVideoUrls((prev) => ({
			...prev,
			[slug]: url,
		}));
	};

	const handleSaveClick = async (page) => {
		const url = videoUrls[page.slug];
		if (!url) return;

		setIsUpdating((prev) => ({
			...prev,
			[page.slug]: true,
		}));

		try {
			await patchData(`videos/pages/update/${page.slug}/`, {
				video_url: url,
				video_title: page.slug,
			});

			setUpdateStatus((prev) => ({
				...prev,
				[page.slug]: { success: true },
			}));

			// نمایش توست یا اعلان موفقیت
			showToast(`درخواست برای ${page.title} ارسال شد`, "success");
		} catch (error) {
			console.error("Error updating video page:", error);
			setUpdateStatus((prev) => ({
				...prev,
				[page.slug]: { success: false, message: "خطا در ذخیره ویدیو" },
			}));
		} finally {
			setIsUpdating((prev) => ({
				...prev,
				[page.slug]: false,
			}));
		}
	};

	const toggleUrlInfo = (slug) => {
		setShowUrlInfo((prev) => ({
			...prev,
			[slug]: !prev[slug],
		}));
	};

	const copyToClipboard = (text) => {
		navigator.clipboard.writeText(text);
		showToast("لینک کپی شد", "info");
	};

	const validateUrl = (url) => {
		if (!url) return null;
		if (!url.startsWith("http"))
			return "لینک باید با http یا https شروع شود";
		return null;
	};

	const showToast = (message, type = "info") => {
		// اینجا می‌توانید از یک کتابخانه توست مثل react-toastify استفاده کنید
		// یا به صورت ساده با useState یک توست پیاده‌سازی کنید
		alert(message);
	};

	const isLandscape = window.innerWidth > window.innerHeight;

	return (
		<div className="min-h-screen bg-gray-50 font-Dana" dir="rtl">
			{/* Header / TopAppBar */}
			<div className="flex items-center px-4 py-3 bg-white shadow-md sticky top-0 z-10">
				<button
					onClick={() => navigate(-1)}
					className="p-2 transform rotate-180"
				>
					<IoIosArrowBack size={24} />
				</button>
				<div className="flex items-center gap-3 flex-1 justify-center ml-8">
					<MdVideoLibrary size={24} />
					<h1 className="text-xl font-bold">
						مدیریت ویدیوهای احراز هویت
					</h1>
				</div>
			</div>

			{/* Content with gradient background */}
			<div className="px-4 py-6 bg-gradient-to-b from-blue-50 to-white min-h-screen">
				<div className="space-y-4">
					{authPages.map((page) => (
						<VideoPageCard
							key={page.id}
							videoPage={page}
							videoUrl={videoUrls[page.slug] || ""}
							isUpdating={isUpdating[page.slug] || false}
							updateStatus={updateStatus[page.slug]}
							onVideoUrlChange={(url) =>
								handleVideoUrlChange(page.slug, url)
							}
							onSaveClick={() => handleSaveClick(page)}
							showUrlInfo={showUrlInfo[page.slug] || false}
							toggleUrlInfo={() => toggleUrlInfo(page.slug)}
							onCopyClick={() =>
								copyToClipboard(videoUrls[page.slug])
							}
							urlError={validateUrl(videoUrls[page.slug])}
							isLandscape={isLandscape}
						/>
					))}
				</div>
			</div>
		</div>
	);
};

const VideoPageCard = ({
	videoPage,
	videoUrl,
	isUpdating,
	updateStatus,
	onVideoUrlChange,
	onSaveClick,
	showUrlInfo,
	toggleUrlInfo,
	onCopyClick,
	urlError,
	isLandscape,
}) => {
	return (
		<div className="bg-white rounded-2xl shadow-md overflow-hidden transition-all duration-300 animate-fadeIn">
			<div
				className={`p-5 ${isLandscape ? "flex items-start gap-4" : ""}`}
			>
				{/* Title Section */}
				<div className={isLandscape ? "w-1/4" : "mb-4"}>
					<h3 className="text-lg font-bold mb-1 line-clamp-2">
						{videoPage.title}
					</h3>
					<p className="text-xs text-gray-500 select-all">
						{videoPage.slug}
					</p>
					<p className="text-sm text-gray-600 mt-2">
						{videoPage.content}
					</p>
				</div>

				{/* URL Section */}
				<div className={isLandscape ? "w-1/2" : "mb-4"}>
					<div className="relative">
						<input
							type="text"
							value={videoUrl}
							onChange={(e) => onVideoUrlChange(e.target.value)}
							placeholder="لینک ویدیو"
							className={`w-full p-3 border ${
								urlError ? "border-red-500" : "border-gray-300"
							} rounded-xl text-right focus:outline-none focus:ring-2 focus:ring-blue-300`}
						/>
						<div className="absolute left-2 top-1/2 transform -translate-y-1/2 flex">
							{videoUrl && (
								<button
									onClick={onCopyClick}
									className="p-1.5 text-blue-500 hover:text-blue-700"
									title="کپی لینک"
								>
									<IoMdCopy size={18} />
								</button>
							)}
							<button
								onClick={toggleUrlInfo}
								className="p-1.5 text-blue-500 hover:text-blue-700"
								title="راهنما"
							>
								<IoMdInformation size={18} />
							</button>
						</div>
					</div>

					{urlError && (
						<p className="text-red-500 text-xs mt-1 mr-1">
							{urlError}
						</p>
					)}

					{showUrlInfo && (
						<div className="mt-2 p-3 bg-blue-50 rounded-lg text-sm">
							<p className="font-bold mb-1">راهنمای درج لینک</p>
							<ul className="text-gray-600 text-xs space-y-1">
								<li>
									• لینک باید با http:// یا https:// شروع شود
								</li>
								<li>
									• لینک باید مستقیماً به فایل ویدیویی اشاره
									کند
								</li>
								<li>• فرمت‌های پشتیبانی شده: MP4، WebM و...</li>
							</ul>
						</div>
					)}
				</div>

				{/* Action Section */}
				<div className={isLandscape ? "w-1/4 text-center" : ""}>
					<button
						onClick={onSaveClick}
						disabled={isUpdating || urlError}
						className={`w-full py-3 rounded-xl font-bold text-white ${
							isUpdating || urlError
								? "bg-blue-300"
								: "bg-blue-500 hover:bg-blue-600"
						} transition-colors`}
					>
						{isUpdating ? (
							<div className="flex justify-center">
								<div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
							</div>
						) : (
							"ذخیره"
						)}
					</button>

					{updateStatus && (
						<div
							className={`mt-3 py-2 px-3 rounded-full flex items-center justify-center gap-2 ${
								updateStatus.success
									? "bg-green-100 text-green-800"
									: "bg-red-100 text-red-800"
							}`}
						>
							{updateStatus.success ? (
								<>
									<div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
										<IoMdCheckmark
											className="text-white"
											size={12}
										/>
									</div>
									<span className="text-xs font-medium">
										ذخیره شد
									</span>
								</>
							) : (
								<>
									<div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
										<IoMdClose
											className="text-white"
											size={12}
										/>
									</div>
									<span className="text-xs font-medium">
										خطا در ذخیره
									</span>
								</>
							)}
						</div>
					)}
				</div>
			</div>
		</div>
	);
};

export default AuthVideosScreen;
