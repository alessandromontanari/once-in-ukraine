/**
 * Fetch ISW news from Gmail using Mistral's connectors
 * and push updates to GitHub repository
 */

/**
 * Search for the latest ISW email in Gmail
 * @returns {Promise<Object|null>} Thread ID or null if not found
 */
async function findLatestISWEmail() {
  try {
    // Search for emails from ISW (try multiple possible senders)
    const searchQueries = [
      'from:updates@mail.understandingwar.org',
      'from:understandingwar.org',
      'subject:"Russian Offensive Campaign Assessment"',
      'subject:ISW',
      'subject:"Institute for the Study of War"'
    ];

    for (const query of searchQueries) {
      console.log(`Searching with query: ${query}`);
      
      const result = await tools.connector_gmail.search_threads({
        query: query,
        pageSize: 1,
        includeTrash: false
      });

      if (result.threads && result.threads.length > 0) {
        console.log(`Found ${result.threads.length} thread(s) matching: ${query}`);
        // Return the most recent thread
        return result.threads[0].id;
      }
    }

    console.log('No ISW emails found');
    return null;
  } catch (error) {
    console.error('Error searching for ISW emails:', error);
    return null;
  }
}

/**
 * Get full thread content from Gmail
 * @param {string} threadId - Gmail thread ID
 * @returns {Promise<Object|null>} Thread data or null
 */
async function getThreadContent(threadId) {
  try {
    const thread = await tools.connector_gmail.get_thread({
      threadId: threadId,
      messageFormat: 'FULL_CONTENT'
    });
    return thread;
  } catch (error) {
    console.error('Error fetching thread:', error);
    return null;
  }
}

/**
 * Extract key points from ISW email HTML or plaintext
 * @param {string} content - Email HTML or plaintext body
 * @returns {Array<string>} Array of key points
 */
function extractKeyPoints(content) {
  const points = [];
  
  if (!content) {
    console.log('No content to extract points from');
    return points;
  }

  // Simple text-based extraction (ISW emails typically use bullet points)
  const lines = content.split('\n').map(l => l.trim());
  
  for (const line of lines) {
    // Skip empty lines and non-content lines
    if (!line || line.length < 20) continue;
    
    // Skip headers, footers, etc.
    if (line.toLowerCase().includes('unsubscribe') ||
        line.toLowerCase().includes('click here') ||
        line.toLowerCase().includes('view this email') ||
        line.toLowerCase().includes('forward to a friend') ||
        line.includes('http')) continue;
    
    // Clean up bullet points and numbering
    let cleanLine = line
      .replace(/^•\s*/, '')
      .replace(/^▪\s*/, '')
      .replace(/^-\s*/, '')
      .replace(/^\d+\.\s*/, '')
      .replace(/^\s*[A-Za-z]\.\s*/, '')
      .trim();
    
    if (cleanLine && cleanLine.length > 30) {
      points.push(cleanLine);
    }
    
    if (points.length >= 10) break; // Limit to 10 points
  }
  
  return points;
}

/**
 * Get the HTML body from a message
 * @param {Object} message - Gmail message object
 * @returns {string} HTML body or empty string
 */
function getMessageBody(message) {
  // Try to get HTML body first
  if (message.htmlBody) {
    return message.htmlBody;
  }
  
  // Fall back to plaintext
  if (message.plaintextBody) {
    return message.plaintextBody;
  }
  
  // If it's base64 encoded
  if (message.body && message.body.data) {
    try {
      const buff = Buffer.from(message.body.data, 'base64');
      return buff.toString('utf8');
    } catch (e) {
      console.error('Error decoding base64:', e);
    }
  }
  
  // Check payload parts
  if (message.payload && message.payload.parts) {
    for (const part of message.payload.parts) {
      if (part.mimeType === 'text/html' && part.body && part.body.data) {
        try {
          const buff = Buffer.from(part.body.data, 'base64');
          return buff.toString('utf8');
        } catch (e) {
          console.error('Error decoding part:', e);
        }
      }
      if (part.mimeType === 'text/plain' && part.body && part.body.data) {
        try {
          const buff = Buffer.from(part.body.data, 'base64');
          return buff.toString('utf8');
        } catch (e) {
          console.error('Error decoding part:', e);
        }
      }
    }
  }
  
  return '';
}

/**
 * Update news summary on GitHub
 * @param {Array<string>} points - Key points from ISW email
 * @returns {Promise<boolean>} Success status
 */
async function updateGitHubNewsSummary(points) {
  if (!points || points.length === 0) {
    console.log('No points to update');
    return false;
  }

  const summary = {
    last_updated: new Date().toISOString(),
    points: points
  };

  const content = JSON.stringify(summary, null, 2);

  try {
    // First, check if file exists to get the SHA
    let sha = null;
    try {
      const fileInfo = await tools.connector_github_app.get_file_contents({
        owner: 'alessandromontanari',
        repo: 'once-in-ukraine',
        path: 'data/news-summary.json',
        ref: 'main'
      });
      
      // The SHA is in the first text result
      if (fileInfo.content && fileInfo.content.length > 0) {
        sha = fileInfo.content[0].sha;
        console.log('Existing file SHA:', sha);
      }
    } catch (e) {
      console.log('File does not exist yet, creating new one');
    }

    // Update the file
    const result = await tools.connector_github_app.create_or_update_file({
      owner: 'alessandromontanari',
      repo: 'once-in-ukraine',
      path: 'data/news-summary.json',
      content: content,
      message: 'Automated: Update ISW news summary from Gmail',
      branch: 'main',
      sha: sha || undefined
    });

    console.log('File updated on GitHub:', result);
    return true;
  } catch (error) {
    console.error('Error updating GitHub file:', error);
    return false;
  }
}

/**
 * Main function to fetch ISW news from Gmail and update GitHub
 */
async function main() {
  console.log('='.repeat(60));
  console.log('Fetching ISW news from Gmail...');
  console.log('='.repeat(60));

  try {
    // Step 1: Find the latest ISW email
    const threadId = await findLatestISWEmail();
    
    if (!threadId) {
      console.log('⚠ No ISW email found');
      return;
    }

    console.log(`Found ISW email thread: ${threadId}`);

    // Step 2: Get the thread content
    const thread = await getThreadContent(threadId);
    
    if (!thread || !thread.messages || thread.messages.length === 0) {
      console.log('⚠ No messages in thread');
      return;
    }

    // Step 3: Extract the email body
    let emailContent = '';
    for (const message of thread.messages) {
      const body = getMessageBody(message);
      if (body) {
        emailContent = body;
        break; // Use the first message with content
      }
    }

    if (!emailContent) {
      console.log('⚠ Could not extract email content');
      return;
    }

    // Step 4: Extract key points
    const points = extractKeyPoints(emailContent);
    
    if (!points || points.length === 0) {
      console.log('⚠ No key points extracted from email');
      return;
    }

    console.log(`Extracted ${points.length} key points`);

    // Step 5: Update GitHub
    const success = await updateGitHubNewsSummary(points);
    
    if (success) {
      console.log('✅ Successfully updated news summary on GitHub');
    } else {
      console.log('❌ Failed to update GitHub');
    }

  } catch (error) {
    console.error('❌ Error in main:', error);
    process.exit(1);
  }
}

// Run the main function
if (typeof window === 'undefined') {
  // Node.js environment
  main().catch(console.error);
} else {
  // Browser/Mistral environment
  main();
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { findLatestISWEmail, getThreadContent, extractKeyPoints, updateGitHubNewsSummary, main };
}
