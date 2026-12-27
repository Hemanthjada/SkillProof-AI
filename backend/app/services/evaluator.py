
import ast
import json
import math
import os
import re
import subprocess
import sys
import tempfile


def normalize_text(value):
    return re.sub(r"\s+", " ", str(value).strip()).lower()


def extract_values(output):
    output = output.strip()

    try:
        return json.loads(output)
    except Exception:
        pass

    try:
        return ast.literal_eval(output)
    except Exception:
        pass

    numbers = re.findall(
        r"(?<![\w.])-?\d+(?:\.\d+)?",
        output
    )

    if numbers:
        return [
            float(n) if "." in n else int(n)
            for n in numbers
        ]

    return normalize_text(output)


def compare_values(actual, expected):
    if isinstance(actual, bool) or isinstance(expected, bool):
        return (
            isinstance(actual, bool)
            and isinstance(expected, bool)
            and actual == expected
        )

    if isinstance(actual, (int, float)) and isinstance(
        expected, (int, float)
    ):
        return math.isclose(
            actual, expected,
            rel_tol=1e-9,
            abs_tol=1e-9
        )

    if isinstance(actual, (list, tuple)) and isinstance(
        expected, (list, tuple)
    ):
        return (
            len(actual) == len(expected)
            and all(
                compare_values(a, b)
                for a, b in zip(actual, expected)
            )
        )

    if isinstance(actual, dict) and isinstance(expected, dict):
        return actual == expected

    return normalize_text(actual) == normalize_text(expected)


def compare_output(actual, expected):
    actual_value = extract_values(actual)
    expected_value = extract_values(expected)

    # A single numeric answer may be printed with a label:
    # "Product: 15" should match "15".
    if isinstance(actual_value, list) and isinstance(
        expected_value, list
    ):
        if len(actual_value) == 1 and len(expected_value) == 1:
            return compare_values(
                actual_value[0], expected_value[0]
            )

    return compare_values(actual_value, expected_value)


def evaluate_code_detailed(
    submitted_code: str,
    programming_language: str,
    test_cases: list
):
    if not submitted_code or not submitted_code.strip():
        return {
            "score": 0,
            "status": "Failed",
            "feedback": "Submitted code is empty.",
            "passed": 0,
            "total": len(test_cases),
            "test_results": []
        }

    if programming_language.lower().strip() != "python":
        return {
            "score": 0,
            "status": "Pending",
            "feedback": "Only Python is currently supported.",
            "passed": 0,
            "total": len(test_cases),
            "test_results": []
        }

    if not test_cases:
        return {
            "score": 0,
            "status": "Pending",
            "feedback": "No test cases are available.",
            "passed": 0,
            "total": 0,
            "test_results": []
        }

    passed = 0
    results = []

    try:
        with tempfile.TemporaryDirectory() as temp_dir:
            code_path = os.path.join(temp_dir, "solution.py")

            with open(code_path, "w", encoding="utf-8") as file:
                file.write(submitted_code)

            for index, test_case in enumerate(test_cases, start=1):
                item = {
                    "test_case": index,
                    "passed": False,
                    "status": "Failed",
                    "actual_output": "",
                    "expected_output": test_case.expected_output,
                    "message": ""
                }

                try:
                    result = subprocess.run(
                        [
                            sys.executable,
                            "-I",
                            "-B",
                            code_path
                        ],
                        input=test_case.input_data,
                        capture_output=True,
                        text=True,
                        timeout=3,
                        cwd=temp_dir
                    )

                    item["actual_output"] = result.stdout.strip()

                    if result.returncode != 0:
                        item["message"] = (
                            result.stderr.strip()[:500]
                            or "Program exited with an error."
                        )

                    elif compare_output(
                        result.stdout,
                        test_case.expected_output
                    ):
                        item["passed"] = True
                        item["status"] = "Passed"
                        item["message"] = "Correct output."
                        passed += 1

                    else:
                        item["message"] = "Output does not match."

                except subprocess.TimeoutExpired:
                    item["status"] = "Time Limit Exceeded"
                    item["message"] = "Execution exceeded 3 seconds."

                results.append(item)

        total = len(test_cases)
        score = int((passed / total) * 100)

        return {
            "score": score,
            "status": "Passed" if passed == total else "Failed",
            "feedback": f"Passed {passed} out of {total} test cases.",
            "passed": passed,
            "total": total,
            "test_results": results
        }

    except Exception as error:
        return {
            "score": 0,
            "status": "Failed",
            "feedback": f"Evaluation error: {str(error)}",
            "passed": 0,
            "total": len(test_cases),
            "test_results": results
        }


def evaluate_code(
    submitted_code: str,
    programming_language: str,
    test_cases: list
):
    """
    Backward-compatible evaluator for existing submissions.
    """

    result = evaluate_code_detailed(
        submitted_code,
        programming_language,
        test_cases
    )

    return {
        "score": result["score"],
        "status": result["status"],
        "feedback": result["feedback"]
    }
