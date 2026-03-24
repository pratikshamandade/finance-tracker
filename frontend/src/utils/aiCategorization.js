// AI-powered expense categorization engine
class AICategorizer {
  constructor() {
    this.patterns = {
      'Food & Dining': [
        'restaurant', 'cafe', 'lunch', 'dinner', 'breakfast', 'food', 'eat',
        'meal', 'pizza', 'burger', 'coffee', 'tea', 'bakery', 'bar', 'pub',
        'mcdonalds', 'kfc', 'dominos', 'starbucks', 'zomato', 'swiggy'
      ],
      'Transportation': [
        'uber', 'ola', 'taxi', 'bus', 'train', 'metro', 'fuel', 'petrol',
        'diesel', 'auto', 'rickshaw', 'travel', 'commute', 'parking',
        'toll', 'maintenance', 'repair', 'insurance', 'car', 'bike'
      ],
      'Shopping': [
        'amazon', 'flipkart', 'myntra', 'shopping', 'mall', 'store',
        'clothes', 'shoes', 'electronics', 'gadgets', 'fashion',
        'accessories', 'online shopping', 'purchase', 'buy'
      ],
      'Entertainment': [
        'netflix', 'prime video', 'hotstar', 'movie', 'cinema', 'theater',
        'concert', 'game', 'music', 'spotify', 'youtube premium',
        'streaming', 'entertainment', 'fun', 'hobby'
      ],
      'Bills & Utilities': [
        'electricity', 'water', 'gas', 'internet', 'wifi', 'broadband',
        'mobile', 'phone', 'bill', 'utility', 'maintenance', 'rent',
        'housing', 'property', 'emi'
      ],
      'Healthcare': [
        'hospital', 'clinic', 'doctor', 'medical', 'medicine', 'pharmacy',
        'health', 'fitness', 'gym', 'yoga', 'checkup', 'test', 'lab',
        'insurance', 'treatment'
      ],
      'Education': [
        'school', 'college', 'university', 'tuition', 'course', 'book',
        'stationery', 'education', 'learning', 'training', 'workshop',
        'seminar', 'certification'
      ],
      'Travel': [
        'flight', 'hotel', 'booking', 'travel', 'vacation', 'trip',
        'holiday', 'resort', 'airline', 'train', 'bus ticket',
        'make my trip', 'goibibo', 'booking.com'
      ],
      'Groceries': [
        'grocery', 'supermarket', 'vegetables', 'fruits', 'milk', 'bread',
        'eggs', 'dairy', 'kirana', 'provisions', 'bigbasket', 'grofers'
      ],
      'Personal Care': [
        'salon', 'spa', 'beauty', 'haircut', 'grooming', 'cosmetics',
        'skincare', 'wellness', 'massage', 'self care'
      ],
      'Savings & Investments': [
        'investment', 'mutual fund', 'stock', 'sip', 'fd', 'rd',
        'savings', 'insurance', 'premium', 'investment'
      ],
      'Other': [] // Default category
    };

    this.merchantPatterns = {
      'Food & Dining': [
        'mcdonalds', 'kfc', 'burger king', 'dominos', 'pizza hut',
        'starbucks', 'cafe coffee day', 'barista', 'subway',
        'food court', 'restaurant', 'dhaba'
      ],
      'Shopping': [
        'amazon', 'flipkart', 'myntra', 'ajio', 'nykaa', 'bigbazaar',
        'd mart', 'reliance', 'shoppers stop', 'lifestyle'
      ],
      'Entertainment': [
        'netflix', 'hotstar', 'prime video', 'sonyliv', 'zee5',
        'bookmyshow', 'pvr', 'inox', 'imax'
      ],
      'Transportation': [
        'uber', 'ola', 'rapido', 'meru', 'quick ride', 'namma yatri',
        'make my trip', 'irctc', 'redbus'
      ],
      'Groceries': [
        'bigbasket', 'grofers', 'd mart', 'more', 'spencer',
        'nature\'s basket', 'food hall'
      ]
    };

    this.userLearning = this.loadUserLearning();
  }

  // Load user's personal categorization patterns
  loadUserLearning() {
    try {
      return JSON.parse(localStorage.getItem('ai_categorization_learning')) || {};
    } catch {
      return {};
    }
  }

  // Save user's categorization patterns
  saveUserLearning() {
    localStorage.setItem('ai_categorization_learning', JSON.stringify(this.userLearning));
  }

  // Main categorization function
  categorizeExpense(description, amount, userCategory = null) {
    const text = description.toLowerCase().trim();
    
    // Get AI predictions with confidence scores
    const predictions = this.getPredictions(text, amount);
    
    // Learn from user correction if provided
    if (userCategory && predictions.length > 0 && userCategory !== predictions[0].category) {
      this.learnFromUser(text, userCategory);
    }
    
    return predictions;
  }

