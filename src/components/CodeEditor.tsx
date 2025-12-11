"use client";

import Editor from "@monaco-editor/react";
import { useState } from "react";

type Language = "javascript" | "python" | "c";

const languageTemplates: Record<Language, string> = {
  javascript: `function solution(a, b) {
  return a + b;
}

// 테스트 코드
console.log(solution(1, 2)); // 3
console.log(solution(5, 7)); // 12`,
  python: `def solution(a, b):
    return a + b

# 테스트 코드
print(solution(1, 2))  # 3
print(solution(5, 7))  # 12`,
  c: `#include <stdio.h>

int solution(int a, int b) {
    return a + b;
}

int main() {
    printf("%d\\n", solution(1, 2));  // 3
    printf("%d\\n", solution(5, 7));  // 12
    return 0;
}`,
};

export default function CodeEditor() {
  const [language, setLanguage] = useState<Language>("javascript");
  const [code, setCode] = useState(languageTemplates.javascript);
  const [output, setOutput] = useState<string>("");
  const [isRunning, setIsRunning] = useState(false);

  const handleLanguageChange = (newLanguage: Language) => {
    setLanguage(newLanguage);
    setCode(languageTemplates[newLanguage]);
    setOutput("");
  };

  const executeCode = async () => {
    setIsRunning(true);
    setOutput("");

    try {
      if (language === "javascript") {
        // JavaScript 실행
        const logs: string[] = [];
        const originalLog = console.log;
        console.log = (...args: unknown[]) => {
          logs.push(args.map((arg) => String(arg)).join(" "));
          originalLog(...args);
        };

        try {
          // 코드 실행
          const func = new Function("console", code);
          func(console);
          setOutput(
            logs.length > 0 ? logs.join("\n") : "실행 완료 (출력 없음)"
          );
        } catch (error) {
          setOutput(
            `오류: ${error instanceof Error ? error.message : String(error)}`
          );
        } finally {
          console.log = originalLog;
        }
      } else if (language === "python") {
        // Python은 브라우저에서 직접 실행이 어려우므로 메시지 표시
        setOutput(
          "Python 코드 실행은 서버 측 실행 환경이 필요합니다.\n현재는 JavaScript만 실행 가능합니다."
        );
      } else if (language === "c") {
        // C는 컴파일이 필요하므로 메시지 표시
        setOutput(
          "C 코드 실행은 컴파일러가 필요합니다.\n현재는 JavaScript만 실행 가능합니다."
        );
      }
    } catch (error) {
      setOutput(
        `오류 발생: ${error instanceof Error ? error.message : String(error)}`
      );
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900">
      {/* 헤더 */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            코드 에디터
          </h1>
          <div className="flex items-center gap-4">
            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value as Language)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="c">C</option>
            </select>
            <button
              type="button"
              onClick={executeCode}
              disabled={isRunning}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors"
            >
              {isRunning ? "실행 중..." : "실행"}
            </button>
          </div>
        </div>
      </div>

      {/* 메인 컨텐츠 */}
      <div className="flex-1 flex flex-col md:flex-row gap-4 p-4 overflow-hidden">
        {/* 에디터 영역 */}
        <div className="flex-1 flex flex-col border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden bg-white dark:bg-gray-800">
          <div className="px-4 py-2 bg-gray-100 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              코드 편집기
            </span>
          </div>
          <div className="flex-1">
            <Editor
              height="100%"
              language={language}
              value={code}
              onChange={(value) => setCode(value || "")}
              theme="vs-dark"
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                wordWrap: "on",
                automaticLayout: true,
              }}
            />
          </div>
        </div>

        {/* 결과 영역 */}
        <div className="flex-1 flex flex-col border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden bg-white dark:bg-gray-800">
          <div className="px-4 py-2 bg-gray-100 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              실행 결과
            </span>
          </div>
          <div className="flex-1 p-4 overflow-auto">
            <pre className="text-sm font-mono text-gray-900 dark:text-gray-100 whitespace-pre-wrap">
              {output || "실행 결과가 여기에 표시됩니다..."}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
