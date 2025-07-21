import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
	IoIosArrowBack,
	IoMdRefresh,
	IoMdAdd,
	IoMdFolder,
	IoMdCopy,
	IoMdOpen,
	IoMdLink,
	IoMdClose,
	IoMdCheckmark,
	IoMdInformation,
} from "react-icons/io";
import { MdError, MdFolderOff } from "react-icons/md";
import { getData, postData } from "../../services/api";

const VideoFoldersScreen = () => {
	const navigate = useNavigate();
	const [videoFolders, setVideoFolders] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState(null);
	const [showAddDialog, setShowAddDialog] = useState(false);
	const [newFolderName, setNewFolderName] = useState("");
	const [newUrlLink, setNewUrlLink] = useState("");
	const [isAddingFolder, setIsAddingFolder] = useState(false);
	const [addFolderStatus, setAddFolderStatus] = useState(null);
	const [toast, setToast] = useState({ show: false, message: "", type: "" });

	useEffect(() => {
		loadVideoFolders();
	}, []);

	useEffect(() => {
		if (toast.show) {
			const timer = setTimeout(() => {
				setToast({ ...toast, show: false });
			}, 3000);
			return () => clearTimeout(timer);
		}
	}, [toast]);

	const loadVideoFolders = async () => {
		setIsLoading(true);
		setError(null);
		try {
			const response = await getData("videos/folder/");
			setVideoFolders(response);
		} catch (error) {
			console.error("Error fetching video folders:", error);
			setError("خطا در دریافت لیست پوشه‌ها");
		} finally {
			setIsLoading(false);
		}
	};

	const handleAddVideoFolder = async () => {
		if (!newFolderName.trim() || !newUrlLink.trim()) {
			setAddFolderStatus({
				success: false,
				message: "لطفاً همه فیلدها را پر کنید",
			});
			return;
		}

		if (!isValidUrl(newUrlLink)) {
			setAddFolderStatus({
				success: false,
				message: "لینک وارد شده معتبر نیست",
			});
			return;
		}

		setIsAddingFolder(true);
		setAddFolderStatus(null);

		try {
			await postData("videos/folder/", {
				folder_name: newFolderName,
				url_link: newUrlLink,
			});

			setAddFolderStatus({ success: true });
			setToast({
				show: true,
				message: "پوشه با موفقیت اضافه شد",
				type: "success",
			});
			setShowAddDialog(false);
			setNewFolderName("");
			setNewUrlLink("");
			loadVideoFolders();
		} catch (error) {
			console.error("Error adding video folder:", error);
			setAddFolderStatus({
				success: false,
				message: "خطا در افزودن پوشه ویدیویی",
			});
		} finally {
			setIsAddingFolder(false);
		}
	};

	const handleOpenUrl = (url) => {
		window.open(url, "_blank");
	};

	const copyToClipboard = (text) => {
		navigator.clipboard.writeText(text);
		setToast({ show: true, message: "لینک کپی شد", type: "info" });
	};

	const isValidUrl = (url) => {
		try {
			const parsedUrl = new URL(url);
			return (
				parsedUrl.protocol === "http:" ||
				parsedUrl.protocol === "https:"
			);
		} catch (e) {
			return false;
		}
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
					<IoMdFolder size={24} />
					<h1 className="text-xl font-bold">پوشه‌های ویدیویی</h1>
				</div>
				<button onClick={loadVideoFolders} className="p-2">
					<IoMdRefresh size={24} />
				</button>
			</div>

			{/* Content with gradient background */}
			<div className="px-4 py-6 bg-gradient-to-b from-blue-50 to-white min-h-screen">
				{isLoading ? (
					<LoadingView />
				) : error ? (
					<ErrorView message={error} onRetry={loadVideoFolders} />
				) : videoFolders.length === 0 ? (
					<EmptyView onAddClick={() => setShowAddDialog(true)} />
				) : (
					<div className="space-y-4 pb-20">
						{videoFolders.map((folder) => (
							<VideoFolderCard
								key={folder.id || folder.folder_name}
								folder={folder}
								onOpenClick={() =>
									handleOpenUrl(folder.url_link)
								}
								onCopyClick={() =>
									copyToClipboard(folder.url_link)
								}
							/>
						))}
					</div>
				)}

				{/* Floating Action Button */}
				<button
					onClick={() => setShowAddDialog(true)}
					className="fixed bottom-6 left-6 w-14 h-14 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-lg hover:bg-blue-600 transition-colors"
				>
					<IoMdAdd size={24} />
				</button>
			</div>

			{/* Add Folder Dialog */}
			{showAddDialog && (
				<AddVideoFolderDialog
					onDismiss={() => {
						if (!isAddingFolder) {
							setShowAddDialog(false);
							setNewFolderName("");
							setNewUrlLink("");
							setAddFolderStatus(null);
						}
					}}
					folderName={newFolderName}
					urlLink={newUrlLink}
					onFolderNameChange={setNewFolderName}
					onUrlLinkChange={setNewUrlLink}
					onSaveClick={handleAddVideoFolder}
					isLoading={isAddingFolder}
					status={addFolderStatus}
				/>
			)}

			{/* Toast Notification */}
			{toast.show && (
				<div
					className={`fixed bottom-4 right-4 px-4 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-fadeIn ${
						toast.type === "success"
							? "bg-green-100 text-green-800"
							: "bg-blue-100 text-blue-800"
					}`}
				>
					{toast.type === "success" ? (
						<IoMdCheckmark className="text-green-500" size={20} />
					) : (
						<IoMdInformation className="text-blue-500" size={20} />
					)}
					<span>{toast.message}</span>
				</div>
			)}
		</div>
	);
};

