/** Coding problems. Arguments and results are plain JSON, so both languages share the same tests. */
export const problems = [
  {
    id: "first-unique", title: "First unique character", level: "Easy", topic: "Hash maps",
    statement: "Given a string, return the position of the first character that appears exactly once. Return -1 when every character repeats.",
    name: "firstUnique", params: ["text"],
    notes: ["The string can be empty", "Upper and lower case letters are different characters"],
    tests: [[["level"], 2], [["aabb"], -1], [["interview"], 1], [[""], -1], [["z"], 0], [["aAbBa"], 1]],
  },
  {
    id: "pair-with-sum", title: "Pair with a target sum", level: "Easy", topic: "Hash maps",
    statement: "Given a list of prices and a gift card value, return the positions of the two items that add up to exactly that value, smaller position first. Return an empty list if there is no such pair. At most one pair exists.",
    name: "pairWithSum", params: ["prices", "value"],
    notes: ["The same item cannot be used twice", "Aim for better than checking every pair"],
    tests: [[[[4, 11, 7, 2], 9], [2, 3]], [[[5, 5], 10], [0, 1]], [[[1, 2, 3], 7], []], [[[], 5], []], [[[8, -3, 20, 11], 8], [1, 3]], [[[5, 1, 2], 10], []]],
  },
  {
    id: "balanced-brackets", title: "Balanced brackets", level: "Easy", topic: "Stacks",
    statement: "A code editor needs to warn about mismatched brackets. Return true if every (, [ and { in the text is closed by the right bracket in the right order. Ignore all other characters.",
    name: "isBalanced", params: ["text"],
    notes: ["Text without brackets is balanced"],
    tests: [[["call(list[0])"], true], [["(]"], false], [["{[()]}"], true], [["(("], false], [["no brackets"], true], [["())("], false]],
  },
  {
    id: "compare-versions", title: "Compare app versions", level: "Easy", topic: "Strings",
    statement: "Return 1 if version a is newer than version b, -1 if it is older and 0 if they are equal. Versions are numbers separated by dots, and missing parts count as zero.",
    name: "compareVersions", params: ["a", "b"],
    notes: ["1.2 and 1.2.0 are equal", "1.10 is newer than 1.9"],
    tests: [[["1.10", "1.9"], 1], [["1.2", "1.2.0"], 0], [["2.0.1", "2.1"], -1], [["3", "3.0.0.1"], -1], [["1.01", "1.1"], 0], [["10.0", "9.9.9"], 1]],
  },
  {
    id: "merge-bookings", title: "Merge meeting times", level: "Medium", topic: "Sorting",
    statement: "A calendar stores meetings as [start, end] pairs in any order. Merge the ones that overlap or touch and return the busy periods sorted by start time.",
    name: "mergeBookings", params: ["bookings"],
    notes: ["[9, 10] and [10, 11] touch, so they become [9, 11]"],
    tests: [[[[[9, 10], [13, 15], [10, 11]]], [[9, 11], [13, 15]]], [[[[1, 8], [2, 3]]], [[1, 8]]], [[[]], []], [[[[5, 6]]], [[5, 6]]], [[[[4, 7], [1, 5], [8, 9]]], [[1, 7], [8, 9]]]],
  },
  {
    id: "longest-unique-run", title: "Longest run without repeats", level: "Medium", topic: "Sliding window",
    statement: "Given the list of songs someone played, return the length of the longest stretch in which no song was played twice.",
    name: "longestUniqueRun", params: ["songs"],
    notes: ["The stretch must be continuous", "Aim for a single pass"],
    tests: [[[["a", "b", "a", "c", "d"]], 4], [[["x", "x", "x"]], 1], [[[]], 0], [[["a", "b", "c"]], 3], [[["a", "b", "b", "a", "c", "d", "b"]], 4]],
  },
  {
    id: "group-anagrams", title: "Group anagrams", level: "Medium", topic: "Hash maps",
    statement: "Group the words that are made of exactly the same letters. The order of the groups, and of the words inside each group, does not matter.",
    name: "groupAnagrams", params: ["words"], unordered: true,
    notes: ["All words are lower case"],
    tests: [[[["listen", "silent", "car", "arc", "note"]], [["listen", "silent"], ["car", "arc"], ["note"]]], [[[]], []], [[["a"]], [["a"]]], [[["ab", "ba", "ab"]], [["ab", "ba", "ab"]]]],
  },
  {
    id: "rate-limiter", title: "Rate limiter", level: "Medium", topic: "Queues",
    statement: "An API allows each client a limited number of requests in any window of the given seconds. Given the times of incoming requests in ascending order, return a list with true for every request that is allowed and false for every request that is rejected. Rejected requests do not count towards the limit.",
    name: "rateLimit", params: ["times", "limit", "window"],
    notes: ["A request at time t stops counting at time t + window"],
    tests: [[[[1, 2, 3, 11], 2, 10], [true, true, false, true]], [[[0, 0, 0], 1, 5], [true, false, false]], [[[], 3, 10], []], [[[1, 5, 9, 10, 11], 3, 10], [true, true, true, false, true]], [[[1, 2, 3], 5, 1], [true, true, true]]],
  },
  {
    id: "shortest-route", title: "Shortest route in a warehouse", level: "Medium", topic: "Graphs",
    statement: "A robot moves up, down, left or right through a grid where 0 is free floor and 1 is a shelf. Return the fewest moves from the top left to the bottom right corner, or -1 if it cannot get there.",
    name: "shortestRoute", params: ["grid"],
    notes: ["The start or the end can be blocked", "A grid with one free cell needs 0 moves"],
    tests: [[[[[0, 0, 0], [1, 1, 0], [0, 0, 0]]], 4], [[[[0, 1], [1, 0]]], -1], [[[[0]]], 0], [[[[1, 0], [0, 0]]], -1], [[[[0, 0, 1], [1, 0, 0], [1, 1, 0]]], 4], [[[[0, 0], [0, 1]]], -1]],
  },
  {
    id: "can-install", title: "Package install order", level: "Medium", topic: "Graphs",
    statement: "Each pair [a, b] means package a needs package b first. Packages are numbered from 0. Return true if all packages can be installed, and false if some of them depend on each other in a circle.",
    name: "canInstall", params: ["count", "needs"],
    notes: ["A package can have many dependencies"],
    tests: [[[2, [[1, 0]]], true], [[2, [[1, 0], [0, 1]]], false], [[1, []], true], [[4, [[1, 0], [2, 1], [3, 2]]], true], [[4, [[1, 0], [2, 1], [3, 2], [1, 3]]], false], [[3, [[0, 0]]], false]],
  },
  {
    id: "fewest-coins", title: "Fewest coins", level: "Hard", topic: "Dynamic programming",
    statement: "A vending machine has unlimited coins of the given values. Return the smallest number of coins that adds up to the change, or -1 if the exact amount is impossible.",
    name: "fewestCoins", params: ["coins", "change"],
    notes: ["No coins are needed for a change of 0", "Always taking the largest coin does not work"],
    tests: [[[[1, 3, 4], 6], 2], [[[2], 3], -1], [[[5, 10], 0], 0], [[[1, 5, 10, 25], 63], 6], [[[7, 9], 32], 4], [[[4, 6], 9], -1]],
  },
  {
    id: "word-wrap", title: "Wrap text to a width", level: "Hard", topic: "Strings",
    statement: "Split a message into lines that are at most the given width. Put as many words as fit on each line, separated by one space. A word longer than the width is cut into pieces, starting on a new line, and the next word may follow its last piece.",
    name: "wrapText", params: ["text", "width"],
    notes: ["Extra spaces between words are ignored", "An empty message has no lines"],
    tests: [[["the quick brown fox", 10], ["the quick", "brown fox"]], [["hello", 2], ["he", "ll", "o"]], [["", 5], []], [["a  b", 3], ["a b"]], [["hi abcdefg x", 4], ["hi", "abcd", "efg", "x"]], [["abcdef gh", 5], ["abcde", "f gh"]]],
  },
];

const snake = (name) => name.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);

export const functionName = (problem, language) => (language === "python" ? snake(problem.name) : problem.name);

export const starter = (problem, language) =>
  language === "python"
    ? `def ${snake(problem.name)}(${problem.params.join(", ")}):\n    # Write your solution here\n    pass\n`
    : `function ${problem.name}(${problem.params.join(", ")}) {\n  // Write your solution here\n}\n`;
