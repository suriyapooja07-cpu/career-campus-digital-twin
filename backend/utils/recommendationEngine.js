/**
 * CollaborateAI Recommendation Engine
 * Pure JS — no external dependencies.
 *
 * getRecommendations(project, allStudents, existingTeamMemberIds)
 *   project              – Project document (plain object or Mongoose doc)
 *   allStudents          – Array of Student documents
 *   existingTeamMemberIds – Array of Student ObjectId strings already on the team
 *
 * Returns: Array (max 20) sorted by score descending, each element:
 *   { student, score, matchingSkills, missingSkills, reason }
 */

// Mapping: project domain → learning goals that are relevant
const DOMAIN_GOAL_MAP = {
  'Artificial Intelligence': ['Learn AI', 'Research Projects', 'Win Hackathons'],
  'Machine Learning':        ['Learn AI', 'Research Projects', 'Build Portfolio'],
  'Data Science':            ['Learn AI', 'Build Portfolio', 'Research Projects'],
  'Web Development':         ['Learn Web Development', 'Improve Backend', 'Build Portfolio', 'Win Hackathons'],
  'Mobile App':              ['Learn Web Development', 'Build Portfolio', 'Win Hackathons'],
  'Cybersecurity':           ['Research Projects', 'Placement Preparation', 'Win Hackathons'],
  'IoT':                     ['Research Projects', 'Build Portfolio', 'Win Hackathons'],
  'Cloud Computing':         ['Improve Backend', 'Placement Preparation', 'Build Portfolio'],
  'Blockchain':              ['Research Projects', 'Build Portfolio', 'Win Hackathons'],
};

// Normalise a skill name string into the camelCase key used on the model
const SKILL_ALIAS = {
  python:          'python',
  java:            'java',
  'c/c++':         'cCpp',
  'c++':           'cCpp',
  'c':             'cCpp',
  ccpp:            'cCpp',
  javascript:      'javascript',
  js:              'javascript',
  html:            'html',
  css:             'css',
  react:           'react',
  reactjs:         'react',
  nodejs:          'nodejs',
  'node.js':       'nodejs',
  node:            'nodejs',
  flask:           'flask',
  django:          'django',
  express:         'express',
  expressjs:       'express',
  mysql:           'mysql',
  mongodb:         'mongodb',
  postgresql:      'postgresql',
  postgres:        'postgresql',
  machinelearning: 'machineLearning',
  'machine learning': 'machineLearning',
  ml:              'machineLearning',
  deeplearning:    'deepLearning',
  'deep learning': 'deepLearning',
  dl:              'deepLearning',
  nlp:             'nlp',
  'natural language processing': 'nlp',
  computervision:  'computerVision',
  'computer vision': 'computerVision',
  cv:              'computerVision',
  dataanalytics:   'dataAnalytics',
  'data analytics': 'dataAnalytics',
  analytics:       'dataAnalytics',
  git:             'git',
  github:          'github',
  docker:          'docker',
  firebase:        'firebase',
  aws:             'aws',
};

/**
 * Resolve a human-readable skill name to the camelCase model key.
 * Returns null if unrecognised.
 */
function resolveSkillKey(skillName) {
  if (!skillName) return null;
  const lower = skillName.toLowerCase().trim();
  if (SKILL_ALIAS[lower]) return SKILL_ALIAS[lower];
  // Try direct camelCase match (e.g. "machineLearning" already valid)
  return SKILL_ALIAS[lower] || lower;
}

/**
 * Safely get a technical skill value from a student document.
 * Handles both plain objects and Mongoose docs.
 */
function getSkillValue(student, key) {
  const skills = student.technicalSkills
    ? (typeof student.technicalSkills.toObject === 'function'
        ? student.technicalSkills.toObject()
        : student.technicalSkills)
    : {};
  const val = skills[key];
  return typeof val === 'number' ? val : 0;
}

/**
 * Get all technical skill values as a flat array of numbers.
 */
function getAllTechValues(student) {
  const skills = student.technicalSkills
    ? (typeof student.technicalSkills.toObject === 'function'
        ? student.technicalSkills.toObject()
        : student.technicalSkills)
    : {};
  return Object.values(skills).filter(v => typeof v === 'number');
}

/**
 * Get all soft skill values as a flat array of numbers.
 */
function getAllSoftValues(student) {
  const skills = student.softSkills
    ? (typeof student.softSkills.toObject === 'function'
        ? student.softSkills.toObject()
        : student.softSkills)
    : {};
  return Object.values(skills).filter(v => typeof v === 'number');
}

function avg(arr) {
  if (!arr || arr.length === 0) return 0;
  return arr.reduce((s, v) => s + v, 0) / arr.length;
}

/**
 * Main recommendation function.
 *
 * @param {Object} project              - Project document
 * @param {Array}  allStudents          - All Student documents
 * @param {Array}  existingTeamMemberIds - IDs of students already in the team (strings or ObjectIds)
 * @returns {Array} Top-20 recommendation objects sorted by score descending
 */
