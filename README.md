# BFHL - Hierarchical Data Processor

A Full Stack application built for the Chitkara Full Stack Engineering Challenge that processes hierarchical relationships, detects cycles, and builds tree structures.

## Project Structure

```
OA/
├── server/
│   ├── server.js          # Express API server with core logic
│   ├── package.json       # Node.js dependencies
│   └── .env              # Environment variables (configure with your details)
├── frontend/
│   └── index.html        # Single-page frontend application
└── README.md
```

## Features

✓ **Tree Construction** - Builds hierarchical tree structures from node relationships
✓ **Cycle Detection** - Automatically detects and flags cyclic relationships
✓ **Duplicate Handling** - Identifies and filters duplicate edges
✓ **Depth Calculation** - Computes the longest path in each tree
✓ **Multiple Trees** - Handles multiple independent hierarchies in one dataset
✓ **Input Validation** - Validates node format (single uppercase letters with -> separator)
✓ **Simple UI** - Basic frontend that submits data and shows the raw JSON response
✓ **CORS Enabled** - API accepts requests from different origins

## API Specification

### Endpoint: POST /bfhl

**Request:**
```json
{
  "data": ["A->B", "A->C", "B->D"]
}
```

**Response:**
```json
{
  "user_id": "fullname_ddmmyyyy",
  "email_id": "your.email@college.edu",
  "college_roll_number": "your_roll_number",
  "hierarchies": [
    {
      "root": "A",
      "tree": {"A": {"B": {"D": {}}, "C": {}}},
      "depth": 3
    }
  ],
  "invalid_entries": [],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 1,
    "total_cycles": 0,
    "largest_tree_root": "A"
  }
}
```

## Valid Node Format

Each entry must follow the pattern: `X->Y`
- X and Y must be **single uppercase letters (A-Z)**
- Use the **arrow separator (-\>)**

### Invalid Formats
- "hello" - Not a node format
- "1->2" - Not uppercase letters
- "AB->C" - Multi-character parent
- "A-B" - Wrong separator
- "A->" - Missing child node
- "A->A" - Self-loop
- "" - Empty string
- " A->B " - Must trim whitespace

## Processing Rules

1. **Valid Format Validation** - Entries not matching X->Y format go to `invalid_entries`
2. **Duplicate Detection** - Repeated Parent->Child pairs: first occurrence used, rest in `duplicate_edges`
3. **Tree Construction** - Valid, non-duplicate edges build trees
4. **Root Finding** - A root is a node that never appears as a child
5. **Cycle Detection** - Returns `has_cycle: true` for cyclic groups with empty tree
6. **Depth Calculation** - Number of nodes on longest root-to-leaf path
7. **Multi-parent Handling** - First-encountered parent wins; others silently discarded

## Installation & Setup

### Backend

1. **Navigate to server directory:**
   ```bash
   cd server
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure .env file:**
   ```
   USER_ID=yourname_ddmmyyyy
   EMAIL_ID=your.email@college.edu
   COLLEGE_ROLL_NUMBER=your_roll_number
   PORT=5000
   ```

4. **Start the server:**
   ```bash
   npm run dev
   ```

The server will run on `http://localhost:5000`

### Frontend

1. **Open in browser:**
  - Simply open `frontend/index.html` in your web browser
    ```

2. **Configure API URL:**
  - Update the `API_URL` in the JavaScript section of `frontend/index.html` if deploying to a different server

## Submission Fields

When you submit the assignment, you will need these three values:

1. **Frontend URL**
  - The public URL where `index.html` is hosted

2. **Backend API Base URL**
  - Base URL only, without any extra path at the end
  - Example: `https://yourname-bfhl.herokuapp.com`
  - Do not add a trailing path like `/bfhl` here

3. **GitHub Repository URL**
  - Example: `https://github.com/SahilGarg15/BajajOA.git`

## Testing

### Example Input:
```
A->B
A->C
B->D
C->E
E->F
X->Y
Y->Z
Z->X
P->Q
Q->R
G->H
G->H
G->I
hello
1->2
A->
```

### Expected Output:
- Tree 1: A (depth: 4)
- Tree 2: X (cycle detected)
- Tree 3: P (depth: 3)
- Tree 4: G (depth: 2)
- Invalid entries: ["hello", "1->2", "A->"]
- Duplicate edges: ["G->H"]

## Technologies Used

**Backend:**
- Node.js
- Express.js
- CORS middleware

**Frontend:**
- HTML5
- CSS3 (Grid, Flexbox, Gradients)
- Vanilla JavaScript
- Fetch API

## Key Algorithms

### Cycle Detection
Uses Depth-First Search (DFS) with recursion stack to detect cycles in O(V+E) time.

### Tree Building
Constructs tree structures from valid edges, handling:
- Multiple independent trees
- Multi-parent nodes (diamond pattern)
- Connected components identification

### Depth Calculation
Recursive DFS to find longest root-to-leaf path.