// Database initialization and functions
function initializeDatabase() {
    if (!localStorage.getItem('mentorx_database')) {
        const database = {
            students: [],
            teachers: [],
            admins: [
                {
                    id: "admin1",
                    username: "admin",
                    password: "admin123",
                    name: "System Administrator"
                }
            ],
            assignments: [],
            student_uploads: [],
            teacher_assignments: [],
            student_teacher_mapping: []
        };
        localStorage.setItem('mentorx_database', JSON.stringify(database));
        console.log("Database initialized");
    }
}


function getDatabase() {
    return JSON.parse(localStorage.getItem('mentorx_database'));
}

function updateDatabase(data) {
    localStorage.setItem('mentorx_database', JSON.stringify(data));
}

function authenticateUser(username, password, userType) {
    const db = getDatabase();
    const users = db[userType + 's'];
    return users.find(user => user.username === username && user.password === password);
}

function getStudentById(id) {
    const db = getDatabase();
    return db.students.find(student => student.id === id);
}

function getTeacherById(id) {
    const db = getDatabase();
    return db.teachers.find(teacher => teacher.id === id);
}

function getAssignedTeacherForStudent(studentId) {
    const db = getDatabase();
    const mapping = db.student_teacher_mapping.find(m => m.studentId === studentId);
    if (mapping) {
        return getTeacherById(mapping.teacherId);
    }
    return null;
}
function getAssignedStudentsForTeacher(teacherId) {
    const db = getDatabase();
    console.log("All mappings:", db.student_teacher_mapping);
    console.log("Looking for teacher:", teacherId);
    
    const mappings = db.student_teacher_mapping.filter(m => m.teacherId === teacherId);
    console.log("Found mappings:", mappings);
    
    const students = mappings.map(m => getStudentById(m.studentId)).filter(s => s !== undefined);
    console.log("Found students:", students);
    
    return students;
}

function getDocumentsForStudent(studentId) {
    const db = getDatabase();
    return db.teacher_assignments.filter(doc => doc.studentId === studentId);
}

function getStudentUploads(studentId) {
    const db = getDatabase();
    return db.student_uploads.filter(upload => upload.studentId === studentId);
}

function getAllStudentUploads() {
    const db = getDatabase();
    return db.student_uploads.map(upload => {
        const student = getStudentById(upload.studentId);
        const teacher = getAssignedTeacherForStudent(upload.studentId);
        return {
            ...upload,
            studentName: student ? student.name : 'Unknown',
            teacherName: teacher ? teacher.name : 'Unknown'
        };
    });
}

function assignStudentsToTeachers() {
    const db = getDatabase();
    const students = db.students;
    const teachers = db.teachers;
    
    if (students.length === 0 || teachers.length === 0) {
        return { success: false, message: "No students or teachers available" };
    }
    
    // Clear existing mappings
    db.student_teacher_mapping = [];
    
    // Calculate students per teacher
    const studentsPerTeacher = Math.floor(students.length / teachers.length);
    let remainder = students.length % teachers.length;
    
    let studentIndex = 0;
    
    teachers.forEach(teacher => {
        const numStudents = studentsPerTeacher + (remainder > 0 ? 1 : 0);
        if (remainder > 0) remainder--;
        
        for (let i = 0; i < numStudents && studentIndex < students.length; i++) {
            db.student_teacher_mapping.push({
                studentId: students[studentIndex].id,
                teacherId: teacher.id
            });
            studentIndex++;
        }
    });
    
    updateDatabase(db);
    return { success: true, message: `Assigned ${students.length} students to ${teachers.length} teachers` };
}