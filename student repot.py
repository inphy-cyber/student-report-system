#create a student table  should consist of the following: name , subjects and scores and main score(mean)
#  create a list of subjects, criteria of which mark scored is a pass fail or above expectation
#find the class mean mark and  arrange the student according to how tey passed the exams
students = {}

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

while True:
    name = input("\nEnter Student Name (or 'done' to finish): ").strip()

    if name.lower() == "done":
        break

    if name == "":
        print("Please enter a name.")
        continue

    students[name] = {}

    # Allow multiple subjects for one student
    while True:
        print(f"\n--- Adding subjects for {name} ---")
        num_subjects = input("How many subjects do you want to add? (or 'done' to finish): ").strip()

        if num_subjects.lower() == "done":
            if students[name]:  # Only break if at least one subject was added
                print(f"✓ Student {name} added with {len(students[name])} subject(s).")
                break
            else:
                print("Please add at least one subject for this student.")
                continue

        try:
            num = int(num_subjects)
            if num <= 0:
                print("Please enter a positijimve number.")
                continue
        except ValueError:
            print("Invalid input. Please enter a number or 'done'.")
            continue

        # Add multiple subjects at once
        for i in range(num):
            while True:
                subject = input(f"\nSubject {i+1} Name: ").strip()

                if subject == "":
                    print("Invalid subject name.")
                    continue

                try:
                    marks = int(input(f"Enter Marks for {subject} (0-100): "))
                except ValueError:
                    print("Invalid marks. Enter a number.")
                    continue

                if marks < 0 or marks > 100:
                    print("Marks must be between 0 and 100.")
                    continue

                students[name][subject] = marks
                print(f"✓ Added {subject}: {marks}")
                break

        again = input("\nAdd more subjects for this student? (yes/no): ").strip().lower()
        if again != "yes":
            print(f"✓ Student {name} completed with {len(students[name])} subject(s).")
            break

print("\n--- STUDENT RESULTS ---")

totals = {}

for student, subjects in students.items():
    print(f"\nStudent: {student}")
    print("Subject\tMarks\tGrade")

    total = 0
    count = 0

    for subject, mark in subjects.items():
        print(f"{subject}\t{mark}\t{grade(mark)}")
        total += mark
        count += 1

    average = total / count
    totals[student] = average

    print(f"Average: {average:.2f}")
    print(f"Overall Grade: {grade(average)}")

if totals:
    class_mean = sum(totals.values()) / len(totals)
    print(f"\nClass Mean: {class_mean:.2f}")

    print("\n--- CLASS RANKING ---")
    ranked = sorted(totals.items(), key=lambda x: x[1], reverse=True)

    for rank, (student, avg) in enumerate(ranked, start=1):
        print(f"{rank}. {student} - {avg:.2f}")
else:
    print("\nNo student data to display.")