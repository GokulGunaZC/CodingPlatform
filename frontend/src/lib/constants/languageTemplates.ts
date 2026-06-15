// Generic starter boilerplate per language (keyed by ProgrammingLanguage enum value)
// 1=C#, 2=Python, 3=Java, 4=C++, 5=JavaScript
// DB LanguageTemplates override these when a problem-specific template exists.

export const DEFAULT_TEMPLATES: Record<number, string> = {
  // JavaScript
  5: `const readline = require('readline');

const rl = readline.createInterface({ input: process.stdin });
let lines = [];

rl.on('line', (line) => lines.push(line.trim()));

rl.on('close', () => {
  // Parse input from lines[] based on your problem's format
  // Examples:
  // - Single integer: const n = parseInt(lines[0]);
  // - Space-separated: const arr = lines[0].split(' ').map(Number);
  // - JSON array: const nums = JSON.parse(lines[0]);
  // - Multi-line: const n = parseInt(lines[0]); const arr = lines[1].split(' ').map(Number);

  function solve() {
    // Write your solution here
  }

  const result = solve();
  console.log(result);
});`,

  // Python
  2: `import sys
input = sys.stdin.readline

def solve():
    # Parse input based on your problem's format
    # Examples:
    # - Single integer: n = int(input())
    # - Space-separated: arr = list(map(int, input().split()))
    # - Multi-line: n = int(input()); arr = list(map(int, input().split()))
    # - Read all lines: lines = [line.strip() for line in sys.stdin]

    # Write your solution here
    pass

print(solve())`,

  // C++
  4: `#include <bits/stdc++.h>
using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    // Parse input based on your problem's format
    // Examples:
    // - Single integer: int n; cin >> n;
    // - Space-separated: vector<int> arr(n); for(int i=0;i<n;i++) cin >> arr[i];
    // - Multi-line: int n; cin >> n; string s; cin >> s;

    // Write your solution here

    return 0;
}`,

  // Java
  3: `import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        // Parse input based on your problem's format
        // Examples:
        // - Single integer: int n = Integer.parseInt(br.readLine().trim());
        // - Space-separated: int[] arr = Arrays.stream(br.readLine().split(" ")).mapToInt(Integer::parseInt).toArray();
        // - Multi-line: int n = Integer.parseInt(br.readLine()); String s = br.readLine();

        // Write your solution here
    }
}`,

  // C#
  1: `using System;
using System.Collections.Generic;
using System.Linq;

class Solution {
    static void Main(string[] args) {
        // Parse input based on your problem's format
        // Examples:
        // - Single integer: int n = int.Parse(Console.ReadLine().Trim());
        // - Space-separated: int[] arr = Console.ReadLine().Split(' ').Select(int.Parse).ToArray();
        // - Multi-line: int n = int.Parse(Console.ReadLine()); string s = Console.ReadLine();

        // Write your solution here
    }
}`,
};

// Maps frontend language id string → ProgrammingLanguage enum int
export const LANG_TO_ID: Record<string, number> = {
  javascript: 5,
  python: 2,
  java: 3,
  cpp: 4,
  csharp: 1,
};
