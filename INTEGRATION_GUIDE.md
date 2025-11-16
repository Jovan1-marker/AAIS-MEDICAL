# MIMS Integration Guide

This guide explains how to set up and use external integrations with the Medical Information Management System.

## Table of Contents
1. [OCR (Image to Text) - OpenAI Vision](#ocr-image-to-text)
2. [Google Forms Integration](#google-forms-integration)
3. [Facebook Page Integration](#facebook-page-integration)

---

## OCR (Image to Text) - OpenAI Vision

### Purpose
Convert scanned images of old paper medical records into digital text that can be stored in the system.

### Current Status
The upload endpoint is ready at `/api/upload-image`. OCR text extraction requires OpenAI integration to be implemented.

### Setup Instructions

1. **Get OpenAI API Key**
   - Sign up at https://platform.openai.com/
   - Navigate to API Keys section
   - Create a new API key

2. **Install OpenAI Package**
```bash
npm install openai
```

3. **Add API Key to Environment**
   - Add the API key to your environment secrets as `OPENAI_API_KEY`

4. **Server Implementation** (Add to `server/index.js`)
```javascript
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Replace the existing upload-image endpoint with this:
app.post('/api/upload-image', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    if (!process.env.OPENAI_API_KEY) {
      return res.json({ 
        filename: req.file.filename,
        path: req.file.path,
        message: 'Image uploaded. OCR requires OpenAI API key configuration.'
      });
    }
    
    const imageBuffer = fs.readFileSync(req.file.path);
    const base64Image = imageBuffer.toString('base64');
    
    const response = await openai.chat.completions.create({
      model: "gpt-4-vision-preview",
      messages: [
        {
          role: "user",
          content: [
            { 
              type: "text", 
              text: "Extract all text from this medical record. Return it in a structured format." 
            },
            {
              type: "image_url",
              image_url: {
                url: `data:image/jpeg;base64,${base64Image}`
              }
            }
          ]
        }
      ],
      max_tokens: 1000
    });
    
    const extractedText = response.choices[0].message.content;
    
    res.json({ 
      filename: req.file.filename,
      path: req.file.path,
      extractedText: extractedText,
      message: 'Image processed successfully'
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

### Usage
1. Go to "Medical Records" section
2. Click "Upload Old Record (OCR)"
3. Select an image of a medical record
4. If OpenAI is configured, text will be extracted automatically
5. Review and save the extracted information

---

## Google Forms Integration

### Purpose
Import appointment data from Google Forms responses directly into MIMS.

### Setup Instructions

1. **Create Google Form**
   - Go to https://forms.google.com/
   - Create a form with these fields:
     - Patient ID (Short answer)
     - Patient Name (Short answer)
     - Contact Number (Short answer)
     - Preferred Date (Date)
     - Preferred Time (Short answer)
     - Checkup Type (Multiple choice)
     - Notes (Paragraph)

2. **Set up Google Sheets**
   - Link your form to a Google Sheet
   - Go to Extensions > Apps Script
   - Add this script to send data to MIMS:

```javascript
function onFormSubmit(e) {
  const responses = e.values;
  
  const appointmentData = {
    patient_id: getPatientIdFromName(responses[1]), // You'll need to implement this
    doctor_id: 1, // Default doctor or based on checkup type
    checkup_type_id: getCheckupTypeId(responses[5]),
    appointment_date: responses[3],
    appointment_time: responses[4],
    notes: responses[6]
  };
  
  // Send to MIMS API
  const url = 'https://your-mims-url.repl.co/api/appointments';
  const options = {
    method: 'POST',
    contentType: 'application/json',
    payload: JSON.stringify(appointmentData)
  };
  
  UrlFetchApp.fetch(url, options);
}

// Set up trigger: Edit > Current project's triggers > Add Trigger
// Choose: onFormSubmit, From form, On form submit
```

3. **Manual Import Method**
   - Export Google Form responses to Excel/CSV
   - Format data as JSON array
   - Send POST request to `/api/google-form-import`

### API Endpoint
```
POST /api/google-form-import
Content-Type: application/json

{
  "appointments": [
    {
      "patient_id": 1,
      "doctor_id": 1,
      "checkup_type_id": 1,
      "appointment_date": "2025-11-20",
      "appointment_time": "10:00",
      "notes": "Regular checkup"
    }
  ]
}
```

### Usage with curl
```bash
curl -X POST http://your-mims-url/api/google-form-import \
  -H "Content-Type: application/json" \
  -d '{
    "appointments": [
      {
        "patient_id": 1,
        "doctor_id": 1,
        "checkup_type_id": 1,
        "appointment_date": "2025-11-20",
        "appointment_time": "10:00",
        "notes": "From Google Forms"
      }
    ]
  }'
```

---

## Facebook Page Integration

### Purpose
Automatically fetch and display posts from your clinic's Facebook page in the News section.

### Setup Instructions

1. **Create Facebook App**
   - Go to https://developers.facebook.com/
   - Create a new app
   - Add Facebook Login and Pages products

2. **Get Page Access Token**
   - Go to Graph API Explorer
   - Select your app
   - Select your page
   - Get "page_access_token" with `pages_read_engagement` permission
   - Generate a long-lived token

3. **Add to Environment**
   - Store as `FACEBOOK_PAGE_ACCESS_TOKEN`
   - Store your page ID as `FACEBOOK_PAGE_ID`

4. **Server Implementation** (Add to `server/index.js`)
```javascript
import axios from 'axios';

// Fetch Facebook posts endpoint
app.get('/api/fetch-facebook-posts', async (req, res) => {
  try {
    const pageId = process.env.FACEBOOK_PAGE_ID;
    const accessToken = process.env.FACEBOOK_PAGE_ACCESS_TOKEN;
    
    const response = await axios.get(
      `https://graph.facebook.com/v18.0/${pageId}/posts`,
      {
        params: {
          fields: 'id,message,created_time,full_picture',
          access_token: accessToken,
          limit: 10
        }
      }
    );
    
    // Save posts to database
    for (const post of response.data.data) {
      await pool.query(
        `INSERT INTO news_posts (title, content, source, fb_post_id, posted_at)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (fb_post_id) DO NOTHING`,
        [
          post.message?.substring(0, 100) || 'Facebook Post',
          post.message || '',
          'facebook',
          post.id,
          post.created_time
        ]
      );
    }
    
    res.json({ message: 'Facebook posts fetched successfully', count: response.data.data.length });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Set up cron job to fetch posts every hour
```

5. **Add Unique Constraint to Database**
```sql
ALTER TABLE news_posts ADD CONSTRAINT unique_fb_post_id UNIQUE (fb_post_id);
```

### Manual Fetch
- Call the endpoint: `GET /api/fetch-facebook-posts`
- Posts will be imported into the News section

### Automated Fetch
Set up a cron job or scheduled task to call the endpoint regularly:
```bash
# Every hour
0 * * * * curl -X GET http://your-mims-url/api/fetch-facebook-posts
```

---

## Additional Notes

### Security Considerations
- Never commit API keys to version control
- Use environment variables for all sensitive data
- Implement proper authentication for API endpoints
- Use HTTPS in production

### Testing
- Test each integration in a development environment first
- Verify data formatting matches your database schema
- Monitor error logs for integration failures

### Support
For issues or questions about these integrations, please refer to:
- OpenAI Documentation: https://platform.openai.com/docs
- Google Apps Script Documentation: https://developers.google.com/apps-script
- Facebook Graph API Documentation: https://developers.facebook.com/docs/graph-api