const LoadingView = () => (
	<div className="flex flex-col items-center justify-center h-64">
		<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mb-4"></div>
		<p className="text-lg text-gray-600">در حال بارگذاری پوشه‌ها...</p>
	</div>
);

const EmptyView = ({ onAddClick }) => (
	<div className="flex flex-col items-center justify-center h-64 text-center px-4">
		<MdFolderOff className="text-blue-400 opacity-60 mb-4" size={72} />
		<h2 className="text-xl font-bold mb-2">هیچ پوشه‌ای یافت نشد</h2>
		<p className="text-gray-600 mb-4">
			برای افزودن اولین پوشه، دکمه زیر را کلیک کنید
		</p>
		<button
			onClick={onAddClick}
			className="flex items-center gap-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
		>
			<IoMdAdd size={18} />
			<span>افزودن پوشه جدید</span>
		</button>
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

const VideoFolderCard = ({ folder, onOpenClick, onCopyClick }) => {
	return (
		<div className="bg-white rounded-2xl shadow-md overflow-hidden">
			<div className="p-5">
				{/* Folder Name */}
				<div className="flex items-center mb-3">
					<IoMdFolder className="text-blue-500 text-xl ml-2" />
					<h3 className="text-lg font-bold line-clamp-2">
						{folder.folder_name}
					</h3>
				</div>

				<div className="h-px bg-gray-200 my-3"></div>

				{/* URL Link */}
				<div className="flex items-center justify-between">
					<div className="flex-1">
						<p className="text-xs text-gray-500 mb-1">
							لینک ویدیو:
						</p>
						<p
							className="text-sm text-blue-500 truncate cursor-pointer"
							onClick={onOpenClick}
						>
							{folder.url_link}
						</p>
					</div>

					<div className="flex items-center">
						<button
							onClick={onCopyClick}
							className="p-2 text-blue-500 hover:bg-blue-50 rounded-full"
							title="کپی لینک"
						>
							<IoMdCopy size={18} />
						</button>

						<button
							onClick={onOpenClick}
							className="mr-2 flex items-center gap-1 bg-blue-500 text-white py-2 px-3 rounded-lg hover:bg-blue-600 transition-colors"
						>
							<IoMdOpen size={16} />
							<span>مشاهده</span>
						</button>
					</div>
				</div>
			</div>
		</div>
	);
};

const AddVideoFolderDialog = ({
	onDismiss,
	folderName,
	urlLink,
	onFolderNameChange,
	onUrlLinkChange,
	onSaveClick,
	isLoading,
	status,
}) => {
	const folderNameRef = useRef(null);
	const urlLinkRef = useRef(null);
	const backdropRef = useRef(null);

	useEffect(() => {
		// Focus on folder name input when dialog opens
		if (folderNameRef.current) {
			setTimeout(() => folderNameRef.current.focus(), 100);
		}

		// Handle click outside to close
		const handleClickOutside = (e) => {
			if (backdropRef.current === e.target && !isLoading) {
				onDismiss();
			}
		};

		document.addEventListener("mousedown", handleClickOutside);
		return () =>
			document.removeEventListener("mousedown", handleClickOutside);
	}, [isLoading, onDismiss]);

	const handleKeyDown = (e, inputType) => {
		if (e.key === "Enter") {
			if (inputType === "folderName") {
				urlLinkRef.current.focus();
			} else if (inputType === "urlLink") {
				onSaveClick();
			}
		}
	};

	return (
		<div
			ref={backdropRef}
			className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
		>
			<div className="bg-white rounded-2xl w-full max-w-md animate-scaleIn">
				<div className="p-6">
					<h2 className="text-xl font-bold mb-5">
						افزودن پوشه ویدیویی جدید
					</h2>

					{/* Folder Name Input */}
					<div className="mb-4">
						<label className="block text-gray-700 text-sm font-bold mb-2">
							نام پوشه
						</label>
						<div className="relative">
							<span className="absolute right-3 top-3 text-gray-500">
								<IoMdFolder />
							</span>
							<input
								ref={folderNameRef}
								type="text"
								value={folderName}
								onChange={(e) =>
									onFolderNameChange(e.target.value)
								}
								onKeyDown={(e) =>
									handleKeyDown(e, "folderName")
								}
								className="w-full p-3 pr-10 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300"
								placeholder="نام پوشه را وارد کنید"
								disabled={isLoading}
							/>
						</div>
					</div>

					{/* URL Link Input */}
					<div className="mb-4">
						<label className="block text-gray-700 text-sm font-bold mb-2">
							لینک ویدیو
						</label>
						<div className="relative">
							<span className="absolute right-3 top-3 text-gray-500">
								<IoMdLink />
							</span>
							<input
								ref={urlLinkRef}
								type="text"
								value={urlLink}
								onChange={(e) =>
									onUrlLinkChange(e.target.value)
								}
								onKeyDown={(e) => handleKeyDown(e, "urlLink")}
								className="w-full p-3 pr-10 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-300"
								placeholder="https://example.com/video.mp4"
								disabled={isLoading}
							/>
						</div>
					</div>

					{/* Error Message */}
					{status && !status.success && (
						<div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
							{status.message}
						</div>
					)}

					{/* Action Buttons */}
					<div className="flex justify-end gap-3 mt-6">
						<button
							onClick={onDismiss}
							disabled={isLoading}
							className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
						>
							انصراف
						</button>
						<button
							onClick={onSaveClick}
							disabled={isLoading}
							className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
						>
							{isLoading ? (
								<div className="flex items-center gap-2">
									<div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
									<span>در حال ذخیره...</span>
								</div>
							) : (
								<span>ذخیره</span>
							)}
						</button>
					</div>
				</div>
			</div>
		</div>
	);
};

export default VideoFoldersScreen;
