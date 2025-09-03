
const fs = require('fs');
const path = require('path');

// Configuration - check multiple possible source directories
const POSSIBLE_DIRS = ['./client/src', './src', './app', './components'];
const EXTENSIONS = ['.tsx', '.jsx', '.ts', '.js'];

// Patterns to detect mobile responsiveness issues
const RESPONSIVE_PATTERNS = {
  // Grid patterns that need responsive breakpoints
  gridCols: {
    pattern: /grid-cols-(\d+)(?![:\-])/g,
    description: 'Fixed grid columns without responsive breakpoints',
    suggestion: 'Add responsive breakpoints like grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
  },
  
  // Table patterns that need mobile overflow
  tableOverflow: {
    pattern: /<table|<Table|className="[^"]*table[^"]*"/g,
    description: 'Tables that may need mobile overflow handling',
    suggestion: 'Wrap tables in overflow-x-auto containers for mobile scrolling'
  },
  
  // Fixed pixel widths
  fixedWidths: {
    pattern: /w-\[\d+px\]|width:\s*\d+px/g,
    description: 'Fixed pixel widths that may not work on mobile',
    suggestion: 'Use responsive width classes or max-width instead'
  },
  
  // Large padding that should be reduced on mobile
  largePadding: {
    pattern: /p-(\d{2,})|px-(\d{2,})|py-(\d{2,})/g,
    description: 'Large padding that should be reduced on mobile',
    suggestion: 'Use responsive padding like p-4 md:p-8 lg:p-12'
  },
  
  // Missing mobile-first classes
  missingMobileFirst: {
    pattern: /className="[^"]*(?:grid|flex|hidden|block)[^"]*"(?![^"]*(?:sm:|md:|lg:|xl:))/g,
    description: 'Layout classes without mobile-first responsive design',
    suggestion: 'Consider mobile-first approach with sm:, md:, lg: breakpoints'
  },

  // Non-responsive text sizes
  largeText: {
    pattern: /text-(4xl|5xl|6xl|7xl|8xl|9xl)(?![:\-])/g,
    description: 'Large text that may be too big on mobile',
    suggestion: 'Use responsive text like text-2xl md:text-4xl lg:text-6xl'
  }
};

// Function to scan a file for mobile responsiveness issues
function scanFile(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    const issues = [];
    
    Object.entries(RESPONSIVE_PATTERNS).forEach(([key, config]) => {
      const matches = content.match(config.pattern);
      if (matches) {
        issues.push({
          type: key,
          description: config.description,
          suggestion: config.suggestion,
          matches: matches.length,
          examples: matches.slice(0, 3) // Show first 3 examples
        });
      }
    });
    
    return issues;
  } catch (error) {
    console.error(`Error reading file ${filePath}:`, error.message);
    return [];
  }
}

// Function to recursively find all relevant files
function findFiles(dir) {
  const files = [];
  
  try {
    if (!fs.existsSync(dir)) {
      return files;
    }
    
    const items = fs.readdirSync(dir);
    
    items.forEach(item => {
      const fullPath = path.join(dir, item);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory() && !item.startsWith('.') && item !== 'node_modules') {
        files.push(...findFiles(fullPath));
      } else if (stat.isFile() && EXTENSIONS.some(ext => item.endsWith(ext))) {
        files.push(fullPath);
      }
    });
  } catch (error) {
    console.error(`Error reading directory ${dir}:`, error.message);
  }
  
  return files;
}

// Find the correct source directory
function findSourceDirectory() {
  for (const dir of POSSIBLE_DIRS) {
    if (fs.existsSync(dir)) {
      console.log(`✅ Found source directory: ${dir}`);
      return dir;
    }
  }
  return null;
}

// Main execution
function runAudit() {
  console.log('🔍 Mobile Responsiveness Audit Tool\n');
  
  const sourceDir = findSourceDirectory();
  
  if (!sourceDir) {
    console.error('❌ No source directory found!');
    console.log('Looked for:', POSSIBLE_DIRS.join(', '));
    console.log('\nAvailable directories:');
    try {
      fs.readdirSync('./').forEach(item => {
        const stat = fs.statSync(item);
        if (stat.isDirectory()) {
          console.log(`  📁 ${item}`);
        }
      });
    } catch (error) {
      console.error('Error listing directories:', error.message);
    }
    return;
  }
  
  const files = findFiles(sourceDir);
  console.log(`📁 Scanning ${files.length} files in ${sourceDir}\n`);
  
  if (files.length === 0) {
    console.log('No relevant files found to scan.');
    return;
  }
  
  let totalIssues = 0;
  const issuesByType = {};
  const fileIssues = [];
  
  files.forEach(filePath => {
    const issues = scanFile(filePath);
    if (issues.length > 0) {
      fileIssues.push({ filePath, issues });
      
      issues.forEach(issue => {
        totalIssues++;
        issuesByType[issue.type] = (issuesByType[issue.type] || 0) + 1;
      });
    }
  });
  
  // Display results
  if (fileIssues.length > 0) {
    console.log('🚨 MOBILE RESPONSIVENESS ISSUES FOUND:\n');
    
    fileIssues.forEach(({ filePath, issues }) => {
      console.log(`📄 ${filePath}:`);
      
      issues.forEach(issue => {
        console.log(`  ⚠️  ${issue.description}`);
        console.log(`     💡 ${issue.suggestion}`);
        console.log(`     🔢 Found ${issue.matches} instances`);
        if (issue.examples.length > 0) {
          console.log(`     📝 Examples: ${issue.examples.join(', ')}`);
        }
        console.log('');
      });
    });
  }
  
  // Summary
  console.log('\n📊 SUMMARY:');
  console.log(`Total files scanned: ${files.length}`);
  console.log(`Files with issues: ${fileIssues.length}`);
  console.log(`Total issues found: ${totalIssues}`);
  
  if (Object.keys(issuesByType).length > 0) {
    console.log('\n📈 Issues by type:');
    Object.entries(issuesByType).forEach(([type, count]) => {
      console.log(`  • ${type}: ${count} files affected`);
    });
    
    console.log('\n🎯 RECOMMENDED ACTIONS:');
    console.log('1. 📱 Start with the most critical components (used across multiple pages)');
    console.log('2. 📐 Add responsive breakpoints: sm: (640px+), md: (768px+), lg: (1024px+)');
    console.log('3. 🧪 Test on mobile devices or browser dev tools');
    console.log('4. 📲 Consider mobile-first design approach');
    console.log('5. 🔄 Use responsive utilities: hidden sm:block, grid-cols-1 md:grid-cols-3');
  } else {
    console.log('🎉 No obvious mobile responsiveness issues found!');
    console.log('Your codebase appears to be mobile-friendly.');
  }
  
  console.log('\n✨ Happy mobile optimizing!');
}

// Run the audit
runAudit();
