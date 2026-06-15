# Add language templates for all problems

$baseUrl = "http://localhost:5169/api/Problem"

# Problem IDs
$twoSumId = "1a2b3c4d-5e6f-7g8h-9i0j-1k2l3m4n5o6p"
$addTwoNumbersId = "2b3c4d5e-6f7g-8h9i-0j1k-2l3m4n5o6p7q"
$fizzBuzzId = "3c4d5e6f-7g8h-9i0j-1k2l-3m4n5o6p7q8r"

# ============================================================
# TWO SUM TEMPLATES
# ============================================================

# JavaScript - Two Sum
$jsTwoSum = @'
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
    problemId = $twoSumId
    language = 5
    templateCode = $jsTwoSum
} | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $jsBody -ContentType "application/json"

# Python - Two Sum
$pyTwoSum = @'
from typing import List

def twoSum(nums: List[int], target: int) -> List[int]:
    # enter the solution here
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
    problemId = $twoSumId
    language = 2
    templateCode = $pyTwoSum
} | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $pyBody -ContentType "application/json"

# C++ - Two Sum
$cppTwoSum = @'
#include <iostream>
#include <vector>
#include <string>
#include <sstream>

using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    // enter the solution here
    return {};
}

int main() {
    string line;
    getline(cin, line);
    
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
    problemId = $twoSumId
    language = 4
    templateCode = $cppTwoSum
} | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $cppBody -ContentType "application/json"

# Java - Two Sum
$javaTwoSum = @'
import java.util.*;
import java.io.*;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        // enter the solution here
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
    problemId = $twoSumId
    language = 3
    templateCode = $javaTwoSum
} | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $javaBody -ContentType "application/json"

# C# - Two Sum
$csTwoSum = @'
using System;
using System.Text.Json;

public class Solution {
    public int[] TwoSum(int[] nums, int target) {
        // enter the solution here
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
    problemId = $twoSumId
    language = 1
    templateCode = $csTwoSum
} | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $csBody -ContentType "application/json"

Write-Host "Two Sum templates added"

# ============================================================
# ADD TWO NUMBERS TEMPLATES
# ============================================================

# JavaScript - Add Two Numbers
$jsAddTwo = @'
function ListNode(val, next) {
    this.val = (val===undefined ? 0 : val);
    this.next = (next===undefined ? null : next);
}

function addTwoNumbers(l1, l2) {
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
    const l1 = JSON.parse(lines[0]);
    const l2 = JSON.parse(lines[1]);
    
    const list1 = arrayToList(l1);
    const list2 = arrayToList(l2);
    const result = addTwoNumbers(list1, list2);
    const resultArray = listToArray(result);
    
    console.log(JSON.stringify(resultArray));
});

function arrayToList(arr) {
    if (arr.length === 0) return null;
    const head = new ListNode(arr[0]);
    let current = head;
    for (let i = 1; i < arr.length; i++) {
        current.next = new ListNode(arr[i]);
        current = current.next;
    }
    return head;
}

function listToArray(head) {
    const arr = [];
    let current = head;
    while (current) {
        arr.push(current.val);
        current = current.next;
    }
    return arr;
}
'@

$jsBody = @{
    problemId = $addTwoNumbersId
    language = 5
    templateCode = $jsAddTwo
} | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $jsBody -ContentType "application/json"

# Python - Add Two Numbers
$pyAddTwo = @'
from typing import List, Optional

class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next

def addTwoNumbers(l1: Optional[ListNode], l2: Optional[ListNode]) -> Optional[ListNode]:
    # enter the solution here
    pass

if __name__ == "__main__":
    import sys
    import json
    
    input_data = sys.stdin.read().strip().split('\n')
    l1_arr = json.loads(input_data[0])
    l2_arr = json.loads(input_data[1])
    
    l1 = array_to_list(l1_arr)
    l2 = array_to_list(l2_arr)
    result = addTwoNumbers(l1, l2)
    result_arr = list_to_array(result)
    
    print(json.dumps(result_arr))

def array_to_list(arr):
    if not arr:
        return None
    head = ListNode(arr[0])
    current = head
    for val in arr[1:]:
        current.next = ListNode(val)
        current = current.next
    return head

def list_to_array(head):
    arr = []
    current = head
    while current:
        arr.append(current.val)
        current = current.next
    return arr
'@

$pyBody = @{
    problemId = $addTwoNumbersId
    language = 2
    templateCode = $pyAddTwo
} | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $pyBody -ContentType "application/json"

