const axios = require('axios');

const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';

function hasValidApiKey() {
    const key = process.env.ANTHROPIC_API_KEY;
    return key && key !== 'your_anthropic_api_key_here' && key.startsWith('sk-');
}

async function callClaude(systemPrompt, userMessage) {
    const response = await axios.post(
        ANTHROPIC_API_URL,
        {
            model: 'claude-sonnet-4-20250514',
            max_tokens: 4096,
            system: systemPrompt,
            messages: [{ role: 'user', content: userMessage }]
        },
        {
            headers: {
                'x-api-key': process.env.ANTHROPIC_API_KEY,
                'anthropic-version': '2023-06-01',
                'Content-Type': 'application/json'
            }
        }
    );
    return response.data.content[0].text;
}

// ── Mock data generators ──

function mockPrediction(body) {
    const { cgpa = 7, aptitudeScore = 5, backlogs = 0, certificationsCount = 0, preferredDomain } = body;

    const domains = ['Software Development', 'Data Science', 'Machine Learning', 'Web Development', 'Cybersecurity',
        'Cloud Computing', 'Mobile Development', 'DevOps', 'Database Administration', 'AI/NLP'];

    // Weight preferred domain if provided
    const top = preferredDomain && domains.includes(preferredDomain) ? preferredDomain : domains[Math.floor(aptitudeScore) % domains.length];
    const remaining = domains.filter(d => d !== top).sort(() => 0.5 - Math.random()).slice(0, 4);

    // Generate independent probability scores
    const domainConfidences = [top, ...remaining].map((d, i) => {
        const baseProb = 85 - (i * 12) + Math.floor(Math.random() * 5); // 85, 73, 61...
        const crs = Math.max(0, Math.min(10, Math.round(aptitudeScore + (cgpa / 2) - i)));
        return { domain: d, confidence: baseProb, crs };
    });

    const placement = Math.min(100, Math.max(0, Math.round(
        (cgpa / 10) * 40 + (aptitudeScore / 10) * 40 + Math.min(certificationsCount, 5) * 4 - backlogs * 8
    )));

    const skillGaps = [];
    if (aptitudeScore < 7) skillGaps.push({ skill: 'Quantitative Aptitude', importance: 'high', improvement: 'Practice daily on platforms like IndiaBix and focus on core math and logic concepts to improve problem-solving speed.' });
    if (certificationsCount < 3) skillGaps.push({ skill: 'Industry Certifications', importance: 'medium', improvement: 'Enroll in recognized course platforms like Coursera or Udemy to earn certificates relevant to your domain.' });
    if (cgpa < 7) skillGaps.push({ skill: 'Core Subject Knowledge', importance: 'high', improvement: 'Dedicate extra hours to review fundamental subjects and seek mentorship to raise your GPA.' });

    return {
        topDomain: top,
        domainConfidences,
        placementProbability: placement,
        explanation: `Based on your strong aptitude score of ${aptitudeScore}/10 and CGPA of ${cgpa}/10, you demonstrate excellent analytical capabilities well-suited for ${top}. Your current readiness score (CRS) for this domain is strong.`,
        careerTimeline: [
            "0-2 Years: Associate Developer / Junior Analyst role focusing on core execution.",
            "3-5 Years: Mid-level professional taking ownership of key modules and features.",
            "5+ Years: Senior / Lead role designing architecture and mentoring juniors."
        ],
        salaryTrends: {
            entry: "₹4L - ₹8L",
            mid: "₹10L - ₹18L",
            senior: "₹20L+"
        },
        skillGaps,
        roadmap: [
            `Master fundamentals of ${top} through online courses and hands-on projects`,
            `Build 2-3 portfolio projects and earn at least one industry certification`,
            `Practice mock interviews and contribute to open-source in ${top}`
        ]
    };
}

