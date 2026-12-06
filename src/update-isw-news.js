/**
 * Main script to fetch ISW news from Gmail and update GitHub
 * Uses label: ISW-WarInUkraine and searches for emails with subject:
 * "Russian Offensive Campaign Assessment, [DATE]"
 */

/**
 * Search for the latest ISW email in Gmail
 * Prioritizes label:ISW-WarInUkraine, then falls back to subject search
 */
async function findLatestISWEmail() {
  // Search queries in order of priority
  const searchQueries = [
    'label:ISW-WarInUkraine',  // Primary: your custom label
    'subject:"Russian Offensive Campaign Assessment"',  // Exact subject match
    'from:updates@mail.understandingwar.org',
    'from:understandingwar.org'
  ];

  for (const query of searchQueries) {
    try {
      console.log(`  Searching with: ${query}`);
      
      const result = await tools.connector_gmail.search_threads({
        query: query,
        pageSize: 10,  // Get more threads to ensure we find the latest
        includeTrash: false
      });

      if (result.threads && result.threads.length > 0) {
        // Gmail returns threads in reverse chronological order (newest first)
        // So the first thread is already the most recent
        console.log(`  Found ${result.threads.length} thread(s)`);
        return result.threads[0].id;
      }
    } catch (error) {
      console.error(`  Error with query "${query}":`, error.message);
    }
  }

  console.log('  No ISW emails found');
  return null;
}

/**
 * Get full thread content from Gmail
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
 * Extract the date from ISW email subject
 * Subject format: "Russian Offensive Campaign Assessment, November 28, 2026"
 */
function extractDateFromSubject(subject) {
  if (!subject) return null;
  
  // Try to extract date from subject
  const dateMatch = subject.match(/,(\s*[A-Za-z]+\s+\d{1,2},\s*\d{4})/);
  if (dateMatch) {
    return dateMatch[1].trim();
  }
  
  return null;
}

/**
 * Get the message body from a Gmail message
 */
function getMessageBody(message) {
  if (message.htmlBody) return message.htmlBody;
  if (message.plaintextBody) return message.plaintextBody;
  
  if (message.body && message.body.data) {
    try {
      const buff = Buffer.from(message.body.data, 'base64');
      return buff.toString('utf8');
    } catch (e) {
      console.error('Error decoding base64:', e);
    }
  }
  
  if (message.payload && message.payload.parts) {
    for (const part of message.payload.parts) {
      if (part.body && part.body.data) {
        try {
          const buff = Buffer.from(part.body.data, 'base64');
          return buff.toString('utf8');
        } catch (e) {
          // Try next part
        }
      }
    }
  }
  
  return '';
}

/**
 * Extract key points from ISW email HTML or plaintext
 * Handles bullet points, numbered lists, and cleans up text
 */
function extractKeyPoints(content) {
  const points = [];
  if (!content) return points;
  const text = String(content).replace(/\r/g, '');
  const clean = (s) => s.trim().replace(/\s+/g, ' ');
  const isJunk = (s) => {
    const l = s.toLowerCase();
    return l.includes('unsubscribe') || l.includes('click here') || l.includes('http') || l.includes('www.');
  };
  // ISW emails are formatted as one long line: use the sections as delimiters.
  const grab = (segment) => {
    const sentences = segment.split(/(?<=\.)\s+/);
    for (const s of sentences) {
      const c = clean(s);
      if (!c || c.length < 30 || isJunk(c)) continue;
      points.push(c);
      if (points.length >= 10) return;
    }
  };
  // Preferred: the KEY TAKEAWAYS section (crisp one-sentence points)
  const ktStart = text.indexOf('KEY TAKEAWAYS');
  const ktEnd = text.indexOf('CONTINUE READING');
  if (ktStart !== -1 && ktEnd > ktStart) grab(text.slice(ktStart + 'KEY TAKEAWAYS'.length, ktEnd));
  // Fallback: the TOPLINES section
  if (points.length === 0) {
    const tlStart = text.indexOf('TOPLINES');
    const tlEnd = text.indexOf('READ THE FULL UPDATE');
    if (tlStart !== -1 && tlEnd > tlStart) grab(text.slice(tlStart + 'TOPLINES'.length, tlEnd));
  }
  // Last fallback: original line-based extraction (multiline plaintext emails)
  if (points.length === 0) {
    for (const raw of text.split('\n')) {
      const line = raw.trim();
      if (!line || line.length < 20) continue;
      const lower = line.toLowerCase();
      if (lower.includes('unsubscribe') || lower.includes('click here') ||
          lower.includes('view this email') || lower.includes('forward to a friend') ||
          lower.includes('http') || lower.includes('www.')) continue;
      const cleanLine = line.replace(/^[\u2022\u25AA-]\s*/, '').replace(/^\d+\.\s*/, '').trim();
      if (cleanLine.length > 30) points.push(cleanLine);
      if (points.length >= 10) break;
    }
  }
  return points;
}

