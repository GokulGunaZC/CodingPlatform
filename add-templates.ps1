# Add language templates via ProblemService API

$baseUrl = "http://localhost:5169/api/Problem"
$problemId = "1a2b3c4d-5e6f-7g8h-9i0j-1k2l3m4n5o6p"

# JavaScript template
$jsTemplate = @'
/**
 * @param {number[]} nums
 * @param {number} target
 * @return {number[]}
 */
function twoSum(nums, target) {
  // enter the solution here
}

// Read input from stdin
const readline = require('readline');
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

let input = '';
rl.on('line', (line) => {
    input += line + '\n';
});

rl.on('close', () => {
    const lines = input.trim().split('\n');
    const nums = JSON.parse(lines[0]);
    const target = parseInt(lines[1]);
    
    const result = twoSum(nums, target);
    console.log(JSON.stringify(result));
});
'@

$jsBody = @{
    problemId = $problemId
    language = 5  # JavaScript
    templateCode = $jsTemplate
} | ConvertTo-Json

Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $jsBody -ContentType "application/json"

# Python template
$pyTemplate = @'
from typing import List

def twoSum(nums: List[int], target: int) -> List[int]:
    # Your code here
    pass

if __name__ == "__main__":
    import sys
    import json
    
    input_data = sys.stdin.read().strip().split('\n')
    nums = json.loads(input_data[0])
    target = int(input_data[1])
    
    result = twoSum(nums, target)
    print(json.dumps(result))
'@

$pyBody = @{
    problemId = $problemId
    language = 2  # Python
    templateCode = $pyTemplate
} | ConvertTo-Json

Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $pyBody -ContentType "application/json"

# C++ template
$cppTemplate = @'
#include <iostream>
#include <vector>
#include <string>
#include <sstream>

using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    // Your code here
    return {};
}

int main() {
    string line;
    getline(cin, line);
    
    // Parse array format [3,2,4]
    vector<int> nums;
    if (line.size() >= 2 && line[0] == '[' && line.back() == ']') {
        string content = line.substr(1, line.size() - 2);
        stringstream ss(content);
        string token;
        while (getline(ss, token, ',')) {
            nums.push_back(stoi(token));
        }
    }
    
    getline(cin, line);
    int target = stoi(line);
    
    vector<int> result = twoSum(nums, target);
    
    // Output as JSON array
    cout << "[";
    for (size_t i = 0; i < result.size(); i++) {
        if (i > 0) cout << ",";
        cout << result[i];
    }
    cout << "]" << endl;
    
    return 0;
}
'@

$cppBody = @{
    problemId = $problemId
    language = 4  # C++
    templateCode = $cppTemplate
} | ConvertTo-Json

Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $cppBody -ContentType "application/json"

# Java template
$javaTemplate = @'
import java.util.*;
import java.io.*;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Your code here
        return new int[]{};
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        
        String line = br.readLine();
        int[] nums = parseJsonArray(line);
        
        line = br.readLine();
        int target = Integer.parseInt(line);
        
        Solution sol = new Solution();
        int[] result = sol.twoSum(nums, target);
        
        System.out.println(arrayToJson(result));
    }
    
    private static int[] parseJsonArray(String json) {
        String content = json.substring(1, json.length() - 1);
        String[] parts = content.split(",");
        int[] arr = new int[parts.length];
        for (int i = 0; i < parts.length; i++) {
            arr[i] = Integer.parseInt(parts[i].trim());
        }
        return arr;
    }
    
    private static String arrayToJson(int[] arr) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < arr.length; i++) {
            if (i > 0) sb.append(",");
            sb.append(arr[i]);
        }
        sb.append("]");
        return sb.toString();
    }
}
'@

$javaBody = @{
    problemId = $problemId
    language = 3  # Java
    templateCode = $javaTemplate
} | ConvertTo-Json

Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $javaBody -ContentType "application/json"

# C# template
$csTemplate = @'
using System;
using System.Text.Json;

public class Solution {
    public int[] TwoSum(int[] nums, int target) {
        // Your code here
        return new int[]{};
    }
}

public class Program {
    public static void Main(string[] args) {
        string line = Console.ReadLine();
        int[] nums = JsonSerializer.Deserialize<int[]>(line);
        
        line = Console.ReadLine();
        int target = int.Parse(line);
        
        Solution sol = new Solution();
        int[] result = sol.TwoSum(nums, target);
        
        Console.WriteLine(JsonSerializer.Serialize(result));
    }
}
'@

$csBody = @{
    problemId = $problemId
    language = 1  # C#
    templateCode = $csTemplate
} | ConvertTo-Json

Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $csBody -ContentType "application/json"

Write-Host "Templates added successfully!"
