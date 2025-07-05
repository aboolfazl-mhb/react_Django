import {
	BrowserRouter as Router,
	Routes,
	Route,
	Navigate,
} from "react-router-dom";
import LoginSignupScreen from "./pages/loginSignup/LoginSignup.jsx";
import Login from "./pages/login/Login.jsx";
import Signup from "./pages/signup/Signup.jsx";
import VerifyEmail from "./pages/verifyEmail/VerifyEmail.jsx";
import Home from "./pages/home/Home.jsx";
import Categories from "./pages/categories/Categories.jsx";
import UploadExcel from "./pages/uploadExcel/UploadExcel.jsx";
import AddCard from "./pages/addCard/AddCard.jsx";
import TextEditor from "./pages/textEditor/TextEditor.jsx";
import LeitnerSystem from "./pages/leitnerSystem/LeitnerSystem.jsx";
import LightnerBox from "./pages/lightnerBox/LightnerBox.jsx";
import ReviewCard from "./pages/reviewCard/ReviewCard.jsx";
import EditCard from "./pages/editCard/EditCard.jsx";
import ForgotPassword from "./pages/forgotPassword/ForgotPassword.jsx";
import ProtectedRoute from "./components/ProtectedRoute";
import Admin from "./pages/admin/Admin.jsx";
import GroupManagement from "./pages/admin/GroupManagement.jsx";
// اضافه کردن صفحه املای کلمات
import SpellingSystem from "./pages/spellingSystem/SpellingSystem.jsx";
import SpellingBox from "./pages/spellingBox/SpellingBox.jsx";
import WritingCard from "./pages/writingCard/WritingCard.jsx";

export default function App() {
	const authToken = localStorage.getItem("authToken");

	return (
		<Router>
			<Routes>
				{/* Root route with conditional rendering */}
				<Route
					path="/"
					element={
						authToken ? (
							<Navigate to="/home" replace />
						) : (
							<LoginSignupScreen />
						)
					}
				/>

				{/* Auth routes */}
				<Route path="/login" element={<Login />} />
				<Route path="/signup" element={<Signup />} />
				<Route path="/verify-email" element={<VerifyEmail />} />
				<Route path="/forgot-password" element={<ForgotPassword />} />

				{/* Protected routes */}
				<Route
					path="/home"
					element={
						<ProtectedRoute>
							<Home />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/categories"
					element={
						<ProtectedRoute>
							<Categories />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/upload-excel"
					element={
						<ProtectedRoute>
							<UploadExcel />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/add-card"
					element={
						<ProtectedRoute>
							<AddCard />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/text-editor"
					element={
						<ProtectedRoute>
							<TextEditor />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/leitner-system"
					element={
						<ProtectedRoute>
							<LeitnerSystem />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/leitner-box/:id/:deckId"
					element={
						<ProtectedRoute>
							<LightnerBox />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/review-card/:encodedStageData"
					element={
						<ProtectedRoute>
							<ReviewCard />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/edit-card/:cardId"
					element={
						<ProtectedRoute>
							<EditCard />
						</ProtectedRoute>
					}
				/>
				{/* اضافه کردن مسیرهای صفحه املای کلمات */}
				<Route
					path="/spelling-practice"
					element={
						<ProtectedRoute>
							<SpellingSystem />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/spelling-box/:id/:isPartOfGroup/:isAdmin/:deckName/:isWriting"
					element={
						<ProtectedRoute>
							<SpellingBox />
						</ProtectedRoute>
					}
				/>
				<Route
					path="/writing-card/:encodedData"
					element={
						<ProtectedRoute>
							<WritingCard />
						</ProtectedRoute>
					}
				/>

				<Route
					path="/admin"
					element={
						<ProtectedRoute>
							<Admin />
						</ProtectedRoute>
					}
				/>

				<Route
					path="/group-management/:groupId"
					element={
						<ProtectedRoute>
							<GroupManagement />
						</ProtectedRoute>
					}
				/>

				{/* Catch all route */}
				<Route path="*" element={<Navigate to="/" replace />} />
			</Routes>
		</Router>
	);
}
