const LinkedInData = require('../models/LinkedInData');

const MOCK_DATA = {
    name: "Priya Subramaniam",
    headline: "B.Tech CSE Final Year | AI/ML Enthusiast | 2 Patents Filed",
    avatar: "PS",
    location: "Chennai, Tamil Nadu, India",
    certificates: [
        { title: "Deep Learning Specialization", issuer: "Coursera / DeepLearning.AI", date: "Feb 2024", type: "course", credentialId: "CRS-DL-2024-7743", skills: ["Python", "TensorFlow", "CNNs"] },
        { title: "Google Cloud Professional Data Engineer", issuer: "Google Cloud", date: "Apr 2024", type: "certification", credentialId: "GCP-PDE-2024-1192", skills: ["BigQuery", "Dataflow", "GCP"] },
        { title: "HackFest 2024 — 1st Place", issuer: "NIT Trichy", date: "Jan 2024", type: "hackathon", credentialId: "HF24-NIT-001", skills: ["Innovation", "Rapid Prototyping"] },
        { title: "Research Paper: Federated Learning for IoT Devices", issuer: "IEEE IoTJ 2024", date: "Mar 2024", type: "paper", credentialId: "IEEE-IOTJ-2024-0341", skills: ["Federated Learning", "IoT", "Privacy"] },
        { title: "Full Stack Web Development Bootcamp", issuer: "Udemy", date: "Aug 2023", type: "course", credentialId: "UDM-FSW-8821", skills: ["React", "Node.js", "MongoDB"] }
    ],
    internships: [
        { role: "Machine Learning Intern", company: "Samsung R&D Institute India", duration: "May 2024 – Jul 2024", location: "Bengaluru, India", description: "Developed an on-device NLP model for smart reply features. Reduced inference time by 35% using quantization.", skills: ["PyTorch", "ONNX", "Edge AI"] },
        { role: "Data Science Intern", company: "Freshworks Inc.", duration: "Dec 2023 – Feb 2024", location: "Chennai, India", description: "Built customer churn prediction models with 89% accuracy. Automated reporting pipeline saving 20 hours/week.", skills: ["Python", "scikit-learn", "Tableau"] }
    ],
    projects: [
        { title: "MediScan — AI-powered Diagnostic Assistant", description: "Chest X-ray analysis using EfficientNet achieving 94% accuracy. Deployed as a web app with FastAPI backend.", skills: ["EfficientNet", "FastAPI", "React", "GCP"], link: "https://github.com/priya/mediscan", date: "2024" },
        { title: "SmartGrid — Energy Consumption Optimizer", description: "LSTM-based time series forecasting for campus energy demand. Integrated with IoT sensor data.", skills: ["LSTM", "IoT", "InfluxDB", "Grafana"], link: "https://github.com/priya/smartgrid", date: "2023" },
        { title: "LinguaBot — Multilingual Chatbot", description: "Transformer-based chatbot supporting Tamil, Hindi, and English with 92% intent accuracy.", skills: ["Transformers", "FastAPI", "React", "Docker"], link: "https://github.com/priya/linguabot", date: "2023" }
    ]
};

exports.extract = async (req, res) => {
    try {
        const { linkedinUrl, accessToken } = req.body;
        if (!linkedinUrl) {
            return res.status(400).json({ message: 'LinkedIn URL is required.' });
        }

        const urlPattern = /linkedin\.com\/(in|pub)\//;
        if (!urlPattern.test(linkedinUrl)) {
            return res.status(400).json({ message: 'Invalid LinkedIn URL. Must contain linkedin.com/in/ or linkedin.com/pub/' });
        }

        if (accessToken) {
            try {
                const axios = require('axios');
                const profileRes = await axios.get('https://api.linkedin.com/v2/me', {
                    headers: { 'Authorization': `Bearer ${accessToken}` }
                });
                return res.json({
                    name: `${profileRes.data.localizedFirstName} ${profileRes.data.localizedLastName}`,
                    headline: profileRes.data.headline || '',
                    avatar: `${(profileRes.data.localizedFirstName || '')[0]}${(profileRes.data.localizedLastName || '')[0]}`,
                    location: '',
                    certificates: [],
                    internships: [],
                    projects: []
                });
            } catch (apiErr) {
                console.error('LinkedIn API error, falling back to mock:', apiErr.message);
            }
        }

        // Return mock data
        res.json(MOCK_DATA);
    } catch (err) {
        console.error('LinkedIn extract error:', err);
        res.status(500).json({ message: 'LinkedIn extraction failed.' });
    }
};

exports.merge = async (req, res) => {
    try {
        const { userId } = req.params;
        const { linkedinData } = req.body;

        if (!linkedinData) {
            return res.status(400).json({ message: 'LinkedIn data is required.' });
        }

        const data = await LinkedInData.findOneAndUpdate(
            { userId },
            {
                userId,
                certificates: linkedinData.certificates || [],
                internships: linkedinData.internships || [],
                projects: linkedinData.projects || [],
                extractedAt: Date.now()
            },
            { new: true, upsert: true }
        );

        res.json({ message: 'LinkedIn data merged successfully!', data });
    } catch (err) {
        console.error('LinkedIn merge error:', err);
        res.status(500).json({ message: 'Failed to merge LinkedIn data.' });
    }
};
