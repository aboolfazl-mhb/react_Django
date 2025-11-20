import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  BiDotsVerticalRounded,
  BiTrash,
  BiCheck,
  BiX,
  BiChevronLeft,
  BiRefresh,
  BiTransfer,
  BiEdit,
} from "react-icons/bi";
import { MdPlayArrow, MdPause, MdRefresh } from "react-icons/md";
import { GiTrophyCup } from "react-icons/gi";
import { IoVolumeMediumOutline } from "react-icons/io5";
import { postData, getData, deleteData } from "../../services/api";

// TextToSpeech Component - با استراتژی آبشاری بهینه شده
const AmericanBritishTTS = ({ frontText, backText, isFlipped, isReversed }) => {
  const [isAmericanSpeaking, setIsAmericanSpeaking] = useState(false);
  const [isBritishSpeaking, setIsBritishSpeaking] = useState(false);
  const [errorCount, setErrorCount] = useState(0);
  const audioRef = useRef(null);

  // کلید API برای VoiceRSS
  const VOICERSS_API_KEY = "4a96db70734d4b3c8feb760c5b9c0be1";

  const getEnglishText = () => {
    const extractText = (html) => {
      if (!html) return "";
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = html;
      return tempDiv.textContent || tempDiv.innerText || "";
    };

    // تعیین طرف صحیح کارت
    const currentSide = isFlipped
      ? isReversed
        ? "front"
        : "back"
      : isReversed
        ? "back"
        : "front";

    // انتخاب متن بر اساس طرف فعلی کارت
    const currentText = currentSide === "front" ? frontText : backText;
    const text = extractText(currentText);

    const isEnglish = (text) => {
      if (!text) return false;
      return /^[a-zA-Z\s.,!?'-]+$/.test(text.trim());
    };

    // اگر متن فعلی انگلیسی است، از آن استفاده کن
    if (isEnglish(text)) {
      return text;
    }

    // در غیر این صورت، از متن طرف مقابل استفاده کن
    const oppositeSide = currentSide === "front" ? "back" : "front";
    const oppositeText = oppositeSide === "front" ? frontText : backText;
    const oppositeExtracted = extractText(oppositeText);

    if (isEnglish(oppositeExtracted)) {
      return oppositeExtracted;
    }

    return null;
  };

  // پاکسازی صدا
  const cleanupAudio = () => {
    // توقف Web Speech API
    window.speechSynthesis.cancel();

    // توقف Audio Element
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
    }

    setIsAmericanSpeaking(false);
    setIsBritishSpeaking(false);
  };

  // روش 1: Web Speech API
  const speakWithWebSpeech = async (text, accent, setIsSpeaking) => {
    if (!('speechSynthesis' in window)) {
      return false;
    }

    try {
      // لغو همه صداها
      window.speechSynthesis.cancel();

      // تاخیر برای Firefox
      await new Promise((resolve) => setTimeout(resolve, 100));

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = accent;
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 1;

      // انتخاب صدای مناسب
      const voices = window.speechSynthesis.getVoices();
      const voice = voices.find(
        (v) => v.lang === accent || v.lang.startsWith(accent.split("-")[0])
      );

      if (voice) {
        utterance.voice = voice;
      }

      let hasStarted = false;

      utterance.onstart = () => {
        hasStarted = true;
        setIsSpeaking(true);
      };

      utterance.onend = () => {
        setIsSpeaking(false);
      };

      utterance.onerror = (event) => {
        console.error("Speech error:", event);
        setIsSpeaking(false);
        return false;
      };

      window.speechSynthesis.speak(utterance);

      // بررسی برای Firefox - retry اگر شروع نشد
      return new Promise((resolve) => {
        setTimeout(() => {
          if (!hasStarted && !window.speechSynthesis.speaking) {
            console.log("Retrying speech...");
            window.speechSynthesis.cancel();

            setTimeout(() => {
              const retryUtterance = new SpeechSynthesisUtterance(text);
              retryUtterance.lang = accent;
              retryUtterance.rate = 0.8;
              retryUtterance.onstart = () => {
                setIsSpeaking(true);
                resolve(true);
              };
              retryUtterance.onend = () => setIsSpeaking(false);
              retryUtterance.onerror = () => {
                setIsSpeaking(false);
                resolve(false);
              };

              if (voice) retryUtterance.voice = voice;
              window.speechSynthesis.speak(retryUtterance);
            }, 100);
          } else {
            resolve(hasStarted);
          }
        }, 1000);
      });
    } catch (error) {
      console.error("Web Speech API error:", error);
      return false;
    }
  };

  // روش 2: VoiceRSS API
  const speakWithVoiceRSS = async (text, accent, setIsSpeaking) => {
    try {
      // محدود کردن طول متن به 100 کاراکتر برای جلوگیری از مشکلات API
      const trimmedText = text.length > 100 ? text.substring(0, 100) + '...' : text;

      const lang = accent === 'en-US' ? 'en-us' : 'en-gb';
      const url = `https://api.voicerss.org/?key=${VOICERSS_API_KEY}&hl=${lang}&c=MP3&src=${encodeURIComponent(trimmedText)}`;

      if (!audioRef.current) {
        audioRef.current = new Audio();
      }

      audioRef.current.src = url;
      audioRef.current.onloadeddata = () => console.log("Audio loaded successfully");
      audioRef.current.onplay = () => setIsSpeaking(true);
      audioRef.current.onended = () => setIsSpeaking(false);
      audioRef.current.onerror = (e) => {
        console.error("VoiceRSS audio error:", e);
        setIsSpeaking(false);
        return false;
      };

      try {
        await audioRef.current.play();
        return true;
      } catch (playError) {
        console.error("Error playing VoiceRSS audio:", playError);
        return false;
      }
    } catch (error) {
      console.error("VoiceRSS API error:", error);
      return false;
    }
  };

  // استراتژی آبشاری
  const speak = async (accent, setIsSpeaking) => {
    const englishText = getEnglishText();
    if (!englishText) {
      alert("متن انگلیسی برای تلفظ یافت نشد");
      return;
    }

    // پاکسازی صدای قبلی
    cleanupAudio();

    // تلاش با Web Speech API
    console.log("Trying Web Speech API...");
    let success = await speakWithWebSpeech(englishText, accent, setIsSpeaking);

    // اگر موفق نبود، تلاش با VoiceRSS
    if (!success) {
      console.log("Web Speech API failed, trying VoiceRSS...");
      success = await speakWithVoiceRSS(englishText, accent, setIsSpeaking);
    }

    // اگر هیچ کدام موفق نبودند
    if (!success) {
      setErrorCount(prev => prev + 1);
      console.log(`Speech attempt failed (${errorCount + 1})`);

      // نمایش خطا فقط بعد از چند بار تلاش ناموفق
      if (errorCount > 1) {
        alert("متأسفانه در حال حاضر امکان پخش تلفظ وجود ندارد. لطفاً بعداً دوباره امتحان کنید.");
        setErrorCount(0);
      }
    }
  };

  const speakAmerican = (e) => {
    e.stopPropagation();
    speak("en-US", setIsAmericanSpeaking);
  };

  const speakBritish = (e) => {
    e.stopPropagation();
    speak("en-GB", setIsBritishSpeaking);
  };

  const stopSpeaking = (e) => {
    e.stopPropagation();
    cleanupAudio();
  };

  // پاکسازی هنگام unmount
  useEffect(() => {
    return () => {
      cleanupAudio();
    };
  }, []);

  // پیش‌بارگذاری صداها در Firefox
  useEffect(() => {
    if ('speechSynthesis' in window) {
      // برای Firefox، نیاز به فراخوانی getVoices داریم
      speechSynthesis.onvoiceschanged = () => {
        speechSynthesis.getVoices();
      };

      // فراخوانی اولیه
      speechSynthesis.getVoices();
    }
  }, []);

  return (
    <div className="flex items-center gap-2">
      {/* دکمه تلفظ آمریکایی */}
      <button
        onClick={isAmericanSpeaking ? stopSpeaking : speakAmerican}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-xs font-semibold shadow-sm hover:shadow-md border ${isAmericanSpeaking
          ? "bg-blue-100 text-blue-700 hover:bg-blue-200 border-blue-200 animate-pulse"
          : "bg-blue-50 text-blue-600 hover:bg-blue-100 border-blue-100"
          }`}
        title="تلفظ آمریکایی"
      >
        <span className="text-sm">🇺🇸</span>
        {isAmericanSpeaking ? (
          <>
            <MdPause className="text-sm" />
            <span className="hidden sm:inline">توقف</span>
          </>
        ) : (
          <>
            <IoVolumeMediumOutline className="text-sm" />
            <span className="hidden sm:inline">US</span>
          </>
        )}
      </button>

      {/* دکمه تلفظ بریتیش */}
      <button
        onClick={isBritishSpeaking ? stopSpeaking : speakBritish}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all text-xs font-semibold shadow-sm hover:shadow-md border ${isBritishSpeaking
          ? "bg-green-100 text-green-700 hover:bg-green-200 border-green-200 animate-pulse"
          : "bg-green-50 text-green-600 hover:bg-green-100 border-green-100"
          }`}
        title="تلفظ بریتیش"
      >
        <span className="text-sm">🇬🇧</span>
        {isBritishSpeaking ? (
          <>
            <MdPause className="text-sm" />
            <span className="hidden sm:inline">توقف</span>
          </>
        ) : (
          <>
            <IoVolumeMediumOutline className="text-sm" />
            <span className="hidden sm:inline">UK</span>
          </>
        )}
      </button>
    </div>
  );
};