function getRecommendations(project, allStudents, existingTeamMemberIds = []) {
  const creatorId   = project.createdBy ? project.createdBy.toString() : null;
  const memberIdSet = new Set(existingTeamMemberIds.map(id => id.toString()));

  // Resolve required skills to model keys
  const requiredKeys = (project.requiredSkills || [])
    .map(resolveSkillKey)
    .filter(Boolean);

  // Domain → relevant goals
  const relevantGoals = DOMAIN_GOAL_MAP[project.domain] || [];

  // Filter students
  const candidates = allStudents.filter(s => {
    const sid = s._id.toString();
    if (creatorId && sid === creatorId) return false; // exclude creator
    if (memberIdSet.has(sid)) return false;            // exclude existing members
    return true;
  });

  const results = candidates.map(student => {
    const sid = student._id.toString();

    // ── 1. Skill Match (50%) ────────────────────────────────────────────────
    let skillMatchScore = 0;
    if (requiredKeys.length > 0) {
      const sumRatings = requiredKeys.reduce(
        (acc, key) => acc + getSkillValue(student, key),
        0
      );
      skillMatchScore = (sumRatings / (requiredKeys.length * 5)) * 100;
    }

    // ── 2. Goal Alignment (20%) ─────────────────────────────────────────────
    let goalScore = 0;
    if (relevantGoals.length > 0) {
      const studentGoals = student.learningGoals || [];
      const matchingGoalCount = relevantGoals.filter(g => studentGoals.includes(g)).length;
      goalScore = (matchingGoalCount / relevantGoals.length) * 100;
    }

    // ── 3. Experience Level (15%) ───────────────────────────────────────────
    const techVals = getAllTechValues(student);
    const experienceScore = (avg(techVals) / 5) * 100;

    // ── 4. Soft Skills (10%) ───────────────────────────────────────────────
    const softVals = getAllSoftValues(student);
    const softScore = (avg(softVals) / 5) * 100;

    // ── 5. Previous Collaboration (5%) ─────────────────────────────────────
    let prevCollabScore = 0;
    const history = student.teamHistory || [];
    const hasCollaborated = history.some(entry => {
      const entryTeam = entry.teamId ? entry.teamId.toString() : null;
      return memberIdSet.has(entryTeam);
    });
    if (hasCollaborated) prevCollabScore = 100;

    // ── Final weighted score ────────────────────────────────────────────────
    const finalScore = Math.round(
      (skillMatchScore * 0.50 +
       goalScore       * 0.20 +
       experienceScore * 0.15 +
       softScore       * 0.10 +
       prevCollabScore * 0.05) * 10
    ) / 10;

    // ── Matching / missing skills ───────────────────────────────────────────
    const matchingSkills = requiredKeys.filter(k => getSkillValue(student, k) >= 3);
    const missingSkills  = requiredKeys.filter(k => getSkillValue(student, k) < 2);

    // ── Human-readable reason ───────────────────────────────────────────────
    const reasonParts = [];

    if (skillMatchScore >= 70)
      reasonParts.push(`strong skill match (${matchingSkills.length}/${requiredKeys.length} required skills)`);
    else if (skillMatchScore >= 40)
      reasonParts.push(`moderate skill match (${matchingSkills.length}/${requiredKeys.length} required skills)`);
    else
      reasonParts.push(`limited skill overlap (${matchingSkills.length}/${requiredKeys.length} required skills)`);

    if (goalScore >= 50)
      reasonParts.push('aligned learning goals');

    if (experienceScore >= 60)
      reasonParts.push('high overall technical experience');

    if (softScore >= 60)
      reasonParts.push('strong soft skills');

    if (prevCollabScore === 100)
      reasonParts.push('previously collaborated with a team member');

    const reason = reasonParts.length > 0
      ? reasonParts.join('; ')
      : 'Potential fit based on profile';

    // ── Shape the student summary ───────────────────────────────────────────
    const studentSummary = {
      id:           sid,
      name:         student.name,
      email:        student.email,
      dept:         student.department,
      year:         student.year,
      college:      student.college,
      skills:       student.technicalSkills
                      ? (typeof student.technicalSkills.toObject === 'function'
                          ? student.technicalSkills.toObject()
                          : student.technicalSkills)
                      : {},
      softSkills:   student.softSkills
                      ? (typeof student.softSkills.toObject === 'function'
                          ? student.softSkills.toObject()
                          : student.softSkills)
                      : {},
      learningGoals: student.learningGoals || [],
      githubUrl:    student.githubUrl,
      linkedinUrl:  student.linkedinUrl,
    };

    return {
      student:       studentSummary,
      score:         finalScore,
      matchingSkills,
      missingSkills,
      reason,
    };
  });

  // Sort descending, take top 20
  results.sort((a, b) => b.score - a.score);
  return results.slice(0, 20);
}

module.exports = { getRecommendations };