  // Get category predictions with confidence scores
  getPredictions(text, amount) {
    const scores = {};
    
    // Score based on keyword patterns
    Object.keys(this.patterns).forEach(category => {
      scores[category] = this.calculatePatternScore(text, category);
    });
    
    // Score based on merchant patterns
    Object.keys(this.merchantPatterns).forEach(category => {
      const merchantScore = this.calculateMerchantScore(text, category);
      scores[category] = Math.max(scores[category] || 0, merchantScore);
    });
    
    // Apply user learning
    Object.keys(this.userLearning).forEach(learnedText => {
      if (text.includes(learnedText.toLowerCase())) {
        const learnedCategory = this.userLearning[learnedText];
        scores[learnedCategory] = (scores[learnedCategory] || 0) + 30;
      }
    });
    
    // Convert scores to predictions with confidence
    const predictions = Object.entries(scores)
      .map(([category, score]) => ({
        category,
        confidence: this.normalizeConfidence(score),
        reason: this.getReason(text, category, score)
      }))
      .sort((a, b) => b.confidence - a.confidence);
    
    // Ensure we always have at least one prediction
    if (predictions.length === 0 || predictions[0].confidence < 20) {
      predictions.unshift({
        category: 'Other',
        confidence: 100,
        reason: 'No specific patterns detected'
      });
    }
    
    return predictions.slice(0, 3); // Return top 3 predictions
  }

  // Calculate score based on text patterns
  calculatePatternScore(text, category) {
    let score = 0;
    const patterns = this.patterns[category] || [];
    patterns.forEach(pattern => {
      if (text.includes(pattern)) {
        score += 10;
        // Bonus for exact matches
        if (text === pattern || new RegExp(`\\b${pattern}\\b`).test(text)) {
          score += 15;
        }
      }
    });
    return score;
  }

  // Calculate score based on merchant patterns
  calculateMerchantScore(text, category) {
    let score = 0;
    const merchants = this.merchantPatterns[category] || [];
    merchants.forEach(merchant => {
      if (text.includes(merchant)) {
        score += 25; // Higher weight for merchant matches
      }
    });
    return score;
  }

  // Normalize confidence score to 0-100
  normalizeConfidence(score) {
    return Math.min(100, Math.max(0, score));
  }

  // Get reason for categorization - FIXED VERSION
  getReason(text, category, score) {
    const reasons = [];
    
    // Check pattern matches - FIX: Add null check
    const patterns = this.patterns[category];
    if (patterns && Array.isArray(patterns)) {
      patterns.forEach(pattern => {
        if (text.includes(pattern)) {
          reasons.push(`Contains "${pattern}"`);
        }
      });
    }
    
    // Check merchant matches - FIX: Add null check
    const merchants = this.merchantPatterns[category];
    if (merchants && Array.isArray(merchants)) {
      merchants.forEach(merchant => {
        if (text.includes(merchant)) {
          reasons.push(`Merchant: ${merchant}`);
        }
      });
    }
    
    // Check user learning
    Object.keys(this.userLearning).forEach(learnedText => {
      if (text.includes(learnedText.toLowerCase()) && this.userLearning[learnedText] === category) {
        reasons.push(`Learned from your previous categorization`);
      }
    });
    
    return reasons.length > 0 ? reasons.join(', ') : 'General pattern match';
  }

  // Learn from user corrections
  learnFromUser(text, correctCategory) {
    // Extract key phrases from the text
    const words = text.split(/\s+/).filter(word => word.length > 3);
    
    words.forEach(word => {
      this.userLearning[word] = correctCategory;
    });
    
    // Also learn the full description for exact matches
    if (text.length > 5 && text.length < 50) {
      this.userLearning[text] = correctCategory;
    }
    
    this.saveUserLearning();
  }

  // Train with bulk data (for initial setup)
  trainWithData(trainingData) {
    trainingData.forEach(({ description, category }) => {
      this.learnFromUser(description.toLowerCase(), category);
    });
  }

  // Get categorization statistics
  getStats() {
    const totalLearned = Object.keys(this.userLearning).length;
    const categoriesLearned = new Set(Object.values(this.userLearning)).size;
    
    return {
      totalLearned,
      categoriesLearned,
      learningRate: totalLearned > 0 ? 'Active' : 'Initial'
    };
  }

  // Reset learning (for testing)
  resetLearning() {
    this.userLearning = {};
    this.saveUserLearning();
  }
}

// Create singleton instance
const aiCategorizer = new AICategorizer();

export default aiCategorizer;