import React from "react";

const QuestionCard = ({
  data,
  onAnswer,
  showFeedback,
  selected,
  current,
  total,
}) => {
  const { question, options, answer } = data;

  const getButtonStyle = (option) => {
    if (!showFeedback) {
      return "bg-white border border-gray-300 hover:bg-red-100";
    }
    if (option === answer) return "bg-green-500 text-white";
    if (option === selected) return "bg-red-500 text-white";
    return "bg-gray-200";
  };

  return (
    <div className="bg-white p-6 md:p-8 rounded-xl shadow-lg w-full max-w-2xl border border-gray-200">
      {/* Question header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-medium text-gray-700">
          Question {current + 1} of {total}
        </h2>
        <span className="text-sm bg-gray-100 px-3 py-1 rounded-full text-gray-600">
          {selected
            ? Math.round(((current + 1) / total) * 100) + "% complete"
            : Math.round((current / total) * 100) + "% complete"}
        </span>
      </div>

      {/* Question */}
      <p className="text-xl font-semibold mb-6 text-gray-900">{question}</p>

      {/* Options */}
      <div className="grid gap-3">
        {options.map((option, index) => (
          <button
            className={`${getButtonStyle(
              option
            )} text-left px-4 py-3 cursor-pointer rounded-lg transition duration-200`}
            key={index}
            onClick={() => onAnswer(option)}
            disabled={showFeedback}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuestionCard;