// AudioPlayer Component
const AudioPlayer = ({ audioUrl }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  // به‌روزرسانی audioRef وقتی audioUrl تغییر می‌کند
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
    }

    if (audioUrl) {
      audioRef.current = new Audio(audioUrl);
      audioRef.current.onended = () => setIsPlaying(false);
    }

    setIsPlaying(false);
  }, [audioUrl]);

  const togglePlay = (e) => {
    e.stopPropagation();

    if (!audioRef.current) return;

    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((error) => {
          console.error("Audio play error:", error);
          setIsPlaying(false);
        });
    }
  };

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
      }
    };
  }, []);

  // اگر audioUrl وجود نداشته باشد، دکمه را نمایش نده
  if (!audioUrl) return null;

  return (
    <button
      onClick={togglePlay}
      className="w-16 h-16 rounded-full bg-white/30 backdrop-blur-sm hover:bg-white/40 text-gray-800 transition-all duration-300 shadow-lg hover:shadow-xl flex items-center justify-center transform hover:scale-110"
    >
      {isPlaying ? (
        <MdPause size={32} />
      ) : (
        <IoVolumeMediumOutline size={32} />
      )}
    </button>
  );
};

// Progress Bar Component
const ProgressBar = ({ current, total }) => {
  const progress = total > 0 ? (current / total) * 100 : 0;

  return (
    <div className="w-full px-6">
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 transition-all duration-500"
          style={{ width: `${progress}%` }}
        ></div>
      </div>
      <div className="text-center mt-2">
        <span className="text-xs text-gray-500 font-medium">
          {current} of {total}
        </span>
      </div>
    </div>
  );
};