/**
 * Update news summary on GitHub
 */
async function updateGitHubNewsSummary(points, date) {
  if (!points || points.length === 0) return false;

  const summary = {
    last_updated: new Date().toISOString(),
    assessment_date: date || new Date().toISOString().split('T')[0],
    points: points
  };

  const content = JSON.stringify(summary, null, 2);

  try {
    // Try to get existing file SHA
    let sha = null;
    try {
      const fileInfo = await tools.connector_github_app.get_file_contents({
        owner: 'alessandromontanari',
        repo: 'once-in-ukraine',
        path: 'data/news-summary.json',
        ref: 'main'
      });
      
      if (fileInfo.content && fileInfo.content.length > 0) {
        sha = fileInfo.content[0]?.sha || fileInfo.sha;
        console.log('  Found existing file, SHA:', sha);
      }
    } catch (e) {
      console.log('  File does not exist, creating new one');
    }

    // Update the file
    const result = await tools.connector_github_app.create_or_update_file({
      owner: 'alessandromontanari',
      repo: 'once-in-ukraine',
      path: 'data/news-summary.json',
      content: content,
      message: `Automated: Update ISW news summary (${date || 'latest'})`,
      branch: 'main',
      sha: sha || undefined
    });

    console.log('  ✓ GitHub update successful');
    return true;
  } catch (error) {
    console.error('  ❌ Error updating GitHub file:', error);
    return false;
  }
}

/**
 * Main function to update ISW news
 */
async function updateISWNews() {
  console.log('='.repeat(70));
  console.log('ISW News Update Script');
  console.log('Fetching latest ISW assessment from Gmail and updating GitHub...');
  console.log('='.repeat(70));
  console.log();

  try {
    // Step 1: Find the latest ISW email
    console.log('Step 1/5: Searching for ISW emails...');
    const threadId = await findLatestISWEmail();
    
    if (!threadId) {
      console.log('⚠ No ISW email found in your Gmail account.');
      console.log('   Please make sure:');
      console.log('   - You are subscribed to ISW newsletters');
      console.log('   - Emails are labeled with "ISW-WarInUkraine"');
      console.log('   - Emails are arriving at: a.montanari.05@gmail.com');
      return false;
    }

    console.log(`✓ Found ISW email thread: ${threadId}`);
    console.log();

    // Step 2: Get the thread content
    console.log('Step 2/5: Fetching email content...');
    const thread = await getThreadContent(threadId);
    
    if (!thread || !thread.messages || thread.messages.length === 0) {
      console.log('⚠ Could not fetch email thread content');
      return false;
    }

    console.log(`✓ Fetched thread with ${thread.messages.length} message(s)`);
    console.log();

    // Step 3: Extract email subject and body
    console.log('Step 3/5: Extracting email details...');
    let emailContent = '';
    let emailSubject = '';
    let assessmentDate = null;
    
    for (const message of thread.messages) {
      if (message.subject) {
        emailSubject = message.subject;
        assessmentDate = extractDateFromSubject(emailSubject);
        console.log(`  Subject: ${emailSubject}`);
        console.log(`  Date in subject: ${assessmentDate}`);
      }
      
      const body = getMessageBody(message);
      if (body) {
        emailContent = body;
        console.log(`  ✓ Found email body (${body.length} characters)`);
        break;
      }
    }

    if (!emailContent) {
      console.log('⚠ Could not extract email content');
      return false;
    }
    console.log();

    // Step 4: Extract key points
    console.log('Step 4/5: Extracting key points...');
    const points = extractKeyPoints(emailContent);
    
    if (!points || points.length === 0) {
      console.log('⚠ No key points extracted from email');
      console.log('   Email preview:', emailContent.substring(0, 500) + '...');
      return false;
    }

    console.log(`✓ Extracted ${points.length} key points:`);
    points.forEach((point, i) => {
      console.log(`   ${i+1}. ${point.substring(0, 80)}${point.length > 80 ? '...' : ''}`);
    });
    console.log();

    // Step 5: Update GitHub
    console.log('Step 5/5: Updating GitHub repository...');
    const success = await updateGitHubNewsSummary(points, assessmentDate);
    
    if (success) {
      console.log('✓ Successfully updated news-summary.json on GitHub!');
      console.log();
      console.log('='.repeat(70));
      console.log('✅ All done! Your website will show the updated news on next page load.');
      console.log(`   Assessment date: ${assessmentDate || 'latest'}`);
      console.log('='.repeat(70));
      return true;
    } else {
      console.log('❌ Failed to update GitHub');
      return false;
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.stack) {
      console.error(error.stack);
    }
    return false;
  }
}

// Run the script
updateISWNews().catch(console.error);
