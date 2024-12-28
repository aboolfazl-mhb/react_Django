let BACKEND_SERVER = null;

if (process.env.REACT_APP_BACKEND_SERVER) {
	BACKEND_SERVER = process.env.REACT_APP_BACKEND_SERVER;
} else {
	BACKEND_SERVER = "https://apiweb.flashcardleitner.com/api/";
}

export const API_SERVER = BACKEND_SERVER;
