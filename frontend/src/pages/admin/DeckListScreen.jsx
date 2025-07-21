import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { IoIosArrowBack } from "react-icons/io";
import { getData } from "../../services/api";

const DeckListScreen = () => {
	const navigate = useNavigate();
	const { id, name } = useParams();

	const [decks, setDecks] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [error, setError] = useState(null);

	useEffect(() => {
		fetchDecks();
	}, []);

	const fetchDecks = async () => {
		setIsLoading(true);
		try {
			const allDecks = await getData("leitner/decks/");

			// فیلتر کردن فصل‌هایی که به این گروه تعلق دارند
			const filteredDecks = allDecks.filter((deck) =>
				deck.group.includes(name)
			);

			setDecks(filteredDecks);
		} catch (error) {
			console.error("Error fetching decks:", error);

			// بررسی خطای احراز هویت
			if (error.response && error.response.status === 401) {
				alert("توکن منقضی شده است، لطفا وارد شوید.");
				navigate("/login", { replace: true });
			} else {
				setError("خطا در دریافت اطلاعات فصل‌ها");
			}
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="min-h-screen bg-gray-50 font-Dana" dir="rtl">
			{" "}
			{/* اضافه کردن dir="rtl" */}
			{/* Header / TopAppBar */}
			<div className="flex items-center px-4 py-3 bg-white shadow-sm">
				<button
					onClick={() => navigate(-1)}
					className="p-2 transform rotate-180"
				>
					{" "}
					{/* چرخاندن آیکون برگشت */}
					<IoIosArrowBack size={24} />
				</button>
				<h1 className="text-xl font-medium flex-1 text-center ml-8">
					{" "}
					{/* تغییر mr-8 به ml-8 */}
					سیستم لاینتر
				</h1>
			</div>
			{/* Content */}
			<div className="px-4 py-6">
				{isLoading ? (
					<div className="flex justify-center py-10">
						<div className="animate-spin rounded-full h-10 w-10 border-b-2 border-gray-900"></div>
					</div>
				) : decks.length === 0 ? (
					<div className="text-center py-10 text-gray-500">
						فصلی برای نمایش وجود ندارد.
					</div>
				) : (
					<div className="space-y-2">
						{decks.map((deck) => (
							<DeckItem
								key={deck.id}
								deck={deck}
								onClick={() => {}}
							/>
						))}
					</div>
				)}

				{error && (
					<div className="mt-4 p-3 bg-red-100 text-red-700 rounded-lg text-center">
						{error}
					</div>
				)}
			</div>
		</div>
	);
};

const DeckItem = ({ deck, onClick }) => {
	// تشخیص نوع فصل (مرور لغت یا املای کلمات) براساس نام
	const isSpellingDeck = deck.name.startsWith("#W#");
	const displayName = isSpellingDeck ? deck.name.substring(3) : deck.name;

	return (
		<div
			onClick={onClick}
			className={`p-4 rounded-lg shadow-sm cursor-pointer transition-all hover:shadow-md ${
				isSpellingDeck ? "bg-red-50" : "bg-green-50"
			}`}
		>
			<div className="flex items-center">
				<p className="text-lg font-medium text-gray-800">
					{displayName}
				</p>
				<div
					className={`w-3 h-3 rounded-full ml-2 mr-0`}
					style={{
						backgroundColor: isSpellingDeck ? "#ef4444" : "#22c55e",
					}}
				></div>
			</div>
			<p className="text-sm text-gray-500 mt-1">
				{isSpellingDeck ? "املای کلمات" : "مرور لغت"}
			</p>
		</div>
	);
};

export default DeckListScreen;
