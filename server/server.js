import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Validation function
function isValidNodeFormat(entry) {
  if (typeof entry !== 'string') return false;
  entry = entry.trim();
  if (entry.length === 0) return false;
  
  const pattern = /^[A-Z]->[A-Z]$/;
  if (!pattern.test(entry)) return false;
  
  const [parent, child] = entry.split('->');
  if (parent === child) return false; // Self-loop is invalid
  
  return true;
}

// Function to detect cycles using DFS
function hasCycle(graph, startNode, visited = new Set(), recursionStack = new Set()) {
  visited.add(startNode);
  recursionStack.add(startNode);
  
  if (graph[startNode]) {
    for (const child of graph[startNode]) {
      if (!visited.has(child)) {
        if (hasCycle(graph, child, visited, recursionStack)) {
          return true;
        }
      } else if (recursionStack.has(child)) {
        return true;
      }
    }
  }
  
  recursionStack.delete(startNode);
  return false;
}

// Function to build tree structure
function buildTree(graph, root) {
  const tree = {};
  
  function dfs(node, treeNode) {
    if (graph[node]) {
      for (const child of graph[node]) {
        treeNode[child] = {};
        dfs(child, treeNode[child]);
      }
    }
  }
  
  tree[root] = {};
  dfs(root, tree[root]);
  return tree;
}

// Function to calculate depth
function calculateDepth(tree) {
  function dfs(children) {
    const keys = Object.keys(children);
    if (keys.length === 0) {
      return 0;
    }
    
    let maxDepth = 0;
    for (const child in children) {
      const childDepth = 1 + dfs(children[child]);
      maxDepth = Math.max(maxDepth, childDepth);
    }
    
    return maxDepth;
  }
  
  const rootKey = Object.keys(tree)[0];
  const rootChildren = tree[rootKey];
  return 1 + dfs(rootChildren);
}

// Main processing function
function processData(dataArray) {
  const invalidEntries = [];
  const duplicateEdges = [];
  const validEdges = [];
  const seenEdges = new Set();
  
  // Step 1: Validate and filter entries
  for (let entry of dataArray) {
    entry = String(entry).trim();
    
    if (!isValidNodeFormat(entry)) {
      if (!invalidEntries.includes(entry)) {
        invalidEntries.push(entry);
      }
    } else {
      if (seenEdges.has(entry)) {
        if (!duplicateEdges.includes(entry)) {
          duplicateEdges.push(entry);
        }
      } else {
        seenEdges.add(entry);
        validEdges.push(entry);
      }
    }
  }
  
  // Step 2: Build graph
  const graph = {};
  const allNodes = new Set();
  const childNodes = new Set();
  
  for (const edge of validEdges) {
    const [parent, child] = edge.split('->');
    
    if (!graph[parent]) {
      graph[parent] = [];
    }
    
    // Check if child already has a parent (diamond case)
    if (!childNodes.has(child)) {
      graph[parent].push(child);
      childNodes.add(child);
    }
    
    allNodes.add(parent);
    allNodes.add(child);
  }
  
  // Step 3: Find connected components and determine roots
  const visited = new Set();
  const hierarchies = [];
  
  for (const node of allNodes) {
    if (!visited.has(node)) {
      // Find all nodes in this component
      const component = new Set();
      const stack = [node];
      
      while (stack.length > 0) {
        const current = stack.pop();
        if (!component.has(current)) {
          component.add(current);
          
          // Add parents
          for (const parent in graph) {
            if (graph[parent].includes(current) && !component.has(parent)) {
              stack.push(parent);
            }
          }
          
          // Add children
          if (graph[current]) {
            for (const child of graph[current]) {
              if (!component.has(child)) {
                stack.push(child);
              }
            }
          }
        }
      }
      
      component.forEach(n => visited.add(n));
      
      // Find root (node with no parent in component)
      let root = null;
      for (const n of component) {
        let hasParent = false;
        for (const parent in graph) {
          if (component.has(parent) && graph[parent].includes(n)) {
            hasParent = true;
            break;
          }
        }
        
        if (!hasParent) {
          if (root === null || n < root) {
            root = n;
          }
        }
      }
      
      // If no root found (pure cycle), use lexicographically smallest
      if (root === null) {
        root = Array.from(component).sort()[0];
      }
      
      // Check for cycles in this component
      let cycleExists = false;
      const componentGraph = {};
      for (const n of component) {
        if (graph[n]) {
          componentGraph[n] = graph[n].filter(child => component.has(child));
        }
      }
      
      // Check cycle from root
      const visitedCycle = new Set();
      const recursionStack = new Set();
      
      function checkCycle(n, visited, stack) {
        visited.add(n);
        stack.add(n);
        
        if (componentGraph[n]) {
          for (const child of componentGraph[n]) {
            if (!visited.has(child)) {
              if (checkCycle(child, visited, stack)) {
                return true;
              }
            } else if (stack.has(child)) {
              return true;
            }
          }
        }
        
        stack.delete(n);
        return false;
      }
      
      cycleExists = checkCycle(root, visitedCycle, recursionStack);
      
      const hierarchy = {
        root: root
      };
      
      if (cycleExists) {
        hierarchy.tree = {};
        hierarchy.has_cycle = true;
      } else {
        hierarchy.tree = buildTree(graph, root);
        hierarchy.depth = calculateDepth(hierarchy.tree);
      }
      
      hierarchies.push(hierarchy);
    }
  }
  
  // Step 4: Calculate summary
  const totalTrees = hierarchies.filter(h => !h.has_cycle).length;
  const totalCycles = hierarchies.filter(h => h.has_cycle).length;
  
  let largestTreeRoot = null;
  let maxDepth = 0;
  
  for (const hierarchy of hierarchies) {
    if (!hierarchy.has_cycle && hierarchy.depth > maxDepth) {
      maxDepth = hierarchy.depth;
      largestTreeRoot = hierarchy.root;
    } else if (!hierarchy.has_cycle && hierarchy.depth === maxDepth) {
      if (largestTreeRoot === null || hierarchy.root < largestTreeRoot) {
        largestTreeRoot = hierarchy.root;
      }
    }
  }
  
  return {
    user_id: process.env.USER_ID,
    email_id: process.env.EMAIL_ID,
    college_roll_number: process.env.COLLEGE_ROLL_NUMBER,
    hierarchies: hierarchies,
    invalid_entries: invalidEntries,
    duplicate_edges: duplicateEdges,
    summary: {
      total_trees: totalTrees,
      total_cycles: totalCycles,
      largest_tree_root: largestTreeRoot || ""
    }
  };
}

app.post('/bfhl', (req, res) => {
  try {
    const { data } = req.body;
    
    if (!data || !Array.isArray(data)) {
      return res.status(400).json({ error: 'Invalid input: data must be an array' });
    }
    
    const result = processData(data);
    res.json(result);
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/', (req, res) => {
  res.json({ message: 'BFHL API is running' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
