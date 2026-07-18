const User = require('../models/User');
const Profile = require('../models/Profile');
const aiController = require('./aiController');

exports.getStudents = async (req, res) => {
    try {
        const { department, year, college } = req.user;
        const query = { role: 'student' };
        if (department) query.department = department;
        if (year) query.year = year;
        if (college) query.college = college;

        const students = await User.find(query).select('-password');
        const studentIds = students.map(s => s._id);
        const profiles = await Profile.find({ userId: { $in: studentIds } });

        const profileMap = {};
        profiles.forEach(p => { profileMap[p.userId.toString()] = p; });

        const result = students.map(s => ({
            ...s.toObject(),
            profile: profileMap[s._id.toString()] || null
        }));

        res.json(result);
    } catch (err) {
        console.error('Get students error:', err);
        res.status(500).json({ message: 'Failed to get students.' });
    }
};

exports.getAnalytics = async (req, res) => {
    try {
        const { department, year, college } = req.user;
        const query = { role: 'student' };
        if (department) query.department = department;
        if (year) query.year = year;
        if (college) query.college = college;

        const students = await User.find(query).select('_id');
        const studentIds = students.map(s => s._id);
        const profiles = await Profile.find({ userId: { $in: studentIds } });

        if (profiles.length === 0) {
            return res.json({
                totalStudents: students.length,
                avgCgpa: 0, avgAptitude: 0, avgTechnical: 0, avgSoftSkills: 0,
                avgPlacementProbability: 0,
                domainDistribution: [],
                atRiskCount: 0,
                topStudents: []
            });
        }

        const avg = (arr, key) => {
            const vals = arr.filter(p => p[key] != null).map(p => p[key]);
            return vals.length ? +(vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(2) : 0;
        };

        const domainMap = {};
        profiles.forEach(p => {
            if (p.predictedDomain) {
                domainMap[p.predictedDomain] = (domainMap[p.predictedDomain] || 0) + 1;
            }
        });

        const atRiskCount = profiles.filter(p => (p.placementProbability || 0) < 40).length;

        const topStudents = await Profile.find({ userId: { $in: studentIds }, placementProbability: { $ne: null } })
            .sort({ placementProbability: -1 })
            .limit(5)
            .populate('userId', 'name email department');

        res.json({
            totalStudents: students.length,
            avgCgpa: avg(profiles, 'cgpa'),
            avgAptitude: avg(profiles, 'aptitudeScore'),
            avgTechnical: avg(profiles, 'technicalSkills'),
            avgSoftSkills: avg(profiles, 'softSkills'),
            avgPlacementProbability: avg(profiles, 'placementProbability'),
            domainDistribution: Object.entries(domainMap).map(([domain, count]) => ({ domain, count })),
            atRiskCount,
            topStudents: topStudents.map(p => ({
                name: p.userId?.name,
                email: p.userId?.email,
                department: p.userId?.department,
                placementProbability: p.placementProbability,
                predictedDomain: p.predictedDomain,
                cgpa: p.cgpa
            }))
        });
    } catch (err) {
        console.error('Analytics error:', err);
        res.status(500).json({ message: 'Failed to get analytics.' });
    }
};

exports.getRecommendations = async (req, res) => {
    try {
        const analyticsReq = { ...req };
        let analyticsData;
        const analyticsRes = {
            json: (data) => { analyticsData = data; },
            status: (code) => ({ json: (data) => { analyticsData = { error: true, ...data }; } })
        };

        await exports.getAnalytics(analyticsReq, analyticsRes);

        if (!analyticsData || analyticsData.error) {
            return res.status(500).json({ message: 'Failed to get analytics for recommendations.' });
        }

        const mockReq = { body: { analytics: analyticsData } };
        let aiResult;
        const mockRes = {
            json: (data) => { aiResult = data; },
            status: (code) => ({ json: (data) => { aiResult = { error: true, ...data }; } })
        };

        await aiController.trainingAdvice(mockReq, mockRes);

        if (aiResult && !aiResult.error) {
            res.json(aiResult);
        } else {
            res.status(500).json({ message: 'Failed to get AI recommendations.' });
        }
    } catch (err) {
        console.error('Recommendations error:', err);
        res.status(500).json({ message: 'Failed to get recommendations.' });
    }
};
