import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Dictionary
const resources = {
  en: {
    translation: {
      // Navbar
      "Dashboard": "Village Dashboard",
      "New Complaint": "New Complaint",
      "Recent Issues": "Recent Issues",
      "Announcements": "Announcements",
      "Submit Complaint": "Submit Complaint",
      "Admin Panel": "Admin Panel",
      "Logout": "Logout",
      "Feedback": "Feedback",
      "Helpline": "Helpline",
      
      // Complaint Form
      "Title": "Complaint Title",
      "Category": "Category",
      "Description": "Detailed Description",
      "Emergency": "Mark as Emergency",
      "Upload": "Upload Evidence",
      "Record Voice": "Record Voice",
      
      // HomeRed
      "Home": "Home",
      
      // Dashboard
      "Village Dashboard": "Village Dashboard",
      "Stay updated with": "Stay updated with",
      "latest issues and announcements": "latest issues and announcements",
      "Community Complaints": "Community Complaints",
      "My Complaints": "My Complaints",
      "Loading complaints...": "Loading complaints...",
      "No complaints found": "No complaints found",
      
      // Complaint Card
      "Resolved": "Resolved",
      "In Progress": "In Progress",
      "Pending": "Pending",
      "Support": "Support",
      "Authorities Update": "Authorities Update",
      "Action Taken": "Action Taken",
      "No action taken yet": "No action taken yet",
      "Location tagged": "Location tagged",
      
      // Admin Panel
      "Admin Control Center": "Admin Control Center",
      "Total Complaints": "Total Complaints",
      "Emergencies": "Emergencies",
      "Recent Complaints Desk": "Recent Complaints Desk",
      "View Thermal Map": "View Thermal Map",
      "View Data Table": "View Data Table",
      "Export PDF Report": "Export PDF Report",
      "Status": "Status",
      "Title & User": "Title & User",
      "Category": "Category",
      "Upvotes": "Upvotes",
      "Action Image": "Action Image",
      "Action": "Action",
      "View Image": "View Image",
      "Upload": "Upload",
      "Create Announcement": "Create Announcement",
      "Announcement Title": "Announcement Title",
      "Announcement Content": "Announcement Content",
      "Post Announcement": "Post Announcement",
      "Recent Announcements": "Recent Announcements",
      "No announcements yet": "No announcements yet",
      
      // Feedback Page
      "Feedback": "Feedback",
      "We value your feedback": "We value your feedback! Help us improve the GramVoice platform.",
      "Share Your Feedback": "Share Your Feedback",
      "Thank you for feedback": "Thank you! Your feedback has been submitted successfully. We'll review it soon.",
      "Your Name": "Your Name",
      "Name": "Name",
      "Email": "Email",
      "Message": "Message",
      "Tell us what you think": "Tell us what you think... (min 10 characters)",
      "Submit Feedback": "Submit Feedback",
      "What Kind of Feedback?": "What Kind of Feedback?",
      "Response Time": "Response Time",
      
      // Helpline Page
      "Helpline & Emergency": "Helpline & Emergency",
      "Emergency Contacts": "Emergency Contacts (24/7)",
      "Police Emergency": "Police Emergency",
      "Ambulance": "Ambulance / Medical",
      "Fire Department": "Fire Department",
      "Support & Grievance Contacts": "Support & Grievance Contacts",
      "Call Now": "Call Now",
      "Important Information": "Important Information",
    }
  },
  mr: {
    translation: {
      // Navbar
      "Dashboard": "ग्राम डॅशबोर्ड",
      "New Complaint": "नवीन तक्रार",
      "Recent Issues": "अलीकडील समस्या",
      "Announcements": "घोषणा",
      "Submit Complaint": "तक्रार नोंदवा",
      "Admin Panel": "प्रशासन पॅनेल",
      "Logout": "लॉग आउट",
      "Feedback": "अभिप्राय",
      "Helpline": "सहायता नंबर",
      
      // Complaint Form
      "Title": "तक्रारीचा विषय",
      "Category": "श्रेणी",
      "Description": "सविस्तर माहिती",
      "Emergency": "तातडीची म्हणून चिन्हांकित करा",
      "Upload": "पुरावा अपलोड करा",
      "Record Voice": "आवाज रेकॉर्ड करा",
      
      // Home
      "Home": "घर",
      
      // Dashboard
      "Village Dashboard": "ग्राम डॅशबोर्ड",
      "Stay updated with": "सह अपडेट राहा",
      "latest issues and announcements": "नवीनतम समस्या आणि घोषणा",
      "Community Complaints": "समुदाय तक्रार",
      "My Complaints": "माझ्या तक्रार",
      "Loading complaints...": "तक्रार लोड केले जात आहेत...",
      "No complaints found": "कोणतीही तक्रार सापडली नाही",
      
      // Complaint Card
      "Resolved": "सुलझवले",
      "In Progress": "प्रक्रियेत",
      "Pending": "प्रलंबित",
      "Support": "समर्थन",
      "Authorities Update": "अधिकारी अपडेट",
      "Action Taken": "कारवाई केली",
      "No action taken yet": "अद्याप कोणतीही कारवाई केली नाही",
      "Location tagged": "स्थान टॅग केले",
      
      // Admin Panel
      "Admin Control Center": "प्रशासन नियंत्रण केंद्र",
      "Total Complaints": "एकूण तक्रार",
      "Emergencies": "आपातकाल",
      "Recent Complaints Desk": "अलीकडील तक्रार डेस्क",
      "View Thermal Map": "थर्मल मॅप पहा",
      "View Data Table": "डेटा टेबल पहा",
      "Export PDF Report": "PDF अहवाल निर्यात करा",
      "Status": "स्थिती",
      "Title & User": "शीर्षक आणि वापरकर्ता",
      "Category": "श्रेणी",
      "Upvotes": "अपव्हॉट्स",
      "Action Image": "कारवाई प्रतिमा",
      "Action": "कारवाई",
      "View Image": "प्रतिमा पहा",
      "Upload": "अपलोड करा",
      "Create Announcement": "घोषणा तयार करा",
      "Announcement Title": "घोषणा शीर्षक",
      "Announcement Content": "घोषणा सामग्री",
      "Post Announcement": "घोषणा पोस्ट करा",
      "Recent Announcements": "अलीकडील घोषणा",
      "No announcements yet": "अद्याप कोणतीही घोषणा नाही",
      
      // Feedback Page
      "Feedback": "अभिप्राय",
      "We value your feedback": "आम्ही आपल्या अभिप्रायाचे मूल्याधन करतो! GramVoice प्लॅटफॉर्म सुधारण्यात मदत करा.",
      "Share Your Feedback": "तुमचा अभिप्राय शेअर करा",
      "Thank you for feedback": "धन्यवाद! आपल्या अभिप्रायाची यशस्वीरित्या सादरीकरण केली गेली. आम्ही लवकरच त्याचा विचार करू.",
      "Your Name": "तुमचे नाव",
      "Name": "नाव",
      "Email": "ईमेल",
      "Message": "संदेश",
      "Tell us what you think": "आम्हाला सांगा की तुम्ही काय विचार करता... (किमान 10 वर्ण)",
      "Submit Feedback": "अभिप्राय सबमिट करा",
      "What Kind of Feedback?": "कोणत्या प्रकारचा अभिप्राय?",
      "Response Time": "प्रतिक्रिया वेळ",
      
      // Helpline Page
      "Helpline & Emergency": "सहायता नंबर आणि आपातकाल",
      "Emergency Contacts": "आपातकालीन संपर्क (24/7)",
      "Police Emergency": "पोलिस आपातकाल",
      "Ambulance": "रुग्णवाहिका / चिकित्सा",
      "Fire Department": "अग्निशमन विभाग",
      "Support & Grievance Contacts": "समर्थन आणि तक्रार संपर्क",
      "Call Now": "आता कॉल करा",
      "Important Information": "महत्वाची माहिती",
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: "en", // default
    fallbackLng: "en",
    interpolation: {
      escapeValue: false 
    }
  });

export default i18n;
