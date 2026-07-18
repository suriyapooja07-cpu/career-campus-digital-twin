import React, { useState } from 'react';

const QUESTIONS = [
    {
        q: "A train running at the speed of 60 km/hr crosses a pole in 9 seconds. What is the length of the train?",
        opts: ["120 metres", "180 metres", "324 metres", "150 metres"],
        answer: 3
    },
    {
        q: "The sum of ages of 5 children born at the intervals of 3 years each is 50 years. What is the age of the youngest child?",
        opts: ["4 years", "8 years", "10 years", "None of these"],
        answer: 0
    },
    {
        q: "Find the greatest number that will divide 43, 91 and 183 so as to leave the same remainder in each case.",
        opts: ["4", "7", "9", "13"],
        answer: 0
    },
    {
        q: "Which one of the following is not a prime number?",
        opts: ["31", "61", "71", "91"],
        answer: 3
    },
    {
        q: "1397 x 1397 = ?",
        opts: ["1951609", "1981709", "18362619", "2031719"],
        answer: 0
    }
];

export default function AptitudeTestComponent({ onComplete }) {
    const [current, setCurrent] = useState(0);
    const [score, setScore] = useState(0);

    const handleAnswer = (idx) => {
        const isCorrect = QUESTIONS[current].answer === idx;
        if (isCorrect) setScore((prev) => prev + 2); // 5 questions, 2 points each = 10 pts max

        if (current + 1 < QUESTIONS.length) {
            setCurrent(current + 1);
        } else {
            onComplete(isCorrect ? score + 2 : score);
        }
    };

    const q = QUESTIONS[current];

    return (
        <div style={{
            background: '#020817', border: '1px solid #1e293b', borderRadius: '12px', padding: '24px',
            animation: 'fadeIn 0.3s ease-out'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', color: '#94a3b8', fontSize: '13px' }}>
                <span>Question {current + 1} of {QUESTIONS.length}</span>
                <span>Max logical score: 10</span>
            </div>
            <h4 style={{ color: '#f1f5f9', fontSize: '16px', lineHeight: '1.5', marginBottom: '24px' }}>{q.q}</h4>

            <div style={{ display: 'grid', gap: '12px' }}>
                {q.opts.map((opt, i) => (
                    <button key={i} onClick={() => handleAnswer(i)} style={{
                        width: '100%', padding: '16px', background: 'rgba(255,255,255,0.05)', border: '1px solid #334155',
                        borderRadius: '8px', color: '#e2e8f0', fontSize: '14px', textAlign: 'left', cursor: 'pointer',
                        transition: 'background 0.2s', fontFamily: "'IBM Plex Sans', sans-serif"
                    }} onMouseOver={(e) => e.target.style.background = 'rgba(0,119,181,0.1)'}
                        onMouseOut={(e) => e.target.style.background = 'rgba(255,255,255,0.05)'}>
                        {opt}
                    </button>
                ))}
            </div>
        </div>
    );
}
