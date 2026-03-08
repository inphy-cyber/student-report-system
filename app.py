from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

students_data = {}

def grade(marks):
    if marks >= 70:
        return "A"
    elif marks >= 60:
        return "B"
    elif marks >= 50:
        return "C"
    elif marks >= 40:
        return "D"
    else:
        return "F"

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/add-student', methods=['POST'])
def add_student():
    data = request.json
    name = data.get('name', '').strip()
    subject = data.get('subject', '').strip()
    marks = data.get('marks')
    
    if not name or not subject or marks is None:
        return jsonify({'error': 'All fields required'}), 400
    
    try:
        marks = int(marks)
        if marks < 0 or marks > 100:
            return jsonify({'error': 'Marks must be between 0 and 100'}), 400
    except ValueError:
        return jsonify({'error': 'Marks must be a number'}), 400
    
    if name not in students_data:
        students_data[name] = {}
    
    students_data[name][subject] = marks
    
    return jsonify({'success': True, 'message': f'Added {subject} for {name}'})

@app.route('/add-student-subjects', methods=['POST'])
def add_student_subjects():
    data = request.json
    name = data.get('name', '').strip()
    subjects = data.get('subjects', [])
    
    if not name or not subjects:
        return jsonify({'error': 'Student name and subjects required'}), 400
    
    if name not in students_data:
        students_data[name] = {}
    
    for subject_data in subjects:
        subject = subject_data.get('subject', '').strip()
        marks = subject_data.get('marks')
        
        if not subject or marks is None:
            return jsonify({'error': 'All subject fields required'}), 400
        
        try:
            marks = int(marks)
            if marks < 0 or marks > 100:
                return jsonify({'error': 'Marks must be between 0 and 100'}), 400
        except ValueError:
            return jsonify({'error': 'Marks must be a number'}), 400
        
        students_data[name][subject] = marks
    
    return jsonify({'success': True, 'message': f'Added {len(subjects)} subject(s) for {name}'})

@app.route('/get-results')
def get_results():
    if not students_data:
        return jsonify({'error': 'No student data available'}), 400
    
    results = {}
    totals = {}
    
    for student, subjects in students_data.items():
        total = sum(subjects.values())
        count = len(subjects)
        average = total / count
        totals[student] = average
        
        results[student] = {
            'subjects': subjects,
            'average': round(average, 2),
            'grade': grade(average)
        }
    
    class_mean = sum(totals.values()) / len(totals)
    
    ranked = sorted(totals.items(), key=lambda x: x[1], reverse=True)
    ranking = [(i+1, student, round(avg, 2)) for i, (student, avg) in enumerate(ranked)]
    
    return jsonify({
        'students': results,
        'class_mean': round(class_mean, 2),
        'ranking': ranking
    })

@app.route('/reset', methods=['POST'])
def reset():
    global students_data
    students_data = {}
    return jsonify({'success': True})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
