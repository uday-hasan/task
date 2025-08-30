import { useEffect, useRef, useState } from "react";

interface IWords {
  player1: string[];
  player2: string[];
  currentTurn: "player1" | "player2";
  player1Score: number;
  player2Score: number;
}
const App = () => {
  const [words, setWords] = useState<IWords>({
    player1: [],
    player2: [],
    currentTurn: "player1",
    player1Score: 120,
    player2Score: 120,
  });
  const ref1 = useRef<HTMLInputElement>(null);
  const ref2 = useRef<HTMLInputElement>(null);
  const [currentWord, setCurrentWord] = useState("");
  const [error, setError] = useState("");
  const [lastWord, setLastWord] = useState("");

  const [trackTime, setTrackTime] = useState(10);

  useEffect(() => {
    const time = setTimeout(() => {
      setTrackTime((prev) => {
        if (prev > 0) {
          return prev - 1;
        }
        return 10;
      });
    }, 1000);

    return () => clearTimeout(time);
  });

  const checkWords = async (
    text: string,
    curr_ref: typeof ref1,
    next_ref: typeof ref1
  ) => {
    setError("");
    try {
      if (text.length < 4) {
        setError(`Word must be 4 charecters.`);
        return;
      }
      const findWords1 = words.player1.find((item) => item === text);
      const findWords2 = words.player2.find((item) => item === text);
      if (findWords1 || findWords2) {
        setError(`${text} already exist`);
        return;
      }
      const response = await fetch(
        `https://api.dictionaryapi.dev/api/v2/entries/en/${text}`
      );
      const result = await response.json();
      if (!Array.isArray(result)) {
        setError(`The word ${text} not found`);
        return;
      }
      const isSuccess = result[0].word ? true : false;
      if (isSuccess) {
        if (words.currentTurn === "player1") {
          setWords((prev) => ({
            ...prev,
            currentTurn: "player2",
            player1: [...prev.player1, text],
            player1Score: prev.player1Score - 10,
          }));
        } else {
          setWords((prev) => ({
            ...prev,
            currentTurn: "player1",
            player2: [...prev.player2, text],
            player2Score: prev.player2Score - 10,
          }));
        }
        if (curr_ref.current?.value) {
          curr_ref.current.value = "";
        }
        next_ref.current?.focus();
        setCurrentWord("");
        setLastWord(text);
      }
    } catch (error) {
    } finally {
    }
  };

  return (
    <div className="max-w-xl mx-auto border-4 border-red-400 min-h-screen flex justify-between">
      {/* For player 1 */}
      <div>
        <h1 className="text-2xl font-bold text-sky-600">
          {words.player1Score}
        </h1>
        <h1 className="text-2xl font-bold text-sky-600">
          {words.currentTurn === "player1" && <span>{trackTime}</span>}
        </h1>
        {words.currentTurn === "player1" && error && (
          <p className="text-red-500">{error}</p>
        )}
        <input
          className={`border border-gray-500/40 placeholder:`}
          placeholder={`${
            words.currentTurn === "player1" && lastWord
              ? lastWord[lastWord.length - 1]
              : ""
          }`}
          ref={ref1}
          onChange={(e) => {
            const start = e.target.value;
            if (words.player2.length !== 0) {
              const lastWord = words.player2[words.player2.length - 1];
              const lastAlpha = lastWord[lastWord.length - 1];
              if (start[0] !== lastAlpha) {
                setError(`Word must start with ${lastAlpha}`);
                return;
              }
            }
            setCurrentWord(start);
          }}
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              checkWords(currentWord, ref1, ref2);
            }
          }}
        />
        {/* Showing words */}
        <div className="flex flex-col gap-2">
          {words.player1.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </div>
      </div>
      {/* For player 2 */}
      <div>
        <h1 className="text-2xl font-bold text-sky-600">
          {words.player2Score}
        </h1>
        <h1 className="text-2xl font-bold text-sky-600">
          {words.currentTurn === "player2" && <span>{trackTime}</span>}
        </h1>
        {words.currentTurn === "player2" && error && (
          <p className="text-red-500">{error}</p>
        )}
        <input
          className={`border border-gray-500/40 placeholder:`}
          placeholder={`${
            words.currentTurn === "player2" && lastWord
              ? lastWord[lastWord.length - 1]
              : ""
          }`}
          ref={ref2}
          onChange={(e) => {
            const start = e.target.value;
            const lastWord = words.player1[words.player1.length - 1];
            const lastAlpha = lastWord[lastWord.length - 1];
            if (words.player1.length !== 0) {
              if (start[0] !== lastAlpha) {
                setError(`Word must start with ${lastAlpha}`);
                return;
              }
            }
            setCurrentWord(start);
          }}
          onKeyPress={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              checkWords(currentWord, ref2, ref1);

              // ref1.current?.focus();
            }
          }}
        />
        <div className="flex flex-col gap-2">
          {words.player2.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </div>
      </div>
    </div>
  );
};

export default App;
