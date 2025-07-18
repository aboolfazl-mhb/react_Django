import React from "react";
import { useNavigate } from "react-router-dom";
import { IoIosArrowBack } from "react-icons/io";

const Admin = () => {
	const navigate = useNavigate();

	const options = [
		{
			title: "گروه بندی",
			path: "/groups-admin-panel",
		},
		{
			title: "گزینه های توسعه دهنده",
			path: "/version-screen",
		},
		{
			title: "ویدیو تور آموزش اولیه",
			path: "/update-video",
		},
		{
			title: "ویدیو پوشه های فصل",
			path: "/video-folders-screen",
		},
		{
			title: "ویدیو آموزش ثبت نام و ورود",
			path: "/auth-videos-screen",
		},
	];

	return (
		<div className="min-h-screen bg-gray-50 font-Dana">
			{/* Header / TopAppBar */}
			<div className="flex items-center px-4 py-3 bg-white shadow-sm">
				<button onClick={() => navigate(-1)} className="p-2">
					<IoIosArrowBack size={24} />
				</button>
				<h1 className="text-xl font-medium flex-1 text-center mr-8">
					پنل ادمین
				</h1>
			</div>

			{/* Content */}
			<div className="px-4 py-6">
				<div className="space-y-4">
					{options.map((option, index) => (
						<React.Fragment key={index}>
							<OptionButton
								title={option.title}
								onClick={() => navigate(option.path)}
							/>
						</React.Fragment>
					))}
				</div>
			</div>
		</div>
	);
};

const OptionButton = ({ title, onClick }) => {
	return (
		<div
			onClick={onClick}
			className="w-full h-[60px] bg-[#F1F5F9] shadow-sm rounded-xl flex items-center justify-center cursor-pointer transition-all hover:shadow-md"
		>
			<p className="text-lg font-medium text-gray-800">{title}</p>
		</div>
	);
};

export default Admin;
