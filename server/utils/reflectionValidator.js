export function validateReflection({ central, facts, roundKeywords, roundQuestion }) {
  const validation = {
    isValid: false,
    score: 0,
    reason: ''
  };

  // Check character limits
  const totalChars = central.length + facts.join('').length;
  if (totalChars > 1028) {
    validation.reason = 'Reflection exceeds 1,028 character limit';
    return validation;
  }

  // Check minimum length
  if (central.length < 10) {
    validation.reason = 'Central reflection too short (minimum 10 characters)';
    return validation;
  }

  if (facts.some(fact => fact.length < 5)) {
    validation.reason = 'All facts must be at least 5 characters';
    return validation;
  }

  // Create combined text for keyword matching
  const reflectionText = `${central} ${facts.join(' ')}`.toLowerCase();
  const questionText = (roundQuestion || '').toLowerCase();
  
  // Enhanced keyword matching
  const keywordMatches = roundKeywords.filter(keyword => 
    reflectionText.includes(keyword.toLowerCase()) ||
    questionText.includes(keyword.toLowerCase())
  );

  // Check for keyword overlap (minimum 2 matches required)
  if (keywordMatches.length < 2) {
    validation.reason = `Need at least 2 topic-related keywords. Found: ${keywordMatches.length}`;
    return validation;
  }

  // Check for gibberish patterns
  const gibberishPatterns = [
    /(.)\1{4,}/, // Repeated characters (aaaaa)
    /^[a-z]{1,3}$/i, // Too short single words
    /^\d+$/, // Only numbers
    /^[^a-zA-Z0-9\s]+$/, // Only special characters
  ];

  const hasGibberish = gibberishPatterns.some(pattern => 
    pattern.test(central) || facts.some(fact => pattern.test(fact))
  );

  if (hasGibberish) {
    validation.reason = 'Reflection appears to contain invalid content';
    return validation;
  }

  // Calculate score based on quality indicators
  let score = 10; // Base score

  // Bonus for keyword richness
  if (keywordMatches.length >= 3) score += 2;
  if (keywordMatches.length >= 4) score += 3;

  // Bonus for length and detail
  if (totalChars > 200) score += 2;
  if (totalChars > 400) score += 3;

  // Bonus for fact diversity
  const uniqueWords = new Set(facts.join(' ').toLowerCase().split(/\s+/));
  if (uniqueWords.size > 15) score += 2;

  validation.isValid = true;
  validation.score = Math.min(score, 20); // Cap at 20 points
  validation.reason = `Good reflection! Matched ${keywordMatches.length} keywords.`;

  return validation;
}

// Test function for reflection validator
export function testReflectionValidator() {
  console.log('Testing reflection validator...');
  
  const testCases = [
    {
      name: 'Valid reflection',
      input: {
        central: 'JavaScript functions are essential programming constructs that help organize code',
        facts: ['Functions can accept parameters', 'They return values when called', 'Arrow functions have concise syntax'],
        roundKeywords: ['javascript', 'function', 'programming', 'code'],
        roundQuestion: 'What are JavaScript functions?'
      },
      expected: true
    },
    {
      name: 'Too short',
      input: {
        central: 'Short',
        facts: ['a', 'b', 'c'],
        roundKeywords: ['test'],
        roundQuestion: 'Test question?'
      },
      expected: false
    },
    {
      name: 'No keyword matches',
      input: {
        central: 'This reflection talks about completely unrelated topics and concepts',
        facts: ['Random fact one here', 'Another random fact', 'Third unrelated fact'],
        roundKeywords: ['javascript', 'programming'],
        roundQuestion: 'What is JavaScript?'
      },
      expected: false
    }
  ];

  testCases.forEach(test => {
    const result = validateReflection(test.input);
    const passed = result.isValid === test.expected;
    console.log(`${test.name}: ${passed ? 'PASS' : 'FAIL'} - ${result.reason}`);
  });
}