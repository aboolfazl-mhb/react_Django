import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { IoIosArrowBack } from "react-icons/io";
import { getData, postData } from "../../services/api";

const RemoveUserFromGroup = () => {
	const navigate = useNavigate();
	const { id } = useParams();

	const [users, setUsers] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedUserIds, setSelectedUserIds] = useState([]);
	const [error, setError] = useState(null);

	useEffect(() => {
		fetchUsersInGroup();
	}, []);

	const fetchUsersInGroup = async () => {
		setIsLoading(true);
		try {
			const response = await getData(`users/groups/${id}/users/`);
			setUsers(response);
		} catch (error) {
			setError("خطا در دریافت لیست کاربران گروه");
			console.error("Error fetching users in group:", error);
		} finally {
			setIsLoading(false);
		}
	};

	const handleUserSelection = (userId) => {
		setSelectedUserIds((prevSelected) => {
			if (prevSelected.includes(userId)) {
				return prevSelected.filter((id) => id !== userId);
			} else {
				return [...prevSelected, userId];
			}
		});
	};

	const handleRemove = async () => {
		if (selectedUserIds.length === 0) {
			return;
		}

		try {
			// ارسال داده‌ها به API
			await postData(`users/remove-from-group/`, {
				user_ids: selectedUserIds.join(","),
				group_id: id,
			});

			// نمایش پیام موفقیت
			alert("کاربران با موفقیت از گروه حذف شدند");
			navigate(-1);
		} catch (error) {
			setError("خطا در حذف کاربران از گروه");
			console.error("Error removing users from group:", error);
		}
	};

	// فیلتر کردن کاربران براساس جستجو
	const filteredUsers = users.filter(
		(user) =>
			user.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
			user.lastName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
			user.email?.toLowerCase().includes(searchQuery.toLowerCase())
	);

	return (
		<div className="min-h-screen bg-gray-50 font-Dana flex flex-col h-screen">
			{/* Header / TopAppBar - fixed at top */}
			<div className="sticky top-0 z-10 bg-white shadow-sm">
				<div className="flex items-center px-4 py-3">
					<button onClick={() => navigate(-1)} className="p-2">
						<IoIosArrowBack size={24} />
					</button>
					<h1 className="text-xl font-medium flex-1 text-center mr-8">
						حذف کاربران از گروه
					</h1>
				</div>

				{/* Search Field - part of the fixed header */}
				<div className="px-4 py-2">
					<input
						type="text"
						placeholder="جستجوی کاربر"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						className="w-full p-3 border border-gray-300 rounded-lg text-right"
					/>
				</div>
			</div>

			{/* User List - scrollable content */}
			<div className="flex-1 px-4 py-4 overflow-auto">
				{isLoading ? (
					<div className="flex justify-center py-10">
						<div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gray-900"></div>
					</div>
				) : (
					<div className="space-y-2 pb-20">
						{filteredUsers.length > 0 ? (
							filteredUsers.map((user) => (
								<UserItem
									key={user.id}
									user={user}
									isSelected={selectedUserIds.includes(
										user.id
									)}
									onSelect={() =>
										handleUserSelection(user.id)
									}
								/>
							))
						) : (
							<div className="text-center py-10 text-gray-500">
								هیچ کاربری در این گروه یافت نشد
							</div>
						)}
					</div>
				)}
			</div>

			{/* Bottom Bar - fixed at bottom */}
			<div className="fixed bottom-0 left-0 right-0 bg-red-600 p-4 shadow-lg">
				<button
					onClick={handleRemove}
					disabled={selectedUserIds.length === 0}
					className={`w-full py-3 rounded-xl text-white text-lg font-medium ${
						selectedUserIds.length === 0
							? "bg-gray-400"
							: "bg-red-500"
					}`}
				>
					حذف کردن
				</button>
			</div>

			{/* Error Message */}
			{error && (
				<div className="fixed top-16 left-0 right-0 px-4 py-2 bg-red-100 text-red-700 text-center z-20">
					{error}
				</div>
			)}
		</div>
	);
};

const UserItem = ({ user, isSelected, onSelect }) => {
	return (
		<div
			className="flex items-center justify-between p-3 bg-white rounded-lg shadow-sm"
			onClick={onSelect}
		>
			<div>
				<input
					type="checkbox"
					checked={isSelected}
					onChange={() => {}}
					className="h-5 w-5"
				/>
			</div>
			<div className="text-right">
				<p className="text-lg font-medium">
					{user.name} {user.lastName}
				</p>
				<p className="text-sm text-gray-500">{user.email}</p>
			</div>
		</div>
	);
};

export default RemoveUserFromGroup;
