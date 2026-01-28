// Test syntax check for Login.js
const fs = require('fs');

try {
  const loginCode = fs.readFileSync('./src/pages/Login.js', 'utf8');
  console.log('✅ Login.js file read successfully');
  console.log(`📝 File length: ${loginCode.length} characters`);
  console.log(`📝 Number of lines: ${loginCode.split('\n').length}`);
  
  // Check for common syntax issues
  const openBraces = (loginCode.match(/{/g) || []).length;
  const closeBraces = (loginCode.match(/}/g) || []).length;
  const openParens = (loginCode.match(/\(/g) || []).length;
  const closeParens = (loginCode.match(/\)/g) || []).length;
  
  console.log(`🔍 Open braces: ${openBraces}, Close braces: ${closeBraces}`);
  console.log(`🔍 Open parens: ${openParens}, Close parens: ${closeParens}`);
  
  if (openBraces !== closeBraces) {
    console.log('❌ Unbalanced braces detected!');
  }
  
  if (openParens !== closeParens) {
    console.log('❌ Unbalanced parentheses detected!');
  }
  
  console.log('✅ Basic syntax check completed');
  
} catch (error) {
  console.error('❌ Error reading file:', error.message);
}