# C++ - Add Two Numbers
$cppAddTwo = @'
#include <iostream>
#include <vector>
#include <string>
#include <sstream>

using namespace std;

struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

ListNode* addTwoNumbers(ListNode* l1, ListNode* l2) {
    // enter the solution here
    return nullptr;
}

int main() {
    string line;
    getline(cin, line);
    vector<int> l1_arr = parseJsonArray(line);
    getline(cin, line);
    vector<int> l2_arr = parseJsonArray(line);
    
    ListNode* l1 = arrayToList(l1_arr);
    ListNode* l2 = arrayToList(l2_arr);
    ListNode* result = addTwoNumbers(l1, l2);
    vector<int> result_arr = listToArray(result);
    
    cout << "[";
    for (size_t i = 0; i < result_arr.size(); i++) {
        if (i > 0) cout << ",";
        cout << result_arr[i];
    }
    cout << "]" << endl;
    
    return 0;
}

vector<int> parseJsonArray(string json) {
    vector<int> arr;
    if (json.size() >= 2 && json[0] == '[' && json.back() == ']') {
        string content = json.substr(1, json.size() - 2);
        stringstream ss(content);
        string token;
        while (getline(ss, token, ',')) {
            arr.push_back(stoi(token));
        }
    }
    return arr;
}

ListNode* arrayToList(vector<int> arr) {
    if (arr.empty()) return nullptr;
    ListNode* head = new ListNode(arr[0]);
    ListNode* current = head;
    for (size_t i = 1; i < arr.size(); i++) {
        current->next = new ListNode(arr[i]);
        current = current->next;
    }
    return head;
}

vector<int> listToArray(ListNode* head) {
    vector<int> arr;
    ListNode* current = head;
    while (current) {
        arr.push_back(current->val);
        current = current->next;
    }
    return arr;
}
'@

$cppBody = @{
    problemId = $addTwoNumbersId
    language = 4
    templateCode = $cppAddTwo
} | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $cppBody -ContentType "application/json"

# Java - Add Two Numbers
$javaAddTwo = @'
import java.util.*;
import java.io.*;

class ListNode {
    int val;
    ListNode next;
    ListNode(int x) { val = x; }
}

