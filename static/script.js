const messageElement = document.getElementById('message');

function showMessage(text, type) {
    messageElement.textContent = text;
    messageElement.className = `message ${type}`;
    setTimeout(() => {
        messageElement.className = 'message';
    }, 4000);
}

function getGradeClass(grade) {
    return `grade-${grade.toLowerCase()}`;
}

function addSubjectField() {
    const container = document.getElementById('subjectsContainer');
    const newPair = document.createElement('div');
    newPair.className = 'subject-pair';
    newPair.innerHTML = `
        <div class="form-group">
            <label>Subject:</label>
            <input type="text" class="subject-input" placeholder="Enter subject name" required>
        </div>

        <div class="form-group">
            <label>Marks (0-100):</label>
            <input type="number" class="marks-input" min="0" max="100" placeholder="Enter marks" required>
        </div>
        
        <button type="button" class="btn btn-remove" onclick="removeSubjectField(this)">Remove</button>
    `;
    container.appendChild(newPair);
}

function removeSubjectField(button) {
    button.parentElement.remove();
}

document.getElementById('studentForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('studentName').value.trim();
    
    if (!name) {
        showMessage('Please enter student name', 'error');
        return;
    }

    const subjectInputs = document.querySelectorAll('.subject-input');
    const marksInputs = document.querySelectorAll('.marks-input');
    
    if (subjectInputs.length === 0) {
        showMessage('Please add at least one subject', 'error');
        return;
    }

    const subjects = [];
    let valid = true;

    for (let i = 0; i < subjectInputs.length; i++) {
        const subject = subjectInputs[i].value.trim();
        const marks = parseInt(marksInputs[i].value);

        if (!subject || !marks) {
            showMessage('Please fill all subject and marks fields', 'error');
            valid = false;
            break;
        }

        if (marks < 0 || marks > 100) {
            showMessage('Marks must be between 0 and 100', 'error');
            valid = false;
            break;
        }

        subjects.push({ subject, marks });
    }

    if (!valid) return;

    try {
        const response = await fetch('/add-student-subjects', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, subjects })
        });

        const data = await response.json();

        if (response.ok) {
            showMessage(`✓ Added ${subjects.length} subject(s) for ${name}`, 'success');
            document.getElementById('studentForm').reset();
            document.getElementById('subjectsContainer').innerHTML = `
                <div class="subject-pair">
                    <div class="form-group">
                        <label>Subject:</label>
                        <input type="text" class="subject-input" placeholder="Enter subject name" required>
                    </div>

                    <div class="form-group">
                        <label>Marks (0-100):</label>
                        <input type="number" class="marks-input" min="0" max="100" placeholder="Enter marks" required>
                    </div>
                </div>
            `;
            document.getElementById('studentName').focus();
        } else {
            showMessage(`✗ ${data.error}`, 'error');
        }
    } catch (error) {
        showMessage('Error adding student', 'error');
        console.error(error);
    }
});

async function viewResults() {
    try {
        const response = await fetch('/get-results');
        const data = await response.json();

        if (response.ok) {
            displayResults(data);
        } else {
            document.getElementById('resultsContainer').innerHTML =
                '<p class="empty-message">📊 No student data available. Add some records first!</p>';
        }
    } catch (error) {
        document.getElementById('resultsContainer').innerHTML =
            '<p class="empty-message">Error loading results</p>';
        console.error(error);
    }
}

function displayResults(data) {
    let html = '';

    // Class Statistics
    html += `
        <div class="class-stats">
            <h3>Class Statistics</h3>
            <div class="class-mean">Class Mean: ${data.class_mean}</div>
        </div>
    `;

    // Student Results
    html += '<h3 style="color: #333; margin-bottom: 20px;">Individual Results</h3>';
    for (const [student, info] of Object.entries(data.students)) {
        html += `
            <div class="student-card">
                <h3>${student}</h3>
                <ul class="subject-list">
        `;

        for (const [subject, mark] of Object.entries(info.subjects)) {
            const grade = (mark >= 70) ? 'A' : (mark >= 60) ? 'B' : (mark >= 50) ? 'C' : (mark >= 40) ? 'D' : 'F';
            html += `
                <li>
                    <span>${subject}</span>
                    <span>
                        ${mark} 
                        <span class="grade-badge ${getGradeClass(grade)}">${grade}</span>
                    </span>
                </li>
            `;
        }

        html += `
                </ul>
                <div class="student-stats">
                    <div class="stat">
                        <div class="stat-label">Average</div>
                        <div class="stat-value">${info.average}</div>
                    </div>
                    <div class="stat">
                        <div class="stat-label">Overall</div>
                        <div class="stat-value grade-badge ${getGradeClass(info.grade)}">${info.grade}</div>
                    </div>
                </div>
            </div>
        `;
    }

    // Class Ranking
    html += `
        <h3 style="color: #333; margin-top: 30px; margin-bottom: 20px;">Class Ranking</h3>
        <table class="ranking-table">
            <thead>
                <tr>
                    <th>Rank</th>
                    <th>Student Name</th>
                    <th>Average Score</th>
                </tr>
            </thead>
            <tbody>
    `;

    for (const [rank, student, avg] of data.ranking) {
        html += `
            <tr>
                <td><span class="rank-badge">${rank}</span></td>
                <td>${student}</td>
                <td><strong>${avg}</strong></td>
            </tr>
        `;
    }

    html += `
            </tbody>
        </table>
    `;

    document.getElementById('resultsContainer').innerHTML = html;
}

async function resetData() {
    if (confirm('Are you sure you want to reset all data? This cannot be undone.')) {
        try {
            const response = await fetch('/reset', {
                method: 'POST'
            });

            const data = await response.json();

            if (response.ok) {
                showMessage('✓ All data has been reset', 'success');
                document.getElementById('resultsContainer').innerHTML =
                    '<p class="empty-message">📊 Data reset. Add new records to get started!</p>';
                document.getElementById('studentForm').reset();
            }
        } catch (error) {
            showMessage('Error resetting data', 'error');
            console.error(error);
        }
    }
}
