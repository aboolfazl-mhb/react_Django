import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// files
import { getData, postData } from "../../services/api"; // Adjust the path to your api.js file

function LeitnerSystem() {
	const navigate = useNavigate();
	const [categories, setCategories] = useState([]);
	const [isLoading, setIsLoading] = useState(true);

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
		<div className="font-Dana min-h-screen bg-gray-50 text-gray-800 p-4">
			{/* Top Bar */}
			<div className="flex items-center justify-end px-4 py-3 bg-white shadow-md">
				<h1 className="text-lg font-bold text-right">فصل‌ها</h1>
			</div>

			{/* Loading Indicator */}
			{isLoading ? (
				<div className="flex justify-center items-center h-[80vh]">
					{/* Replace with a spinner or loader */}
					<div className="loader"></div>
				</div>
			) : categories.length === 0 ? (
				// No categories found
				<div className="flex justify-center items-center h-[80vh]">
					<p className="text-lg text-gray-400">هیچ فصلی یافت نشد</p>
				</div>
			) : (
				// Categories List
				<div className="mt-4">
					{categories.map((category) => (
						<div
							key={category.id}
							className="bg-blue-50 text-blue-900 p-4 mb-4 
                 rounded-lg shadow-md hover:bg-blue-100 
                 cursor-pointer transition-colors text-right"
							onClick={() =>
								handleCategoryClick(category.id, category.deck)
							}
						>
							{category.deck_name}
						</div>
					))}
				</div>
			)}
		</div>
	);
}

export default LeitnerSystem;