// کامپوننت مدال Loading برای Storage
const StorageLoadingModal = ({
  isOpen,
  currentCard,
  totalCards,
  onComplete,
}) => {
  const progress = totalCards > 0 ? (currentCard / totalCards) * 100 : 0;

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-75 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-2xl">
        {/* عنوان */}
        <div className="text-center mb-6">
          <h3 className="text-lg font-bold text-gray-800 mb-2">
            در حال پردازش
          </h3>
        </div>

        {/* دایره پیشرفت */}
        <div className="flex justify-center mb-6">
          <div className="relative w-24 h-24 bg-black rounded-2xl flex items-center justify-center">
            {/* دایره پیشرفت */}
            <svg className="absolute inset-2 w-20 h-20 -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="35"
                strokeWidth="4"
                stroke="#374151"
                fill="transparent"
              />
              <circle
                cx="40"
                cy="40"
                r="35"
                strokeWidth="4"
                stroke="#3B82F6"
                fill="transparent"
                strokeDasharray={`${progress * 2.2} 220`}
                strokeLinecap="round"
                style={{
                  transition: "stroke-dasharray 0.3s ease",
                }}
              />
            </svg>

            {/* شماره کارت فعلی */}
            <div className="text-white text-xl font-bold z-10">
              {currentCard}
            </div>

            {/* متن "از ۲۰" */}
            <div className="absolute bottom-1 text-white text-xs">
              از {totalCards}
            </div>
          </div>
        </div>

        {/* متن وضعیت */}
        <div className="text-center">
          <p className="text-gray-600 text-sm mb-1">
            در حال ارسال کارت‌ها
          </p>
          <p className="text-gray-500 text-xs">
            {Math.round(progress)}% تکمیل شده
          </p>
        </div>

        {/* نقاط انیمیشن */}
        <div className="flex justify-center mt-4 space-x-1">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
          <div
            className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
            style={{ animationDelay: "0.1s" }}
          ></div>
          <div
            className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
            style={{ animationDelay: "0.2s" }}
          ></div>
        </div>
      </div>
    </div>
  );
};