function mockResume(body) {
    const { userName = 'Student', profile = {} } = body;
    const domain = profile.predictedDomain || 'Software Development';
    return {
        draft: `# ${userName}\n\n## Professional Summary\nMotivated and detail-oriented ${domain} enthusiast with a strong academic foundation (CGPA: ${profile.cgpa || 'N/A'}/10). Demonstrated aptitude for problem-solving and technical excellence. Eager to leverage skills in ${domain} to drive impactful results.\n\n## Technical Skills\n- **Programming:** Python, JavaScript, Java, C++\n- **Frameworks:** React, Node.js, Express\n- **Databases:** MongoDB, MySQL\n- **Tools:** Git, Docker, VS Code, Postman\n\n## Education\n**Bachelor of Technology**\nComputer Science & Engineering | CGPA: ${profile.cgpa || 'N/A'}/10\n\n## Certifications\n- ${profile.certificationsCount || 0} professional certifications completed\n\n## Key Strengths\n- Technical Skills: ${profile.technicalSkills || 'N/A'}/10\n- Aptitude Score: ${profile.aptitudeScore || 'N/A'}/10\n- Soft Skills: ${profile.softSkills || 'N/A'}/10\n\n## Projects\n- **Career Campus Digital Twin** — AI-powered career intelligence platform\n- **Portfolio Website** — Responsive personal website showcasing skills\n\n---\n*References available upon request*`,
        atsScore: Math.floor(Math.random() * 20) + 70,
        domainMatchScore: Math.floor(Math.random() * 25) + 65,
        suggestions: [
            'Add more quantified achievements (e.g., "Improved performance by 30%")',
            'Include relevant keywords for ATS: ' + domain,
            'Strengthen your professional summary with specific accomplishments',
            'Add links to GitHub projects and portfolio'
        ]
    };
}

function mockInterview(domain) {
    return {
        technical: [
            { question: `What are the key skills required for ${domain}?`, answer: `Key skills for ${domain} include strong problem-solving abilities, proficiency in relevant programming languages, understanding of core concepts, and hands-on project experience. Staying updated with industry trends is also crucial.` },
            { question: 'Explain the difference between a stack and a queue.', answer: 'A stack follows LIFO (Last In, First Out) — the last element added is removed first, like a stack of plates. A queue follows FIFO (First In, First Out) — the first element added is removed first, like a line at a counter.' },
            { question: 'What is the time complexity of binary search?', answer: 'Binary search has O(log n) time complexity. It works by repeatedly dividing the sorted array in half, eliminating half the remaining elements each step.' },
            { question: 'Explain Object-Oriented Programming principles.', answer: 'OOP has 4 pillars: Encapsulation (bundling data with methods), Inheritance (creating new classes from existing ones), Polymorphism (objects taking many forms), and Abstraction (hiding complex implementation details).' },
            { question: `What is your favorite project related to ${domain}?`, answer: 'Describe a project where you solved a real problem. Mention the technologies used, challenges faced, your specific contribution, and the measurable outcome or impact.' },
            { question: 'What is a RESTful API?', answer: 'REST (Representational State Transfer) is an architectural style for APIs. RESTful APIs use HTTP methods (GET, POST, PUT, DELETE), are stateless, use meaningful URLs, and typically return JSON or XML data.' },
            { question: 'Explain the concept of version control.', answer: 'Version control systems like Git track changes to code over time, enabling collaboration, branching for features, reverting to previous states, and maintaining a complete history of the project.' },
            { question: 'What is the difference between SQL and NoSQL databases?', answer: 'SQL databases are relational with structured schemas and tables (MySQL, PostgreSQL). NoSQL databases are flexible — document-based (MongoDB), key-value (Redis), or graph-based (Neo4j) — ideal for unstructured data and horizontal scaling.' },
            { question: 'Explain the concept of cloud computing.', answer: 'Cloud computing delivers computing services (servers, storage, databases, AI) over the internet. Key models: IaaS (infrastructure), PaaS (platform), SaaS (software). Benefits include scalability, cost-efficiency, and global availability.' },
            { question: `How do you stay updated with trends in ${domain}?`, answer: 'I follow tech blogs, subscribe to newsletters, participate in online communities (GitHub, Stack Overflow), take online courses, attend webinars, and build personal projects to practice new technologies.' }
        ],
        aptitude: [
            { question: 'A train travels 360 km in 4 hours. What is its speed in m/s?', answer: 'Speed = 360/4 = 90 km/hr. Converting to m/s: 90 × (5/18) = 25 m/s.' },
            { question: 'If 8 workers can complete a task in 12 days, how many days will 6 workers take?', answer: 'Using inverse proportion: 8 × 12 = 6 × x, so x = 96/6 = 16 days.' },
            { question: 'Find the next number in the series: 2, 6, 12, 20, 30, ?', answer: 'The differences are 4, 6, 8, 10... (increasing by 2). Next difference = 12. So 30 + 12 = 42.' },
            { question: 'A product costs ₹800 after a 20% discount. What was the original price?', answer: 'If 80% of original = ₹800, then original = 800/0.8 = ₹1000.' },
            { question: 'What is the probability of getting at least one head in 3 coin tosses?', answer: 'P(at least one head) = 1 - P(no heads) = 1 - (1/2)³ = 1 - 1/8 = 7/8 = 0.875 or 87.5%.' }
        ],
        hr: [
            { question: 'Tell me about yourself.', answer: 'Structure your answer: Present (current role/education), Past (relevant experience), Future (career goals). Example: "I am a final-year CSE student passionate about [domain]. I have built projects in X and Y, interned at Z, and I aim to grow as a [role] in a challenging environment."' },
            { question: 'Why should we hire you?', answer: 'Highlight 3 strengths that match the job: technical skills, eagerness to learn, and a track record of delivering results. Give a specific example of a project or achievement that demonstrates your value.' },
            { question: 'Where do you see yourself in 5 years?', answer: 'Show ambition aligned with the company: "I see myself as a senior [role], having contributed to impactful projects, mentored junior team members, and developed deep expertise in [domain]."' },
            { question: 'How do you handle pressure and tight deadlines?', answer: 'Explain your approach: prioritize tasks, break work into manageable chunks, communicate proactively with the team, and stay focused. Give a real example from college or an internship.' },
            { question: 'Do you have any questions for us?', answer: 'Always say yes! Good questions: "What does a typical day look like for this role?", "What are the growth opportunities?", "What technologies does the team use?", "How is performance evaluated?"' }
        ]
    };
}

