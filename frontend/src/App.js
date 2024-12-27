import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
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

export default function App() {
	return (
		<Router>
			<Routes>
				<Route path="/" element={<LoginSignupScreen />} />
				<Route path="/login" element={<Login />} />
				<Route path="/signup" element={<Signup />} />
				<Route path="/verify-email" element={<VerifyEmail />} />
				<Route path="/forgot-password" element={<ForgotPassword />} />
				<Route path="/home" element={<Home />} />
				<Route path="/categories" element={<Categories />} />
				<Route path="/upload-excel" element={<UploadExcel />} />
				<Route path="/add-card" element={<AddCard />} />
				<Route path="/text-editor" element={<TextEditor />} />
				<Route path="/leitner-system" element={<LeitnerSystem />} />
				<Route
					path="/leitner-box/:id/:deckId"
					element={<LightnerBox />}
				/>
				<Route
					path="/review-card/:encodedStageData"
					element={<ReviewCard />}
				/>
				<Route path="/edit-card/:cardId" element={<EditCard />} />
			</Routes>
		</Router>
	);
}
