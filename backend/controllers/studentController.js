const Profile = require('../models/Profile');
const Prediction = require('../models/Prediction');
const Resume = require('../models/Resume');
const LinkedInData = require('../models/LinkedInData');
const aiController = require('./aiController');

exports.getProfile = async (req, res) => {
    try {
        let profile = await Profile.findOne({ userId: req.user.userId });
        if (!profile) {
            profile = await Profile.create({ userId: req.user.userId });
        }
        const linkedInData = await LinkedInData.findOne({ userId: req.user.userId });
        res.json({ profile, linkedInData });
    } catch (err) {
        console.error('Get profile error:', err);
        res.status(500).json({ message: 'Failed to get profile.' });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const updates = { ...req.body, updatedAt: Date.now() };
        const profile = await Profile.findOneAndUpdate(
            { userId: req.user.userId },
            updates,
            { new: true, upsert: true }
        );
        res.json(profile);
    } catch (err) {
        console.error('Update profile error:', err);
        res.status(500).json({ message: 'Failed to update profile.' });
    }
};

exports.predict = async (req, res) => {
    try {
        const profile = await Profile.findOne({ userId: req.user.userId });
        if (!profile) {
            return res.status(400).json({ message: 'Complete your profile first.' });
        }

        const mockReq = {
            body: {
                cgpa: profile.cgpa,
                aptitudeScore: profile.aptitudeScore,
                backlogs: profile.backlogs,
                certificationsCount: profile.certificationsCount,
                preferredDomain: profile.preferredDomain
            }
        };

        let aiResult;
        const mockRes = {
            json: (data) => { aiResult = data; },
            status: (code) => ({ json: (data) => { aiResult = { error: true, ...data }; } })
        };

        await aiController.predictDomain(mockReq, mockRes);

        if (aiResult && !aiResult.error) {
            await Profile.findOneAndUpdate(
                { userId: req.user.userId },
                {
                    predictedDomain: aiResult.topDomain,
                    domainConfidences: aiResult.domainConfidences,
                    placementProbability: aiResult.placementProbability,
                    explanation: aiResult.explanation,
                    careerTimeline: aiResult.careerTimeline,
                    salaryTrends: aiResult.salaryTrends,
                    skillGaps: aiResult.skillGaps,
                    roadmap: aiResult.roadmap,
                    updatedAt: Date.now()
                }
            );

            await Prediction.create({
                userId: req.user.userId,
                domainConfidences: aiResult.domainConfidences,
                placementProbability: aiResult.placementProbability,
                topDomain: aiResult.topDomain
            });

            res.json(aiResult);
        } else {
            res.status(500).json({ message: aiResult?.message || 'Prediction failed.' });
        }
    } catch (err) {
        console.error('Predict error:', err);
        res.status(500).json({ message: 'Prediction failed.' });
    }
};

exports.getResume = async (req, res) => {
    try {
        const resume = await Resume.findOne({ userId: req.user.userId }).sort({ version: -1 });
        res.json(resume || null);
    } catch (err) {
        console.error('Get resume error:', err);
        res.status(500).json({ message: 'Failed to get resume.' });
    }
};

exports.generateResume = async (req, res) => {
    try {
        const profile = await Profile.findOne({ userId: req.user.userId });
        const linkedInData = await LinkedInData.findOne({ userId: req.user.userId });
        const User = require('../models/User');
        const user = await User.findById(req.user.userId);

        const mockReq = {
            body: {
                profile: profile ? profile.toObject() : {},
                linkedInData: linkedInData ? linkedInData.toObject() : {},
                userName: user ? user.name : req.user.name
            }
        };

        let aiResult;
        const mockRes = {
            json: (data) => { aiResult = data; },
            status: (code) => ({ json: (data) => { aiResult = { error: true, ...data }; } })
        };

        await aiController.generateResume(mockReq, mockRes);

        if (aiResult && !aiResult.error) {
            const existingResume = await Resume.findOne({ userId: req.user.userId }).sort({ version: -1 });
            const newVersion = existingResume ? existingResume.version + 1 : 1;

            const resume = await Resume.create({
                userId: req.user.userId,
                draft: aiResult.draft,
                atsScore: aiResult.atsScore,
                domainMatchScore: aiResult.domainMatchScore,
                suggestions: aiResult.suggestions,
                version: newVersion
            });

            res.json(resume);
        } else {
            res.status(500).json({ message: aiResult?.message || 'Resume generation failed.' });
        }
    } catch (err) {
        console.error('Generate resume error:', err);
        res.status(500).json({ message: 'Resume generation failed.' });
    }
};

exports.getInterview = async (req, res) => {
    try {
        const domain = req.query.domain;
        if (!domain) {
            return res.status(400).json({ message: 'Domain is required.' });
        }

        const mockReq = { body: { domain } };
        let aiResult;
        const mockRes = {
            json: (data) => { aiResult = data; },
            status: (code) => ({ json: (data) => { aiResult = { error: true, ...data }; } })
        };

        await aiController.interviewQuestions(mockReq, mockRes);

        if (aiResult && !aiResult.error) {
            res.json(aiResult);
        } else {
            res.status(500).json({ message: aiResult?.message || 'Interview prep failed.' });
        }
    } catch (err) {
        console.error('Interview error:', err);
        res.status(500).json({ message: 'Interview prep failed.' });
    }
};