function ReviewCard() {
  const navigate = useNavigate();
  const { encodedStageData } = useParams();

  const [stages, setStages] = useState([]);
  const [stageData, setStageData] = useState(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showMasteryConfirm, setShowMasteryConfirm] = useState(false);
  const [isReversed, setIsReversed] = useState(false);
  const [showDeckModal, setShowDeckModal] = useState(false);
  const [decks, setDecks] = useState([]);
  const [selectedDeck, setSelectedDeck] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingAction, setLoadingAction] = useState(null);
  const [showStorageModal, setShowStorageModal] = useState(false);
  const [storageProgress, setStorageProgress] = useState({
    current: 0,
    total: 0,
  });

  const isStorageStage = stageData?.stageNumber === 1;

  useEffect(() => {
    try {
      if (encodedStageData) {
        const decodedJson = decodeURIComponent(atob(encodedStageData));
        const decodedStageData = JSON.parse(decodedJson);
        setStageData(decodedStageData);
      }
    } catch (error) {
      console.error("Error parsing stage data:", error);
      navigate("/");
    }
  }, [encodedStageData, navigate]);

  useEffect(() => {
    checkAdminStatus();
    fetchDecks();
    if (stageData) {
      fetchStages();
    }
  }, [stageData]);

  const currentCard = stageData?.cards[currentCardIndex];

  const handleCardFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleStorageAction = async (multiplier) => {
    try {
      // نمایش مدال و تنظیم تعداد کل
      setShowStorageModal(true);
      setStorageProgress({ current: 0, total: multiplier });

      // دریافت لیست کارت‌های موجود در stage فعلی
      const availableCards = stageData.cards.slice(currentCardIndex);
      const cardsToProcess = availableCards.slice(0, multiplier);

      // ارسال درخواست‌ها یکی یکی - مشابه دکمه تیک
      for (let i = 0; i < cardsToProcess.length; i++) {
        // به‌روزرسانی پیشرفت
        setStorageProgress({ current: i + 1, total: multiplier });

        const cardToProcess = cardsToProcess[i];

        // استفاده از همان request body که برای approve استفاده می‌شود
        const requestBody = {
          lightner_box_card_id: cardToProcess.id,
          action: "stage", // همان action که برای تیک استفاده می‌شود
          stage: stageData.stageNumber + 1, // به مرحله بعدی
        };

        const response = await postData(
          `leitner/lightner-boxes/${stageData.stageId}/reviews/`,
          requestBody
        );

        // بررسی پاسخ - مشابه submitReview
        if (
          !response ||
          (response.detail !== "Card stage updated successfully." &&
            response.detail !== "Card updated successfully.")
        ) {
          throw new Error("خطا در ارسال کارت");
        }

        // تاخیر کوتاه برای نمایش انیمیشن
        await new Promise((resolve) => setTimeout(resolve, 300));
      }

      // تاخیر برای نمایش تکمیل
      await new Promise((resolve) => setTimeout(resolve, 500));

      // بستن مدال
      setShowStorageModal(false);

      // محاسبه index جدید
      const newIndex = currentCardIndex + cardsToProcess.length;

      if (newIndex < stageData.cards.length) {
        setCurrentCardIndex(newIndex);
        setIsFlipped(false);
      } else {
        // اگر همه کارت‌ها تمام شد، برگرد به صفحه قبلی
        navigate(-1);
      }
    } catch (error) {
      console.error("Error submitting storage review:", error);
      setShowStorageModal(false);
      alert("خطا در ارسال کارت‌ها. لطفاً مجدداً تلاش کنید.");
    }
  };

  const submitReview = async (action) => {
    try {
      setIsLoading(true);
      setLoadingAction(action);

      let requestBody;
      if (action === "approve") {
        requestBody = {
          lightner_box_card_id: currentCard.id,
          action: "stage",
          stage: stageData.stageNumber + 1,
        };
      } else {
        requestBody = {
          lightner_box_card_id: currentCard.id,
          action: action,
        };
      }

      const response = await postData(
        `leitner/lightner-boxes/${stageData.stageId}/reviews/`,
        requestBody
      );

      if (
        response &&
        (response.detail === "Card stage updated successfully." ||
          response.detail === "Card updated successfully.")
      ) {
        if (currentCardIndex < stageData.cards.length - 1) {
          setCurrentCardIndex((prev) => prev + 1);
          setIsFlipped(false);
        } else {
          navigate(-1);
        }
      }
    } catch (error) {
      console.error("Error submitting review:", error);
    } finally {
      setIsLoading(false);
      setLoadingAction(null);
    }
  };

  async function fetchStages() {
    if (!stageData) return;
    try {
      const response = await getData(
        `leitner/lightner-boxes/${stageData.stageId}/`
      );
      setStages(response.stage_intervals || []);
    } catch (error) {
      console.error("Failed to fetch stages:", error);
    }
  }

  async function fetchDecks() {
    try {
      const decks = await getData("leitner/decks/");
      setDecks(decks);
    } catch (error) {
      console.error("Failed to fetch decks");
    }
  }

  const checkAdminStatus = async () => {
    try {
      const response = await getData("users/is-admin/");
      setIsAdmin(response.is_admin);
    } catch (error) {
      console.error("Error checking admin status:", error);
      setIsAdmin(false);
    }
  };

  const handleDeleteCard = async () => {
    if (!currentCard || !isAdmin) return;
    if (window.confirm("آیا از حذف این کارت اطمینان دارید؟")) {
      try {
        await deleteData(`leitner/cards/${currentCard.card.id}/`);
        if (currentCardIndex < stageData.cards.length - 1) {
          setCurrentCardIndex((prev) => prev + 1);
        } else {
          navigate(-1);
        }
      } catch (error) {
        console.error("Error deleting card:", error);
      }
    }
  };

  const handleMasteryConfirm = async () => {
    try {
      const highestStage = Math.max(...stages.map((s) => s.stage));
      const response = await postData(
        `leitner/lightner-boxes/${stageData.stageId}/reviews/`,
        {
          lightner_box_card_id: currentCard.id,
          action: "stage",
          stage: highestStage,
        }
      );

      if (response.detail) {
        if (currentCardIndex < stageData.cards.length - 1) {
          setCurrentCardIndex((prev) => prev + 1);
          setIsFlipped(false);
        } else {
          navigate(-1);
        }
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setShowMasteryConfirm(false);
    }
  };

  const handleGoToStage = async (selectedStage) => {
    try {
      const requestBody = {
        lightner_box_card_id: currentCard.id,
        action: "stage",
        stage: selectedStage,
      };

      const response = await postData(
        `leitner/lightner-boxes/${stageData.stageId}/reviews/`,
        requestBody
      );

      if (response.detail) {
        if (currentCardIndex < stageData.cards.length - 1) {
          setCurrentCardIndex((prev) => prev + 1);
          setIsFlipped(false);
        } else {
          navigate(-1);
        }
      }
    } catch (error) {
      console.error("Error updating stage:", error);
    } finally {
      setIsModalOpen(false);
    }
  };

  const handleTransferCard = async () => {
    if (!selectedDeck) return;

    try {
      const formData = new FormData();
      formData.append("deckId", selectedDeck.toString());
      formData.append("deck", selectedDeck.toString());
      formData.append("front_grammar", currentCard.card.front_grammar);
      formData.append("back_grammar", currentCard.card.back_grammar);

      if (currentCard.card.front_photo)
        formData.append("front_photo", currentCard.card.front_photo);
      if (currentCard.card.front_voice)
        formData.append("front_voice", currentCard.card.front_voice);
      if (currentCard.card.front_video)
        formData.append("front_video", currentCard.card.front_video);

      if (currentCard.card.back_photo)
        formData.append("back_photo", currentCard.card.back_photo);
      if (currentCard.card.back_voice)
        formData.append("back_voice", currentCard.card.back_voice);
      if (currentCard.card.back_video)
        formData.append("back_video", currentCard.card.back_video);

      const response = await axios.post(
        `https://apiweb.flashcardleitner.com/api/leitner/decks/${selectedDeck}/cards/`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem(
              "authToken"
            )}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.status === 201) {
        alert("کارت با موفقیت منتقل شد");
        setShowDeckModal(false);
        setSelectedDeck(null);

        if (currentCardIndex < stageData.cards.length - 1) {
          setCurrentCardIndex((prev) => prev + 1);
        } else {
          navigate(-1);
        }
      }
    } catch (error) {
      console.error("Error transferring card:", error);
      alert("خطا در انتقال کارت");
    }
  };

  const convertToHttps = (url) => {
    if (!url) return url;
    if (url.startsWith("http://")) {
      return url.replace("http://", "https://");
    }
    return url;
  };

  const getDisplayContent = () => {
    const side = isFlipped
      ? isReversed
        ? "front"
        : "back"
      : isReversed
        ? "back"
        : "front";

    return {
      text: currentCard.card[`${side}_grammar`],
      image: currentCard.card[`${side}_photo`],
      audio: currentCard.card[`${side}_voice`], // این درست است
    };
  };

  const getDisplayStageName = (stageNumber) => {
    switch (stageNumber) {
      case 1:
        return "Storage :برو به مرحله";
      case 2:
        return "Free :برو به مرحله";
      default:
        return `برو به مرحله: ${stageNumber - 2}`;
    }
  };

  if (!currentCard) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">در حال بارگذاری...</p>
        </div>
      </div>
    );
  }

  const content = getDisplayContent();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 flex-wrap">
              {isAdmin && (
                <button
                  onClick={handleDeleteCard}
                  className="flex items-center gap-2 px-4 py-2.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-xl transition-all text-sm font-semibold shadow-sm hover:shadow-md border border-red-100"
                >
                  <BiTrash className="text-lg" />
                  <span>حذف</span>
                </button>
              )}
              <button
                onClick={() => setIsReversed(!isReversed)}
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-xl transition-all text-sm font-semibold shadow-sm hover:shadow-md border border-blue-100"
              >
                <BiRefresh className="text-lg" />
                <span>تغییر ترتیب</span>
              </button>
              <button
                onClick={() => setShowDeckModal(true)}
                className="flex items-center gap-2 px-4 py-2.5 bg-purple-50 text-purple-600 hover:bg-purple-100 rounded-xl transition-all text-sm font-semibold shadow-sm hover:shadow-md border border-purple-100"
              >
                <BiTransfer className="text-lg" />
                <span>انتقال</span>
              </button>

              <AmericanBritishTTS
                frontText={currentCard.card.front_grammar}
                backText={currentCard.card.back_grammar}
                isFlipped={isFlipped}
                isReversed={isReversed}
              />
              <button
                onClick={() => {
                  localStorage.setItem(
                    "lastCardIndex",
                    currentCardIndex.toString()
                  );
                  navigate(
                    `/edit-card/${currentCard?.card?.id}`
                  );
                }}
                className="flex items-center gap-2 px-4 py-2.5 bg-green-50 text-green-600 hover:bg-green-100 rounded-xl transition-all text-sm font-semibold shadow-sm hover:shadow-md border border-green-100"
              >
                <BiEdit className="text-lg" />
                <span>ویرایش</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-gray-800">
                مرور کارت‌ها
              </h1>
            </div>
          </div>

          <ProgressBar
            current={currentCardIndex + 1}
            total={stageData?.cards.length || 0}
          />
        </div>
      </div>

      {/* Main Card Area - با فاصله استاندارد 16px از هدر و فوتر */}
      <div className="flex-1 flex flex-col py-4">
        <div className="flex-1 flex items-center justify-center px-4">
          <div className="w-full h-full card-perspective">
            <div
              onClick={handleCardFlip}
              className={`relative w-full h-full cursor-pointer card-container ${isFlipped ? "flipped" : ""}`}
              style={{ height: "calc(100vh - 180px)" }}
            >
              {/* Front Side */}
              <div className="card-face card-front">
                <div className="bg-gradient-to-br from-green-100 via-green-200 to-emerald-200 rounded-3xl shadow-2xl h-full border-4 border-white/50">
                  <div className="h-full flex flex-col lg:flex-row">
                    {/* Text Section */}
                    <div className="lg:w-2/5 flex flex-col justify-center items-center p-4 md:p-6 lg:p-8">
                      <div className="w-full mb-4 md:mb-6">
                        <div
                          className="text-gray-800 text-xl md:text-2xl lg:text-3xl font-bold leading-relaxed text-center p-4 md:p-6 bg-white/40 backdrop-blur-sm rounded-2xl shadow-lg max-h-[250px] md:max-h-[300px] lg:max-h-[350px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent"
                          dangerouslySetInnerHTML={{
                            __html: content.text,
                          }}
                        />
                      </div>

                      {/* Audio Player */}
                      {content.audio && (
                        <div className="mt-2 md:mt-4">
                          <AudioPlayer
                            audioUrl={convertToHttps(content.audio)}
                          />
                        </div>
                      )}
                    </div>

                    {/* Image Section */}
                    {content.image ? (
                      <div className="lg:w-3/5 flex items-center justify-center p-4 md:p-6 lg:p-8">
                        <div className="relative group w-full h-full flex items-center justify-center">
                          <div className="absolute inset-0 bg-gradient-to-r from-green-400 to-emerald-400 rounded-3xl blur-xl opacity-30 group-hover:opacity-50 transition-opacity"></div>
                          <img
                            src={convertToHttps(content.image)}
                            alt="Card"
                            className="relative max-h-[200px] sm:max-h-[250px] md:max-h-[300px] lg:max-h-[400px] xl:max-h-[500px] w-auto max-w-full object-contain rounded-2xl shadow-2xl"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="lg:w-3/5 flex items-center justify-center p-4 md:p-6 bg-gradient-to-r from-green-200/50 to-emerald-200/50 rounded-3xl m-4">
                        <div className="text-center text-gray-500">
                          <svg className="mx-auto h-16 w-16 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <p className="mt-2">تصویری برای نمایش وجود ندارد</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Back Side */}
              <div className="card-face card-back">
                <div className="bg-gradient-to-br from-blue-100 via-blue-200 to-cyan-200 rounded-3xl shadow-2xl h-full border-4 border-white/50">
                  <div className="h-full flex flex-col lg:flex-row">
                    {/* Text Section */}
                    <div className="lg:w-2/5 flex flex-col justify-center items-center p-4 md:p-6 lg:p-8">
                      <div className="w-full mb-4 md:mb-6">
                        <div
                          className="text-gray-800 text-xl md:text-2xl lg:text-3xl font-bold leading-relaxed text-center p-4 md:p-6 bg-white/40 backdrop-blur-sm rounded-2xl shadow-lg max-h-[250px] md:max-h-[300px] lg:max-h-[350px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-transparent"
                          dangerouslySetInnerHTML={{
                            __html: content.text,
                          }}
                        />
                      </div>

                      {/* Audio Player */}
                      {content.audio && (
                        <div className="mt-2 md:mt-4">
                          <AudioPlayer
                            audioUrl={convertToHttps(content.audio)}
                          />
                        </div>
                      )}
                    </div>

                    {/* Image Section */}
                    {content.image ? (
                      <div className="lg:w-3/5 flex items-center justify-center p-4 md:p-6 lg:p-8">
                        <div className="relative group w-full h-full flex items-center justify-center">
                          <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-cyan-400 rounded-3xl blur-xl opacity-30 group-hover:opacity-50 transition-opacity"></div>
                          <img
                            src={convertToHttps(content.image)}
                            alt="Card"
                            className="relative max-h-[200px] sm:max-h-[250px] md:max-h-[300px] lg:max-h-[400px] xl:max-h-[500px] w-auto max-w-full object-contain rounded-2xl shadow-2xl"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="lg:w-3/5 flex items-center justify-center p-4 md:p-6 bg-gradient-to-r from-blue-200/50 to-cyan-200/50 rounded-3xl m-4">
                        <div className="text-center text-gray-500">
                          <svg className="mx-auto h-16 w-16 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <p className="mt-2">تصویری برای نمایش وجود ندارد</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Hint Text */}
            <div className="text-center mt-3">
              <p className="text-gray-500 text-sm bg-white/50 backdrop-blur-sm py-2 px-4 rounded-full inline-block shadow-sm animate-pulse">
                برای دیدن پشت کارت، روی آن کلیک کنید
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Action Buttons */}
      <div className="py-4 px-6">
        {isStorageStage ? (
          // دکمه‌های Storage (X30, X20, X10)
          <div className="max-w-sm mx-auto bg-white rounded-2xl shadow-lg p-4">
            <div className="flex justify-between items-center gap-3">
              <button
                onClick={() => handleStorageAction(30)}
                disabled={showStorageModal}
                className="flex-1 h-14 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-full shadow-md hover:shadow-lg transition-all duration-300 font-bold text-lg disabled:opacity-50"
              >
                X30
              </button>

              <button
                onClick={() => handleStorageAction(20)}
                disabled={showStorageModal}
                className="flex-1 h-14 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-full shadow-md hover:shadow-lg transition-all duration-300 font-bold text-lg disabled:opacity-50"
              >
                X20
              </button>

              <button
                onClick={() => handleStorageAction(10)}
                disabled={showStorageModal}
                className="flex-1 h-14 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-full shadow-md hover:shadow-lg transition-all duration-300 font-bold text-lg disabled:opacity-50"
              >
                X10
              </button>
            </div>
          </div>
        ) : (
          // دکمه‌های عادی (برای سایر stage ها)
          <div className="max-w-sm mx-auto bg-white rounded-2xl shadow-lg p-4">
            <div className="flex justify-between items-center gap-4">
              <button
                onClick={() => submitReview("disapprove")}
                disabled={isLoading}
                className="w-14 h-14 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center disabled:opacity-50"
              >
                {isLoading && loadingAction === "disapprove" ? (
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <BiX className="text-3xl" />
                )}
              </button>

              <button
                onClick={() => setShowMasteryConfirm(true)}
                disabled={isLoading}
                className="w-14 h-14 bg-gradient-to-br from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-white rounded-full shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center disabled:opacity-50"
              >
                <GiTrophyCup className="text-2xl" />
              </button>

              <button
                onClick={() => submitReview("approve")}
                disabled={isLoading}
                className="w-14 h-14 bg-green-500 hover:bg-green-600 text-white rounded-full shadow-md hover:shadow-lg transition-all duration-300 flex items-center justify-center disabled:opacity-50"
              >
                {isLoading && loadingAction === "approve" ? (
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <BiCheck className="text-3xl" />
                )}
              </button>

              <button
                onClick={() => setIsModalOpen(true)}
                disabled={isLoading}
                className="flex-1 h-14 bg-blue-500 hover:bg-blue-600 text-white rounded-full shadow-md hover:shadow-lg transition-all duration-300 font-bold text-base disabled:opacity-50"
              >
                برو به
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals and other components remain unchanged */}
      <StorageLoadingModal
        isOpen={showStorageModal}
        currentCard={storageProgress.current}
        totalCards={storageProgress.total}
        onComplete={() => setShowStorageModal(false)}
      />

      {/* Stage Selection Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-lg shadow-2xl animate-slideUp">
            <div className="p-5 border-b border-gray-200">
              <div className="flex items-center justify-center">
                <h2 className="text-xl font-bold text-gray-800">
                  انتخاب مرحله
                </h2>
              </div>
            </div>

            <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
              {stages.map((stage, index) => (
                <button
                  key={stage.stage}
                  onClick={() => handleGoToStage(stage.stage)}
                  className="w-full group"
                >
                  <div className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 rounded-xl transition-all duration-200 border border-blue-100 hover:border-blue-200 hover:shadow-md">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-sm">
                        {stage.stage}
                      </div>
                      <span className="text-gray-800 font-medium">
                        {getDisplayStageName(
                          stage.stage
                        )}
                      </span>
                    </div>
                    <BiChevronLeft className="text-xl text-blue-500 transform group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              ))}
            </div>

            <div className="p-4 border-t border-gray-200">
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-all"
              >
                بستن
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mastery Confirmation Modal */}
      {showMasteryConfirm && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm shadow-2xl">
            <h3 className="text-lg font-semibold mb-6 text-right text-gray-800">
              آیا به این کلمه مسلط هستید؟
            </h3>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowMasteryConfirm(false)}
                className="px-6 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all font-medium"
              >
                خیر
              </button>
              <button
                onClick={handleMasteryConfirm}
                className="px-6 py-2.5 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all font-medium shadow-md"
              >
                بله
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Deck Selection Modal */}
      {showDeckModal && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="bg-white rounded-t-3xl sm:rounded-2xl w-full sm:max-w-lg shadow-2xl animate-slideUp">
            <div className="p-5 border-b border-gray-200">
              <div className="flex items-center justify-center">
                <h2 className="text-xl font-bold text-gray-800">
                  انتخاب فصل برای انتقال
                </h2>
              </div>
            </div>

            <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
              {decks.map((deck, index) => (
                <button
                  key={deck.id}
                  onClick={() => setSelectedDeck(deck.id)}
                  className="w-full group"
                >
                  <div
                    className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 border ${selectedDeck === deck.id
                      ? "bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200 shadow-md"
                      : "bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-purple-50 hover:to-pink-50 border-blue-100 hover:border-purple-200 hover:shadow-md"
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all ${selectedDeck === deck.id
                          ? "bg-purple-500 text-white"
                          : "bg-blue-500 text-white"
                          }`}
                      >
                        {index + 1}
                      </div>
                      <span className="text-gray-800 font-medium">
                        {deck.name}
                      </span>
                    </div>
                    <BiChevronLeft
                      className={`text-xl transform group-hover:translate-x-1 transition-all ${selectedDeck === deck.id
                        ? "text-purple-500"
                        : "text-blue-500"
                        }`}
                    />
                  </div>
                </button>
              ))}
            </div>

            <div className="p-4 border-t border-gray-200 flex gap-3">
              <button
                onClick={() => {
                  setShowDeckModal(false);
                  setSelectedDeck(null);
                }}
                className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-all"
              >
                بستن
              </button>
              <button
                onClick={handleTransferCard}
                disabled={!selectedDeck}
                className={`flex-1 py-3 rounded-xl font-medium transition-all ${selectedDeck
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white shadow-md hover:shadow-lg"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
                  }`}
              >
                انتقال کارت
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
      @keyframes slideUp {
        from {
          transform: translateY(100%);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }

      .animate-slideUp {
        animation: slideUp 0.3s ease-out;
      }

      /* 3D Card Flip Animation */
      .card-perspective {
        perspective: 1500px;
      }

      .card-container {
        position: relative;
        transition: transform 0.6s;
        transform-style: preserve-3d;
      }

      .card-container.flipped {
        transform: rotateY(180deg);
      }

      .card-face {
        position: absolute;
        width: 100%;
        height: 100%;
        backface-visibility: hidden;
        -webkit-backface-visibility: hidden;
      }

      .card-front {
        transform: rotateY(0deg);
      }

      .card-back {
        transform: rotateY(180deg);
      }

      /* انیمیشن Pulse نرم برای hint */
      @keyframes pulse {
        0%,
        100% {
          opacity: 1;
        }
        50% {
          opacity: 0.5;
        }
      }

      .animate-pulse {
        animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
      }
    `}</style>
    </div>
  );
}

export default ReviewCard;
