
from database import SessionLocal
from app.models.challenge import CodingChallenge
from app.models.test_case import ChallengeTestCase


# Each pattern contains:
# title, description, input format, output format,
# and a function that calculates the expected output.

def add(a, b):
    return str(a + b)

def subtract(a, b):
    return str(a - b)

def multiply(a, b):
    return str(a * b)

def square(a):
    return str(a * a)

def factorial(n):
    result = 1
    for i in range(1, n + 1):
        result *= i
    return str(result)

def reverse(s):
    return s[::-1]

def palindrome(s):
    return str(s == s[::-1]).lower()

def count_vowels(s):
    return str(sum(c.lower() in "aeiou" for c in s))

def maximum(nums):
    return str(max(nums))

def minimum(nums):
    return str(min(nums))

def array_sum(nums):
    return str(sum(nums))

def even_count(nums):
    return str(sum(n % 2 == 0 for n in nums))

def fibonacci(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return str(a)

def gcd(a, b):
    while b:
        a, b = b, a % b
    return str(a)

def prime(n):
    if n < 2:
        return "false"
    for i in range(2, int(n ** 0.5) + 1):
        if n % i == 0:
            return "false"
    return "true"


# Pattern definitions
PATTERNS = [
    ("Add Two Numbers", "Read two integers and print their sum.", "a b", "Sum", add, 2),
    ("Subtract Two Numbers", "Read two integers and print the difference.", "a b", "Difference", subtract, 2),
    ("Multiply Two Numbers", "Read two integers and print their product.", "a b", "Product", multiply, 2),
    ("Square a Number", "Read an integer and print its square.", "n", "Square", square, 1),
    ("Calculate Factorial", "Read a non-negative integer and print its factorial.", "n", "Factorial", factorial, 1),
    ("Reverse a String", "Read a string and print it in reverse.", "String", "Reversed string", reverse, 0),
    ("Check Palindrome", "Read a string and print true if it is a palindrome, otherwise false.", "String", "true or false", palindrome, 0),
    ("Count Vowels", "Read a string and count its vowels.", "String", "Vowel count", count_vowels, 0),
    ("Find Maximum", "Read n followed by n integers. Print the largest.", "n followed by integers", "Maximum", maximum, 3),
    ("Find Minimum", "Read n followed by n integers. Print the smallest.", "n followed by integers", "Minimum", minimum, 3),
    ("Array Sum", "Read n followed by n integers. Print their sum.", "n followed by integers", "Sum", array_sum, 3),
    ("Count Even Numbers", "Read n followed by n integers. Count the even numbers.", "n followed by integers", "Even count", even_count, 3),
    ("Fibonacci Number", "Read n and print the nth Fibonacci number (F(0)=0, F(1)=1).", "n", "Fibonacci number", fibonacci, 1),
    ("Greatest Common Divisor", "Read two non-negative integers and print their GCD.", "a b", "GCD", gcd, 2),
    ("Check Prime", "Read an integer and print true if it is prime, otherwise false.", "n", "true or false", prime, 1),
]


# Five datasets per pattern = 75 generated challenges.
# A second set of titles is created with different input datasets.
DATASETS = [
    [[("2 3", 2), ("10 5", 2), ("7 8", 2)]],
    [[("9 4", 2), ("20 8", 2), ("15 6", 2)]],
    [[("3 6", 2), ("12 4", 2), ("9 9", 2)]],
    [[("5", 1), ("10", 1), ("0", 1)]],
    [[("6", 1), ("4", 1), ("8", 1)]],
    [[("hello", 0), ("python", 0), ("level", 0)]],
    [[("madam", 0), ("hello", 0), ("racecar", 0)]],
    [[("education", 0), ("python", 0), ("HELLO", 0)]],
    [[("5 1 8 3 9 2", 3), ("4 10 20 5 8", 3), ("3 -1 -5 2", 3)]],
    [[("5 1 8 3 9 2", 3), ("4 10 20 5 8", 3), ("3 -1 -5 2", 3)]],
    [[("5 1 2 3 4 5", 3), ("4 10 20 30 40", 3), ("3 -1 0 1", 3)]],
    [[("5 1 2 3 4 5", 3), ("4 10 20 30 40", 3), ("3 -1 0 1", 3)]],
    [[("5", 1), ("8", 1), ("10", 1)]],
    [[("12 18", 2), ("20 30", 2), ("7 9", 2)]],
    [[("7", 1), ("10", 1), ("2", 1)]],
]


def solve_pattern(pattern, raw_input):
    name, _, _, _, function, kind = pattern
    values = raw_input.split()

    if kind == 0:
        return function(raw_input)
    if kind == 1:
        return function(int(values[0]))
    if kind == 2:
        return function(int(values[0]), int(values[1]))
    if kind == 3:
        nums = list(map(int, values[1:]))
        return function(nums)

    raise ValueError("Unknown pattern")


def main():
    db = SessionLocal()
    created = 0
    skipped = 0

    try:
        for difficulty in ["Easy", "Medium", "Hard"]:
            for i in range(50):
                pattern_index = i % len(PATTERNS)
                pattern = PATTERNS[pattern_index]

                title = f"{pattern[0]} - {difficulty} Set {i + 1}"

                existing = db.query(CodingChallenge).filter(
                    CodingChallenge.title == title
                ).first()

                if existing:
                    skipped += 1
                    continue

                dataset = DATASETS[pattern_index][0]

                challenge = CodingChallenge(
                    title=title,
                    description=(
                        f"{pattern[1]}\n"
                        f"Difficulty: {difficulty}\n"
                        "Read input from standard input and print only the answer."
                    ),
                    difficulty=difficulty,
                    programming_language="Python",
                    input_format=pattern[2],
                    output_format=pattern[3],
                    sample_input=dataset[0][0],
                    sample_output=solve_pattern(pattern, dataset[0][0]),
                    is_active=True
                )

                db.add(challenge)
                db.flush()

                for test_input, _ in dataset:
                    test_case = ChallengeTestCase(
                        challenge_id=challenge.id,
                        input_data=test_input,
                        expected_output=solve_pattern(pattern, test_input),
                        is_sample=(test_input == dataset[0][0]),
                        is_active=True
                    )
                    db.add(test_case)

                created += 1

        db.commit()

        print("================================")
        print("CHALLENGE SEEDING COMPLETED")
        print("================================")
        print(f"Created: {created}")
        print(f"Skipped: {skipped}")
        print("Target: 150 challenges")
        print("================================")

    except Exception as error:
        db.rollback()
        print("Seeding failed:", error)
        raise

    finally:
        db.close()


if __name__ == "__main__":
    main()
