import { useState, useEffect } from "react";
import Confetti from "react-confetti";
import QuestionCard from "./components/QuestionCard";
import { questions } from "./data/questions";

function App() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);

  // Store answers for results page
  const [answers, setAnswers] = useState([]);

  // Timer state
  const [timeLeft, setTimeLeft] = useState(30);

  // Modal state for restart confirmation
  const [showRestartConfirm, setShowRestartConfirm] = useState(false);

  // Handle answer selection
  const handleAnswer = (option) => {
    if (showFeedback) return;

    setSelectedAnswer(option);
    setShowFeedback(true);

    const isCorrect = option === questions[currentQuestion].answer;

    // Save answer summary
    setAnswers((prev) => [
      ...prev,
      {
        question: questions[currentQuestion].question,
        selected: option,
        correct: questions[currentQuestion].answer,
        isCorrect,
      },
    ]);

    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
  };

  // Skip Question
  const skipQuestion = () => {
    if (showFeedback) return;

    setAnswers((prev) => [
      ...prev,
      {
        question: questions[currentQuestion].question,
        selected: "Skipped ❌",
        correct: questions[currentQuestion].answer,
        isCorrect: false,
      },
    ]);

    goToNext();
  };

  // Next Question
  const goToNext = () => {
    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
      setShowFeedback(false);
      setTimeLeft(30);
    } else {
      setIsFinished(true);
    }
  };

  // Previous Question
  const goToPrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
      setSelectedAnswer(null);
      setShowFeedback(false);
      setTimeLeft(30);
    }
  };

  // Restart Quiz (actual reset)
  const restartQuiz = () => {
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowFeedback(false);
    setIsFinished(false);
    setTimeLeft(30);
    setAnswers([]);
    setShowRestartConfirm(false);
  };

  // Quit Quiz (reset to start screen)
  const quitQuiz = () => {
    setIsFinished(false);
    setAnswers([]);
    setCurrentQuestion(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowFeedback(false);
    setTimeLeft(30);
  };

  // Progress calculation
  const calculateProgress = () => {
    if (isFinished) return 100;
    const baseProgress = (currentQuestion / questions.length) * 100;
    const questionProgress = selectedAnswer ? (1 / questions.length) * 100 : 0;
    return baseProgress + questionProgress;
  };

  // Timer logic
  useEffect(() => {
    if (!isFinished && timeLeft > 0 && !showFeedback) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    }
    if (timeLeft === 0 && !showFeedback) {
      setAnswers((prev) => [
        ...prev,
        {
          question: questions[currentQuestion].question,
          selected: "⏳ Time Up",
          correct: questions[currentQuestion].answer,
          isCorrect: false,
        },
      ]);
      setShowFeedback(true);
    }
  }, [timeLeft, isFinished, showFeedback, currentQuestion]);

  // Reset timer on new question
  useEffect(() => {
    setTimeLeft(30);
  }, [currentQuestion]);

  const percentage = (score / questions.length) * 100;
  const showConfetti = isFinished && percentage > 50;

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 flex flex-col items-center justify-center p-4 font-sans">
      {showConfetti && <Confetti />}

      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-red-700 mb-2">
          Quiz App
        </h1>
        <p className="text-gray-600">Test your knowledge</p>
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-2xl mb-6">
        <div className="bg-gray-300 h-3 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-red-600 to-red-400 duration-500 ease-out transition-all"
            style={{ width: `${calculateProgress()}%` }}
          ></div>
        </div>
        {!isFinished && (
          <p className="text-right text-sm text-gray-600 mt-1">
            ⏳ {timeLeft}s left
          </p>
        )}
      </div>

      {/* Quiz Content */}
      {!isFinished ? (
        <>
          <QuestionCard
            showFeedback={showFeedback}
            onAnswer={handleAnswer}
            data={questions[currentQuestion]}
            current={currentQuestion}
            total={questions.length}
            selected={selectedAnswer}
          />

          {/* Navigation Buttons */}
          <div className="mt-6 flex gap-4 justify-center flex-wrap">
            {currentQuestion > 0 && (
              <button
                className="bg-gray-400 hover:bg-gray-500 text-white py-2 px-6 rounded-lg font-medium"
                onClick={goToPrevious}
              >
                Previous
              </button>
            )}

            {!showFeedback && (
              <button
                className="bg-yellow-500 hover:bg-yellow-600 text-white py-2 px-6 rounded-lg font-medium"
                onClick={skipQuestion}
              >
                Skip
              </button>
            )}

            {(selectedAnswer || showFeedback) && (
              <button
                className="bg-gradient-to-r from-red-600 to-red-500 py-2 px-6 rounded-lg font-medium shadow-lg text-white"
                onClick={goToNext}
              >
                {currentQuestion + 1 < questions.length
                  ? "Next"
                  : "See Results"}
              </button>
            )}
          </div>
        </>
      ) : (
        // ✅ Results Page
        <div className="w-full max-w-3xl bg-white p-6 md:p-8 rounded-xl shadow-lg overflow-y-auto max-h-[85vh]">
          <h2 className="text-2xl font-bold mb-4 text-red-700 text-center">
            Quiz Completed!
          </h2>
          <p className="text-lg mb-6 text-gray-800 text-center">
            You scored <span className="font-bold">{score}</span> out of{" "}
            <span className="font-bold">{questions.length}</span> (
            {Math.round(percentage)}%)
          </p>

          {/* Answer Summary */}
          <div className="bg-gray-100 p-4 rounded-lg shadow-inner max-h-[50vh] overflow-y-auto text-left mb-6">
            <h3 className="text-lg font-semibold mb-3 text-red-600">
              Answer Review:
            </h3>
            {answers.map((ans, i) => (
              <div
                key={i}
                className="mb-4 p-3 rounded-lg border border-gray-300 bg-white"
              >
                <p className="font-medium mb-1">
                  {i + 1}. {ans.question}
                </p>
                <p
                  className={`mb-1 ${
                    ans.isCorrect
                      ? "text-green-600"
                      : ans.selected === "Skipped ❌"
                      ? "text-yellow-600"
                      : "text-red-600"
                  }`}
                >
                  Your answer: {ans.selected}
                </p>
                {ans.selected !== ans.correct && (
                  <p className="text-green-600">Correct answer: {ans.correct}</p>
                )}
              </div>
            ))}
          </div>

          {/* 🔹 Action Buttons (Sticky at bottom) */}
          <div className="mt-6 flex justify-center gap-4 sticky bottom-0 bg-white py-4">
            <button
              className="bg-gradient-to-r from-red-600 to-red-500 py-3 px-6 rounded-lg font-medium shadow-lg text-white"
              onClick={() => setShowRestartConfirm(true)}
            >
              Restart Quiz
            </button>

            <button
              className="bg-gray-500 hover:bg-gray-600 py-3 px-6 rounded-lg font-medium shadow-lg text-white"
              onClick={quitQuiz}
            >
              Quit Quiz
            </button>
          </div>
        </div>
      )}

      {/* 🔹 Restart Confirmation Modal */}
      {showRestartConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg text-center w-80">
            <h3 className="text-lg font-semibold mb-4 text-red-600">
              Restart Quiz?
            </h3>
            <p className="text-gray-700 mb-6">
              Are you sure you want to restart the quiz? Your progress will be
              lost.
            </p>
            <div className="flex justify-center gap-4">
              <button
                className="bg-gray-400 hover:bg-gray-500 text-white py-2 px-4 rounded-lg font-medium"
                onClick={() => setShowRestartConfirm(false)}
              >
                Cancel
              </button>
              <button
                className="bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg font-medium"
                onClick={restartQuiz}
              >
                Yes, Restart
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
