import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// icons
import { FaFolderOpen } from "react-icons/fa6";
// files
import { getData, postData } from "../../services/api"; // Adjust the path to your api.js file

function LeitnerSystem() {
	const navigate = useNavigate();
	const [categories, setCategories] = useState([]);
	const [isLoading, setIsLoading] = useState(true);
	const [expandedFolders, setExpandedFolders] = useState({});

	const groupCategories = (categories) => {
		const grouped = {};

		categories.forEach((category) => {
			if (category.deck_name.startsWith("/")) {
				const [, folder, subCategory] = category.deck_name.split("/");
				if (!grouped[folder]) {
					grouped[folder] = [];
				}
				grouped[folder].push({
					name: subCategory,
					id: category.id,
					deck: category.deck,
					deck_name: category.deck_name,
				});
			} else {
				if (!grouped["بدون دسته"]) {
					grouped["بدون دسته"] = [];
				}
				grouped["بدون دسته"].push({
					name: category.deck_name,
					id: category.id,
					deck: category.deck,
					deck_name: category.deck_name,
				});
			}
		});

		return grouped;
	};

	// Fetch categories from backend and update Leitner boxes if needed
	async function fetchCategories() {
		setIsLoading(true);
		try {
			// Fetch categories and decks
			const data = await getData("leitner/lightner-boxes/");
			const decks = await getData("leitner/decks/");

			console.log("Fetched decks:", decks);

			// Extract deck IDs from Leitner boxes response
			const dataDeckIds = data.map((item) => item.deck);
			// Filter decks to find which ones are missing in Leitner boxes
			const missingDecks = decks.filter(
				(deck) => !dataDeckIds.includes(deck.id)
			);

			// For each missing deck, call the API to add it to Leitner
			for (const deck of missingDecks) {
				await addDeckToLeitner(deck.id);
			}

			// Set categories from the Leitner boxes
			setCategories(data);
		} catch (error) {
			console.error(
				"Failed to fetch categories or update Leitner boxes:",
				error
			);
		} finally {
			setIsLoading(false);
		}
	}

	// Function to call the POST API to add a deck to Leitner
	async function addDeckToLeitner(deckId) {
		try {
			const response = await postData("leitner/lightner-boxes/", {
				deck: deckId.toString(), // Convert ID to string if required
			});
			console.log(
				`Successfully added deck ${deckId} to Leitner:`,
				response
			);
		} catch (error) {
			console.error(`Failed to add deck ${deckId} to Leitner:`, error);
		}
	}

	// Fetch categories from the backend
	useEffect(() => {
		fetchCategories();
	}, []);

	// Navigate to the specific Leitner box
	const handleCategoryClick = (categoryId, deckId) => {
		navigate(`/leitner-box/${categoryId}/${deckId}`);
	};

	return (
		<div className="font-Dana min-h-screen bg-gray-50 text-gray-800">
			{/* Top Bar */}
			<div className="flex items-center justify-end px-4 py-3 bg-white shadow-md">
				<h1 className="text-lg font-bold text-right">فصل‌ها</h1>
			</div>

			{/* Loading Indicator */}
			{isLoading ? (
				<div className="flex justify-center items-center h-[80vh]">
					<div className="loader"></div>
				</div>
			) : categories.length === 0 ? (
				<div className="flex justify-center items-center h-[80vh]">
					<p className="text-lg text-gray-400">هیچ فصلی یافت نشد</p>
				</div>
			) : (
				// Categories List with Folders
				<div className="p-4 text-right" dir="rtl">
					{Object.entries(groupCategories(categories)).map(
						([folder, items]) => (
							<div
								key={folder}
								className="mb-4 bg-[#FFE4B5] rounded-lg p-4 cursor-pointer"
								onClick={() =>
									setExpandedFolders((prev) => ({
										...prev,
										[folder]: !prev[folder],
									}))
								}
							>
								<div className="flex items-center gap-2">
									<FaFolderOpen className="text-2xl text-yellow-600" />
									<span className="mr-2">{folder}</span>
								</div>

								{expandedFolders[folder] && (
									<div className="mt-4 space-y-2">
										{items.map((item) => (
											<div
												key={item.id}
												className="p-3 rounded-lg bg-white cursor-pointer shadow text-right"
												onClick={(e) => {
													e.stopPropagation();
													handleCategoryClick(
														item.id,
														item.deck
													);
												}}
											>
												{item.name}
											</div>
										))}
									</div>
								)}
							</div>
						)
					)}
				</div>
			)}
		</div>
	);
}

export default LeitnerSystem;