class Solution {
    public ListNode addTwoNumbers(ListNode l1, ListNode l2) {
        // enter the solution here
        return null;
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        
        String line = br.readLine();
        int[] l1_arr = parseJsonArray(line);
        line = br.readLine();
        int[] l2_arr = parseJsonArray(line);
        
        ListNode l1 = arrayToList(l1_arr);
        ListNode l2 = arrayToList(l2_arr);
        
        Solution sol = new Solution();
        ListNode result = sol.addTwoNumbers(l1, l2);
        int[] result_arr = listToArray(result);
        
        System.out.println(arrayToJson(result_arr));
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
    
    private static ListNode arrayToList(int[] arr) {
        if (arr.length == 0) return null;
        ListNode head = new ListNode(arr[0]);
        ListNode current = head;
        for (int i = 1; i < arr.length; i++) {
            current.next = new ListNode(arr[i]);
            current = current.next;
        }
        return head;
    }
    
    private static int[] listToArray(ListNode head) {
        List<Integer> list = new ArrayList<>();
        ListNode current = head;
        while (current != null) {
            list.add(current.val);
            current = current.next;
        }
        int[] arr = new int[list.size()];
        for (int i = 0; i < list.size(); i++) {
            arr[i] = list.get(i);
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
    problemId = $addTwoNumbersId
    language = 3
    templateCode = $javaAddTwo
} | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $javaBody -ContentType "application/json"

# C# - Add Two Numbers
$csAddTwo = @'
using System;
using System.Text.Json;
using System.Collections.Generic;

public class ListNode {
    public int val;
    public ListNode next;
    public ListNode(int x) { val = x; }
}

public class Solution {
    public ListNode AddTwoNumbers(ListNode l1, ListNode l2) {
        // enter the solution here
        return null;
    }
}

public class Program {
    public static void Main(string[] args) {
        string line = Console.ReadLine();
        int[] l1_arr = JsonSerializer.Deserialize<int[]>(line);
        line = Console.ReadLine();
        int[] l2_arr = JsonSerializer.Deserialize<int[]>(line);
        
        ListNode l1 = ArrayToList(l1_arr);
        ListNode l2 = ArrayToList(l2_arr);
        
        Solution sol = new Solution();
        ListNode result = sol.AddTwoNumbers(l1, l2);
        int[] result_arr = ListToArray(result);
        
        Console.WriteLine(JsonSerializer.Serialize(result_arr));
    }
    
    private static ListNode ArrayToList(int[] arr) {
        if (arr.Length == 0) return null;
        ListNode head = new ListNode(arr[0]);
        ListNode current = head;
        for (int i = 1; i < arr.Length; i++) {
            current.next = new ListNode(arr[i]);
            current = current.next;
        }
        return head;
    }
    
    private static int[] ListToArray(ListNode head) {
        List<int> list = new List<int>();
        ListNode current = head;
        while (current != null) {
            list.Add(current.val);
            current = current.next;
        }
        return list.ToArray();
    }
}
'@

$csBody = @{
    problemId = $addTwoNumbersId
    language = 1
    templateCode = $csAddTwo
} | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $csBody -ContentType "application/json"

Write-Host "Add Two Numbers templates added"

# ============================================================
# FIZZBUZZ TEMPLATES
# ============================================================

# JavaScript - FizzBuzz
$jsFizz = @'
function fizzBuzz(n) {
    // enter the solution here
}

// Read input from stdin
const readline = require('readline');
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

rl.on('line', (line) => {
    const n = parseInt(line);
    const result = fizzBuzz(n);
    console.log(JSON.stringify(result));
});
'@

$jsBody = @{
    problemId = $fizzBuzzId
    language = 5
    templateCode = $jsFizz
} | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $jsBody -ContentType "application/json"

# Python - FizzBuzz
$pyFizz = @'
from typing import List

def fizzBuzz(n: int) -> List[str]:
    # enter the solution here
    pass

if __name__ == "__main__":
    import sys
    import json
    
    n = int(sys.stdin.read().strip())
    result = fizzBuzz(n)
    print(json.dumps(result))
'@

$pyBody = @{
    problemId = $fizzBuzzId
    language = 2
    templateCode = $pyFizz
} | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $pyBody -ContentType "application/json"

# C++ - FizzBuzz
$cppFizz = @'
#include <iostream>
#include <vector>
#include <string>

using namespace std;

vector<string> fizzBuzz(int n) {
    // enter the solution here
    return {};
}

int main() {
    int n;
    cin >> n;
    
    vector<string> result = fizzBuzz(n);
    
    cout << "[";
    for (size_t i = 0; i < result.size(); i++) {
        if (i > 0) cout << ",";
        cout << "\"" << result[i] << "\"";
    }
    cout << "]" << endl;
    
    return 0;
}
'@

$cppBody = @{
    problemId = $fizzBuzzId
    language = 4
    templateCode = $cppFizz
} | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $cppBody -ContentType "application/json"

# Java - FizzBuzz
$javaFizz = @'
import java.util.*;
import java.io.*;

class Solution {
    public List<String> fizzBuzz(int n) {
        // enter the solution here
        return new ArrayList<>();
    }
}

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        
        int n = Integer.parseInt(br.readLine().trim());
        
        Solution sol = new Solution();
        List<String> result = sol.fizzBuzz(n);
        
        System.out.println(listToJson(result));
    }
    
    private static String listToJson(List<String> list) {
        StringBuilder sb = new StringBuilder("[");
        for (int i = 0; i < list.size(); i++) {
            if (i > 0) sb.append(",");
            sb.append("\"").append(list.get(i)).append("\"");
        }
        sb.append("]");
        return sb.toString();
    }
}
'@

$javaBody = @{
    problemId = $fizzBuzzId
    language = 3
    templateCode = $javaFizz
} | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $javaBody -ContentType "application/json"

# C# - FizzBuzz
$csFizz = @'
using System;
using System.Text.Json;
using System.Collections.Generic;

public class Solution {
    public List<string> FizzBuzz(int n) {
        // enter the solution here
        return new List<string>();
    }
}

public class Program {
    public static void Main(string[] args) {
        int n = int.Parse(Console.ReadLine().Trim());
        
        Solution sol = new Solution();
        List<string> result = sol.FizzBuzz(n);
        
        Console.WriteLine(JsonSerializer.Serialize(result));
    }
}
'@

$csBody = @{
    problemId = $fizzBuzzId
    language = 1
    templateCode = $csFizz
} | ConvertTo-Json
Invoke-RestMethod -Uri "$baseUrl/templates" -Method Post -Body $csBody -ContentType "application/json"

Write-Host "FizzBuzz templates added"
Write-Host "All templates added successfully!"
