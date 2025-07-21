import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
	IoIosArrowBack,
	IoMdRefresh,
	IoMdInformation,
	IoMdCheckmark,
	IoMdClose,
	IoMdCopy,
} from "react-icons/io";
import { MdVideoLibrary, MdError } from "react-icons/md";
import { getData, patchData } from "../../services/api";

const UpdateVideoScreen = () => {
	const navigate = useNavigate();
	const [videoPages, setVideoPages] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState(null);
	const [videoUrls, setVideoUrls] = useState({});
	const [isUpdating, setIsUpdating] = useState({});
	const [updateStatus, setUpdateStatus] = useState({});
	const [showUrlInfo, setShowUrlInfo] = useState({});

	useEffect(() => {
		fetchVideoPages();
	}, []);

	const fetchVideoPages = async () => {
		setIsLoading(true);
		setError(null);
		try {
			const response = await getData("videos/pages/");
			setVideoPages(response);

			// Initialize videoUrls with existing values
			const initialUrls = {};
			response.forEach((page) => {
				initialUrls[page.slug] = "";
			});
			setVideoUrls(initialUrls);
		} catch (error) {
			console.error("Error fetching video pages:", error);
			setError("خطا در دریافت لیست ویدیوها");
		} finally {
			setIsLoading(false);
		}
	};

	const handleVideoUrlChange = (slug, url) => {
		setVideoUrls((prev) => ({
			...prev,
			[slug]: url,
		}));
	};

	const handleSaveClick = async (slug) => {
		const url = videoUrls[slug];
		if (!url) return;

		setIsUpdating((prev) => ({
			...prev,
			[slug]: true,
		}));

		try {
			await patchData(`videos/pages/update/${slug}/`, {
				video_url: url,
				video_title: slug,
			});

			setUpdateStatus((prev) => ({
				...prev,
				[slug]: { success: true },
			}));
		} catch (error) {
			console.error("Error updating video page:", error);
			setUpdateStatus((prev) => ({
				...prev,
				[slug]: { success: false, message: "خطا در ذخیره ویدیو" },
			}));
		} finally {
			setIsUpdating((prev) => ({
				...prev,
				[slug]: false,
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
	};

	const validateUrl = (url) => {
		if (!url) return null;
		if (!url.startsWith("http"))
			return "لینک باید با http یا https شروع شود";
		return null;
	};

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
					<h1 className="text-xl font-bold">بروزرسانی ویدیوها</h1>
				</div>
				<button onClick={fetchVideoPages} className="p-2">
					<IoMdRefresh size={24} />
				</button>
			</div>

			{/* Content with gradient background */}
			<div className="px-4 py-6 bg-gradient-to-b from-blue-50 to-white min-h-screen">
				{isLoading ? (
					<LoadingView />
				) : error ? (
					<ErrorView message={error} onRetry={fetchVideoPages} />
				) : videoPages.length === 0 ? (
					<EmptyView />
				) : (
					<div className="space-y-4">
						{videoPages.map((page) => (
							<VideoPageCard
								key={page.id}
								videoPage={page}
								videoUrl={videoUrls[page.slug] || ""}
								isUpdating={isUpdating[page.slug] || false}
								updateStatus={updateStatus[page.slug]}
								onVideoUrlChange={(url) =>
									handleVideoUrlChange(page.slug, url)
								}
								onSaveClick={() => handleSaveClick(page.slug)}
								showUrlInfo={showUrlInfo[page.slug] || false}
								toggleUrlInfo={() => toggleUrlInfo(page.slug)}
								onCopyClick={() =>
									copyToClipboard(videoUrls[page.slug])
								}
								urlError={validateUrl(videoUrls[page.slug])}
							/>
						))}
					</div>
				)}
			</div>
		</div>
	);
};

const LoadingView = () => (
	<div className="flex flex-col items-center justify-center h-64">
		<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
		<p className="text-lg text-gray-600">در حال بارگذاری لیست ویدیوها...</p>
	</div>
);

const EmptyView = () => (
	<div className="flex flex-col items-center justify-center h-64 text-center px-4">
		<MdVideoLibrary className="text-blue-400 opacity-60 mb-4" size={72} />
		<h2 className="text-xl font-bold mb-2">هیچ ویدیویی یافت نشد</h2>
		<p className="text-gray-600">
			در حال حاضر هیچ ویدیویی برای بروزرسانی وجود ندارد
		</p>
	</div>
);

const ErrorView = ({ message, onRetry }) => (
	<div className="flex flex-col items-center justify-center h-64 text-center px-4">
		<MdError className="text-red-500 mb-4" size={72} />
		<h2 className="text-xl font-bold mb-2">خطا در بارگذاری</h2>
		<p className="text-gray-600 mb-4">{message}</p>
		<button
			onClick={onRetry}
			className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
		>
			<IoMdRefresh size={16} />
			<span>تلاش مجدد</span>
		</button>
	</div>
);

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
}) => {
	const isLandscape = window.innerWidth > window.innerHeight;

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
								>
									<IoMdCopy size={18} />
								</button>
							)}
							<button
								onClick={toggleUrlInfo}
								className="p-1.5 text-blue-500 hover:text-blue-700"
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

export default UpdateVideoScreen;
