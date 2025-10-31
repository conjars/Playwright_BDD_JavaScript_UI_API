class SmartColumnMapper {
    constructor() {
        this.similarityThreshold = 0.7;
        this.commonMappings = new Map([
            // Common variations for first name
            ['firstname', 'firstName'],
            ['first_name', 'firstName'],
            ['fname', 'firstName'],
            ['first', 'firstName'],
            
            // Common variations for last name
            ['lastname', 'lastName'],
            ['last_name', 'lastName'],
            ['lname', 'lastName'],
            ['last', 'lastName'],
            
            // Email variations
            ['email_address', 'email'],
            ['emailaddress', 'email'],
            ['mail', 'email'],
            
            // Phone variations
            ['phone_number', 'phone'],
            ['phonenumber', 'phone'],
            ['contact', 'phone'],
            ['mobile', 'phone'],
            
            // Date variations
            ['date_of_birth', 'dob'],
            ['birthdate', 'dob'],
            ['birth_date', 'dob'],
            
            // Address variations
            ['street_address', 'address'],
            ['address_line_1', 'address'],
            ['addr', 'address']
        ]);
    }

    /**
     * Calculate similarity between two strings
     * @param {string} str1 
     * @param {string} str2 
     * @returns {number} Similarity score between 0 and 1
     */
    calculateSimilarity(str1, str2) {
        str1 = str1.toLowerCase().replace(/[^a-z0-9]/g, '');
        str2 = str2.toLowerCase().replace(/[^a-z0-9]/g, '');

        if (str1 === str2) return 1.0;
        if (str1.length === 0 || str2.length === 0) return 0.0;

        // Use Levenshtein distance for similarity
        const distance = this.levenshteinDistance(str1, str2);
        const maxLength = Math.max(str1.length, str2.length);
        return 1 - (distance / maxLength);
    }

    /**
     * Calculate Levenshtein distance between two strings
     */
    levenshteinDistance(str1, str2) {
        const m = str1.length;
        const n = str2.length;
        const dp = Array(m + 1).fill().map(() => Array(n + 1).fill(0));

        for (let i = 0; i <= m; i++) dp[i][0] = i;
        for (let j = 0; j <= n; j++) dp[0][j] = j;

        for (let i = 1; i <= m; i++) {
            for (let j = 1; j <= n; j++) {
                if (str1[i - 1] === str2[j - 1]) {
                    dp[i][j] = dp[i - 1][j - 1];
                } else {
                    dp[i][j] = 1 + Math.min(
                        dp[i - 1][j],     // deletion
                        dp[i][j - 1],     // insertion
                        dp[i - 1][j - 1]  // substitution
                    );
                }
            }
        }

        return dp[m][n];
    }

    /**
     * Find the best matching standard column name
     * @param {string} columnName 
     * @returns {string} Standardized column name
     */
    findBestMatch(columnName) {
        columnName = columnName.toLowerCase().trim();

        // Check direct mapping first
        if (this.commonMappings.has(columnName)) {
            return this.commonMappings.get(columnName);
        }

        // Find best match based on similarity
        let bestMatch = null;
        let highestSimilarity = 0;

        for (const [key, value] of this.commonMappings.entries()) {
            const similarity = this.calculateSimilarity(columnName, key);
            if (similarity > highestSimilarity && similarity >= this.similarityThreshold) {
                highestSimilarity = similarity;
                bestMatch = value;
            }
        }

        return bestMatch || columnName;
    }

    /**
     * Learn new mappings from successful matches
     * @param {string} original Original column name
     * @param {string} mapped Mapped column name
     */
    learnMapping(original, mapped) {
        if (original && mapped && original !== mapped) {
            this.commonMappings.set(original.toLowerCase(), mapped);
        }
    }
}

const smartColumnMapper = new SmartColumnMapper();
export default smartColumnMapper;