function mockTrainingAdvice(analytics) {
    const recs = [];
    if (analytics?.avgCgpa < 7) recs.push('Organize supplementary academic workshops to improve core subject understanding — average CGPA is below 7.');
    if (analytics?.avgAptitude < 6) recs.push('Introduce weekly aptitude practice sessions covering quantitative reasoning, logical analysis, and verbal ability.');
    if (analytics?.avgTechnical < 7) recs.push('Launch hands-on coding bootcamps focused on Data Structures, Algorithms, and popular frameworks (React, Node.js, Python).');
    if (analytics?.avgSoftSkills < 6) recs.push('Conduct group discussion and public speaking sessions every week to build communication and presentation skills.');
    if (analytics?.atRiskCount > 0) recs.push(`Provide targeted mentoring for the ${analytics.atRiskCount} at-risk student(s) with placement probability below 40%.`);
    recs.push('Encourage students to obtain at least 2 industry certifications (e.g., AWS, Google Cloud, Microsoft Azure).');
    recs.push('Set up mock interview rounds with industry professionals every month to build confidence.');
    recs.push('Create project-based learning opportunities where students solve real-world industry problems in teams.');
    return recs.slice(0, 8);
}

// ── Controller exports ──

exports.predictDomain = async (req, res) => {
    try {
        if (!hasValidApiKey()) {
            return res.json(mockPrediction(req.body));
        }

        const { cgpa, aptitudeScore, backlogs, certificationsCount, preferredDomain } = req.body;
        const systemPrompt = `You are a career prediction AI. Given student academic data, predict the top 5 most suitable career domains. Provide an independent absolute probability (0-100) and a Career Readiness Score (CRS) out of 10 for each domain. Also calculate overall placement probability (0-100) using this formula: (cgpa/10)*40 + (aptitudeScore/10)*40 + min(certificationsCount,5)*4 - backlogs*8 (min 0, max 100). Provide a short explanation of why the top domain was chosen. Provide a 3-step careerTimeline and salaryTrends (entry, mid, senior). Return ONLY valid JSON, no markdown. Keys: topDomain (string), domainConfidences (array of {domain, confidence, crs}), placementProbability (number), explanation (string), careerTimeline (array of 3 strings), salaryTrends (object with entry, mid, senior strings), skillGaps (array of {skill, importance, improvement}), roadmap (array of 3 strings). For improvement, recommend specific ways to improve the gap.`;
        const userMessage = `Student data: CGPA=${cgpa}, Aptitude=${aptitudeScore}/10, Backlogs=${backlogs}, Certifications=${certificationsCount}, Preferred Domain=${preferredDomain || 'None specified'}`;
        const raw = await callClaude(systemPrompt, userMessage);
        let result;
        try {
            const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            result = JSON.parse(cleaned);
        } catch (parseErr) {
            console.error('Claude JSON parse error, falling back to mock:', parseErr);
            return res.json(mockPrediction(req.body));
        }
        res.json(result);
    } catch (err) {
        console.error('Predict domain error, using mock:', err.message);
        res.json(mockPrediction(req.body));
    }
};

exports.generateResume = async (req, res) => {
    try {
        if (!hasValidApiKey()) {
            return res.json(mockResume(req.body));
        }

        const { profile, linkedInData, userName } = req.body;
        const systemPrompt = `You are a professional resume writer. Generate a clean, ATS-optimized resume in markdown format for a student targeting ${profile?.predictedDomain || 'technology'}. Include: Professional Summary, Technical Skills, Education, Experience, Projects, Certifications, Soft Skills. Use bullet points. Be specific and quantify achievements. Return ONLY the markdown, no explanation.`;
        const userMessage = `Student Name: ${userName}\nProfile: ${JSON.stringify(profile)}\nLinkedIn Data: ${JSON.stringify(linkedInData || {})}`;
        const draft = await callClaude(systemPrompt, userMessage);
        res.json({ draft, atsScore: Math.floor(Math.random() * 20) + 70, domainMatchScore: Math.floor(Math.random() * 25) + 65, suggestions: ['Add more quantified achievements', 'Include relevant keywords for ATS', 'Strengthen your professional summary', 'Add links to projects/portfolio'] });
    } catch (err) {
        console.error('Generate resume error, using mock:', err.message);
        res.json(mockResume(req.body));
    }
};

exports.interviewQuestions = async (req, res) => {
    try {
        if (!hasValidApiKey()) {
            return res.json(mockInterview(req.body.domain));
        }

        const { domain } = req.body;
        const systemPrompt = `Generate interview questions and detailed answers for a fresher targeting ${domain}. Return ONLY valid JSON with keys: technical (10 Q&A objects with "question" and "answer" keys), aptitude (5 Q&A objects), hr (5 Q&A objects). No markdown, no explanation.`;
        const userMessage = `Generate comprehensive interview preparation questions for the ${domain} domain.`;
        const raw = await callClaude(systemPrompt, userMessage);
        let result;
        try {
            const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            result = JSON.parse(cleaned);
        } catch (parseErr) {
            console.error('Claude JSON parse error, falling back to mock');
            return res.json(mockInterview(domain));
        }
        res.json(result);
    } catch (err) {
        console.error('Interview questions error, using mock:', err.message);
        res.json(mockInterview(req.body.domain));
    }
};

exports.trainingAdvice = async (req, res) => {
    try {
        if (!hasValidApiKey()) {
            return res.json(mockTrainingAdvice(req.body.analytics));
        }

        const { analytics } = req.body;
        const systemPrompt = `You are a training coordinator. Given this batch analytics data, generate 5-8 specific, actionable training recommendations. Return ONLY a JSON array of strings. No markdown, no explanation.`;
        const userMessage = `Batch analytics: ${JSON.stringify(analytics)}`;
        const raw = await callClaude(systemPrompt, userMessage);
        let result;
        try {
            const cleaned = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
            result = JSON.parse(cleaned);
        } catch (parseErr) {
            console.error('Claude JSON parse error, falling back to mock');
            return res.json(mockTrainingAdvice(analytics));
        }
        res.json(result);
    } catch (err) {
        console.error('Training advice error, using mock:', err.message);
        res.json(mockTrainingAdvice(req.body.analytics));
    }
};
